"use client";

import { Minus, Plus, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface PdfDocumentViewerProps {
  url: string;
  title: string;
  onErrorFallback?: () => void;
}

const MIN_ZOOM = 0.75;
const MAX_ZOOM = 2.5;
const ZOOM_STEP = 0.25;

export default function PdfDocumentViewer({
  url,
  title,
  onErrorFallback,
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

      for (let pageNumber = 1; pageNumber <= numPages; pageNumber += 1) {
        if (isCancelled) return;

        const canvas = canvasRefs.current.get(pageNumber);
        if (!canvas) continue;

        try {
          const page = await pdfDoc.getPage(pageNumber);
          if (isCancelled) return;

          const baseViewport = page.getViewport({ scale: 1 });
          const fitScale = targetWidth / baseViewport.width;
          const renderScale = fitScale * zoom;
          const viewport = page.getViewport({ scale: renderScale });

          const context = canvas.getContext("2d");
          if (!context) continue;

          canvas.width = Math.floor(viewport.width * dpr);
          canvas.height = Math.floor(viewport.height * dpr);
          canvas.style.width = `${Math.floor(viewport.width)}px`;
          canvas.style.height = `${Math.floor(viewport.height)}px`;

          context.setTransform(dpr, 0, 0, dpr, 0, 0);

          const renderTask = page.render({
            canvasContext: context,
            viewport,
          });
          activeRenderTasks.push(renderTask);

          await renderTask.promise;
        } catch (error: any) {
          if (error?.name === "RenderingCancelledException") {
            return;
          }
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
  }, [numPages, containerWidth, zoom]);

  if (loadError) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-slate-100 p-6 text-center">
        <p className="text-sm text-slate-600">{loadError}</p>
      </div>
    );
  }

  return (
    <div className="relative flex h-full w-full flex-col bg-slate-200">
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
            {Array.from({ length: numPages }, (_, index) => {
              const pageNumber = index + 1;
              return (
                <canvas
                  key={pageNumber}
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
            <span className="px-2 text-[11px] font-medium text-slate-200">
              {numPages} {numPages === 1 ? "page" : "pages"}
            </span>
            <div className="h-3.5 w-px bg-white/15" />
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
