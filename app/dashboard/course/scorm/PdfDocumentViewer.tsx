"use client";

import { ChevronLeft, ChevronRight, Minus, Plus, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface PdfDocumentViewerProps {
  url: string;
  title: string;
  onErrorFallback?: () => void;
  lesson?: boolean;
  initialPage?: number;
  completed?: boolean;
  onProgress?: (page: number, completed: boolean) => Promise<void>;
}

const MIN_ZOOM = 0.75;
const MAX_ZOOM = 2.5;
const ZOOM_STEP = 0.25;

export default function PdfDocumentViewer({
  url,
  title,
  onErrorFallback,
  lesson = false,
  initialPage,
  completed = false,
  onProgress,
}: PdfDocumentViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRefs = useRef<Map<number, HTMLCanvasElement>>(new Map());
  const pdfDocRef = useRef<any>(null);
  const onErrorFallbackRef = useRef(onErrorFallback);

  const [numPages, setNumPages] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [containerWidth, setContainerWidth] = useState(0);
  const [zoom, setZoom] = useState(1);
  const savedPage = initialPage && Number.isSafeInteger(initialPage) && initialPage > 0 ? initialPage : 0;
  const [page, setPage] = useState(savedPage || 1);
  const [renderedPage, setRenderedPage] = useState(0);
  const [savingCompletion, setSavingCompletion] = useState(false);
  const [failedSave, setFailedSave] = useState<{ page: number; finish: boolean } | null>(null);
  const saveQueue = useRef(Promise.resolve());
  const lastRequestedPage = useRef(savedPage);
  const progressHandler = useRef(onProgress);

  useEffect(() => {
    progressHandler.current = onProgress;
  }, [onProgress]);

  // Keep page writes ordered. Skip intermediate pages if the learner navigates faster than the network.
  function savePage(number: number, finish = false) {
    const save = progressHandler.current;
    if (!save) return;
    lastRequestedPage.current = number;
    setFailedSave(null);
    if (finish) setSavingCompletion(true);
    saveQueue.current = saveQueue.current.then(async () => {
      if (!finish && lastRequestedPage.current !== number) return;
      try {
        await save(number, finish);
        setFailedSave(null);
      } catch {
        setFailedSave({ page: number, finish });
      } finally {
        if (finish) setSavingCompletion(false);
      }
    });
  }

  useEffect(() => {
    if (lesson && renderedPage && renderedPage !== lastRequestedPage.current && !completed) {
      savePage(renderedPage);
    }
  }, [lesson, renderedPage, completed]);

  useEffect(() => {
    onErrorFallbackRef.current = onErrorFallback;
  }, [onErrorFallback]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const updateWidth = () => {
      const nextWidth = Math.floor(container.clientWidth);
      if (nextWidth > 0) {
        setContainerWidth(nextWidth);
      }
    };

    updateWidth();

    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(() => {
        updateWidth();
      });
      observer.observe(container);
      return () => observer.disconnect();
    }

    window.addEventListener("resize", updateWidth);
    return () => window.removeEventListener("resize", updateWidth);
  }, []);

  useEffect(() => {
    let isCancelled = false;
    let loadingTask: any = null;

    setIsLoading(true);
    setLoadError(null);
    setNumPages(0);
    pdfDocRef.current = null;

    const loadPdf = async () => {
      try {
        const pdfjs = await import("pdfjs-dist");
        if (isCancelled) return;
        pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

        loadingTask = pdfjs.getDocument({
          url,
        });

        const pdfDoc = await loadingTask.promise;
        if (isCancelled) {
          void pdfDoc.destroy?.();
          return;
        }

        pdfDocRef.current = pdfDoc;
        setPage((current) => Math.min(current, pdfDoc.numPages));
        setNumPages(pdfDoc.numPages || 0);
        setIsLoading(false);
      } catch (error: any) {
        if (isCancelled) return;
        setIsLoading(false);
        setLoadError(error?.message || "Unable to render PDF document.");
        onErrorFallbackRef.current?.();
      }
    };

    void loadPdf();

    return () => {
      isCancelled = true;
      void loadingTask?.destroy?.();
      void pdfDocRef.current?.destroy?.();
      pdfDocRef.current = null;
    };
  }, [url]);

  useEffect(() => {
    const pdfDoc = pdfDocRef.current;
    if (!pdfDoc || numPages <= 0 || containerWidth <= 0) return;

    let isCancelled = false;
    const activeRenderTasks: Array<{ cancel?: () => void }> = [];

    const renderPages = async () => {
      const horizontalPadding = containerWidth < 480 ? 16 : 24;
      const targetWidth = Math.max(containerWidth - horizontalPadding, 200);
      const dpr = Math.min(window.devicePixelRatio || 1, 3);

      const firstPage = lesson ? page : 1;
      const lastPage = lesson ? page : numPages;
      for (let pageNumber = firstPage; pageNumber <= lastPage; pageNumber += 1) {
        if (isCancelled) return;

        const canvas = canvasRefs.current.get(pageNumber);
        if (!canvas) continue;

        try {
          const pdfPage = await pdfDoc.getPage(pageNumber);
          if (isCancelled) return;

          const baseViewport = pdfPage.getViewport({ scale: 1 });
          const fitScale = targetWidth / baseViewport.width;
          const renderScale = fitScale * zoom;
          const viewport = pdfPage.getViewport({ scale: renderScale });

          const context = canvas.getContext("2d");
          if (!context) continue;

          canvas.width = Math.floor(viewport.width * dpr);
          canvas.height = Math.floor(viewport.height * dpr);
          canvas.style.width = `${Math.floor(viewport.width)}px`;
          canvas.style.height = `${Math.floor(viewport.height)}px`;

          const renderTask = pdfPage.render({
            canvasContext: context,
            transform: [dpr, 0, 0, dpr, 0, 0],
            viewport,
          });
          activeRenderTasks.push(renderTask);

          await renderTask.promise;
          if (!isCancelled && lesson) setRenderedPage(pageNumber);
        } catch (error: any) {
          if (isCancelled || error?.name === "RenderingCancelledException") return;
          setLoadError("Unable to display this PDF page. Please reopen the document.");
          onErrorFallbackRef.current?.();
          return;
        }
      }
    };

    void renderPages();

    return () => {
      isCancelled = true;
      for (const task of activeRenderTasks) {
        try {
          task.cancel?.();
        } catch {
          // Ignore cancellation errors on unmount/re-render
        }
      }
    };
  }, [numPages, containerWidth, zoom, lesson, page]);

  const changePage = (next: number) => {
    containerRef.current?.scrollTo(0, 0);
    setRenderedPage(0);
    setPage(next);
  };

  if (loadError) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-slate-100 p-6 text-center">
        <p className="text-sm text-slate-600">{loadError}</p>
      </div>
    );
  }

  return (
    <div className="relative flex h-full min-h-0 w-full flex-col bg-slate-200">
      {lesson && numPages > 0 && (
        <div className="flex flex-wrap items-center justify-center gap-2 border-b bg-white px-2 py-1.5 text-xs font-medium text-slate-800 sm:justify-between">
          <div className="flex items-center gap-2">
            <button type="button" aria-label="Previous page" disabled={page <= 1 || savingCompletion}
              className="rounded-md p-1.5 hover:bg-slate-100 disabled:opacity-30" onClick={() => changePage(page - 1)}>
              <ChevronLeft size={18} />
            </button>
            <span aria-live="polite" className="tabular-nums">Page {page} of {numPages}</span>
            <button type="button" aria-label="Next page" disabled={page >= numPages || savingCompletion || renderedPage !== page}
              className="rounded-md p-1.5 hover:bg-slate-100 disabled:opacity-30" onClick={() => changePage(page + 1)}>
              <ChevronRight size={18} />
            </button>
          </div>
          {failedSave?.page === renderedPage && !completed && (
            <button type="button" className="text-red-700 underline" onClick={() => savePage(page, failedSave.finish)}>
              Progress not saved. Retry
            </button>
          )}
          {onProgress && (
            <button type="button" disabled={completed || savingCompletion || page !== numPages || renderedPage !== page}
              title={page === numPages ? undefined : "Reach the last page to complete this lesson"}
              className="rounded-lg bg-emerald-700 px-3 py-2 text-white disabled:opacity-60"
              onClick={() => savePage(page, true)}>
              {completed ? "Completed" : savingCompletion ? "Saving…" : "Mark as Completed"}
            </button>
          )}
        </div>
      )}
      <div
        ref={containerRef}
        aria-label={title}
        className="flex-1 overflow-auto px-2 py-3 sm:px-3 sm:py-4"
      >
        {isLoading ? (
          <div className="flex h-full min-h-[240px] w-full items-center justify-center">
            <div className="flex flex-col items-center gap-3 text-slate-600">
              <div className="h-7 w-7 animate-spin rounded-full border-2 border-slate-300 border-t-slate-700" />
              <span className="text-xs font-medium">Loading PDF...</span>
            </div>
          </div>
        ) : (
          <div
            className={`flex flex-col gap-3 pb-16 ${
              zoom > 1 ? "items-start" : "items-center"
            }`}
          >
            {Array.from({ length: lesson ? 1 : numPages }, (_, index) => {
              const pageNumber = lesson ? page : index + 1;
              return (
                <canvas
                  key={pageNumber}
                  aria-label={`${title}, page ${pageNumber}`}
                  ref={(node) => {
                    if (node) {
                      canvasRefs.current.set(pageNumber, node);
                    } else {
                      canvasRefs.current.delete(pageNumber);
                    }
                  }}
                  className="block rounded-sm bg-white shadow-sm"
                />
              );
            })}
          </div>
        )}
      </div>

      {!isLoading && numPages > 0 ? (
        <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center px-3">
          <div className="pointer-events-auto inline-flex items-center gap-1 rounded-full border border-slate-700/20 bg-slate-900/90 px-2.5 py-1.5 text-white shadow-lg backdrop-blur-md">
            {!lesson && (
              <span className="px-2 text-[11px] font-medium text-slate-200">
                {numPages} {numPages === 1 ? "page" : "pages"}
              </span>
            )}
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(MIN_ZOOM, Number((z - ZOOM_STEP).toFixed(2))))}
              disabled={zoom <= MIN_ZOOM}
              aria-label="Zoom out"
              className="inline-flex h-7 w-7 items-center justify-center rounded-full text-slate-200 transition hover:bg-white/10 disabled:opacity-40"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="min-w-[42px] text-center text-[11px] font-semibold tabular-nums">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(MAX_ZOOM, Number((z + ZOOM_STEP).toFixed(2))))}
              disabled={zoom >= MAX_ZOOM}
              aria-label="Zoom in"
              className="inline-flex h-7 w-7 items-center justify-center rounded-full text-slate-200 transition hover:bg-white/10 disabled:opacity-40"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
            {zoom !== 1 ? (
              <button
                type="button"
                onClick={() => setZoom(1)}
                aria-label="Reset zoom"
                className="inline-flex h-7 w-7 items-center justify-center rounded-full text-slate-200 transition hover:bg-white/10"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
