"use client";

import GlassSearchInput from "@/app/component/common/GlassSearch/GlassSearchInput";
import ResponsiveDrawer from "@/app/component/common/Drawer/ResponsiveDrawer";
import CourseDetails from "@/app/dashboard/course/CourseDetails";
import CourseDetailsSkeleton from "@/app/dashboard/course/components/CourseDetailsSkeleton";
import CourseQuizPlayer from "@/app/dashboard/course/quiz/CourseQuizPlayer";
import {
  CourseLaunchSection,
  getCourseSectionProgress,
} from "@/app/dashboard/course/scorm/sectionTracking";
import { CourseQuizForLearner, MyCourseSectionProgressItem, courseStore } from "@/app/store/courseStore/courseStore";
import { managerStore } from "@/app/store/managerStore/managerStore";
import stores from "@/app/store/stores";
import { isLearnerRole } from "@/app/config/utils/roleAccess";
import {
  Badge,
  Box,
  Button,
  Grid,
  Heading,
  HStack,
  Icon,
  Image,
  Progress,
  SimpleGrid,
  Spinner,
  Stack,
  Text,
  useColorModeValue,
  useToast,
  VStack,
} from "@chakra-ui/react";
import { observer } from "mobx-react-lite";
import axios from "axios";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FiArrowRight, FiBookOpen, FiCheckCircle, FiClock, FiPlayCircle } from "react-icons/fi";
import MYCourseBoardCard from "./MyCourseBoardCard";

function formatDate(value?: string | null) {
  if (!value) {
    return "No expiry";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "No expiry";
  }

  return date.toLocaleDateString();
}

function getStatusColor(status: string) {
  if (status === "expired") {
    return "red";
  }

  if (status === "expiring_soon") {
    return "orange";
  }

  return "green";
}

function truncateText(value?: string, limit = 120) {
  const text = String(value || "").trim();
  if (!text) {
    return "No description available yet.";
  }

  return text.length > limit ? `${text.slice(0, limit).trim()}...` : text;
}

type MyCoursesBoardProps = {
  basePath?: string;
};

const VIDEO_PROGRESS_MIN_SECONDS_DELTA = 15;
const VIDEO_PROGRESS_MIN_PERCENT_DELTA = 2;

type VideoProgressPayload = {
  currentTime?: number;
  duration?: number;
  progress?: number;
  startOver?: boolean;
  reason?: "interval" | "pause" | "exit";
};

function resolveSectionResumeTime(progressRecord?: Partial<MyCourseSectionProgressItem> | null) {
  const currentTime = Number(progressRecord?.currentTime || 0);
  const duration = Number(progressRecord?.duration || 0);
  const progress = Number(progressRecord?.progress || 0);
  const inferredTime = duration > 0 && progress > 0 && progress < 100
    ? (duration * progress) / 100
    : 0;
  const resumeTime = Math.max(currentTime, inferredTime);

  if (duration > 0) {
    return Math.min(resumeTime, Math.max(duration - 1, 0));
  }

  return resumeTime;
}

const MyCoursesBoard = observer(
  ({ basePath = "/dashboard/course/my-courses" }: MyCoursesBoardProps) => {
    const toast = useToast();
    const router = useRouter();
    const searchParams = useSearchParams();
    const requestedCourseId = searchParams.get("courseId") || "";
    const [publicCourseDetail, setPublicCourseDetail] = useState<any | null>(null);
    const [isPublicCourseDetailLoading, setIsPublicCourseDetailLoading] = useState(Boolean(requestedCourseId));
    const [publicCourseDetailError, setPublicCourseDetailError] = useState<string | null>(null);
    const [playerSection, setPlayerSection] =
      useState<CourseLaunchSection | null>(null);
    const [latestSectionProgress, setLatestSectionProgress] =
      useState<Partial<MyCourseSectionProgressItem> | null>(null);
    const [activeQuiz, setActiveQuiz] = useState<CourseQuizForLearner | null>(null);
    const lastPersistedVideoProgressRef = useRef<Record<string, { currentTime: number; progress: number }>>({});
    const videoProgressInFlightRef = useRef(false);
    const queuedVideoProgressRef = useRef<{
      status: "in_progress" | "completed";
      data?: VideoProgressPayload;
    } | null>(null);
    const fetchedCourseDetailIdRef = useRef("");
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState<
      "all" | "active" | "in_progress" | "completed"
    >("all");

    const pageBg = useColorModeValue("white", "gray.900");
    const cardBg = useColorModeValue("white", "gray.800");
    const subduedText = useColorModeValue("gray.600", "gray.300");
    const borderColor = useColorModeValue("gray.200", "gray.700");
    const heroBg = useColorModeValue("white", "gray.800");
    const panelBg = useColorModeValue("rgba(255,255,255,0.84)", "whiteAlpha.100");

    useEffect(() => {
      courseStore.fetchPublicCourses().catch(() => undefined);
      if (stores.auth.user) {
        courseStore.fetchMyCourses().catch(() => undefined);
        courseStore.fetchBookmarks().catch(() => undefined);
      }
    }, [stores.auth.user?._id]);

    const courses = stores.auth.user ? courseStore.myCourses || [] : [];
    const nextUpCourse = useMemo(() => {
      if (courses.length === 0) return null;
      const inProgress = courses.find((c) => {
        const p = Number(c.progress || 0);
        return p > 0 && p < 100;
      });
      return inProgress || courses[0];
    }, [courses]);
    const isCourseEnrolled = useMemo(() => {
      if (!requestedCourseId) {
        return false;
      }

      return courses.some(
        (course) =>
          String(course.courseId || course._id).trim() === String(requestedCourseId).trim()
      );
    }, [courses, requestedCourseId]);

    useEffect(() => {
      if (!requestedCourseId) {
        fetchedCourseDetailIdRef.current = "";
        courseStore.clearCurrentCourse();
        managerStore.clearMyCourseAnswers();
        return;
      }

      if (isCourseEnrolled && fetchedCourseDetailIdRef.current !== requestedCourseId) {
        fetchedCourseDetailIdRef.current = requestedCourseId;
        courseStore.fetchMyCourseDetail(requestedCourseId).catch((error) => {
          fetchedCourseDetailIdRef.current = "";
          toast({
            title: "Unable to open course",
            description: error?.message || error?.error || "Please try again.",
            status: "error",
            duration: 4000,
          });
          router.replace(basePath);
        });
      }
    }, [basePath, isCourseEnrolled, requestedCourseId, router, toast]);

    useEffect(() => {
      if (!requestedCourseId || isCourseEnrolled) {
        setPublicCourseDetail(null);
        setPublicCourseDetailError(null);
        setIsPublicCourseDetailLoading(false);
        return;
      }

      let isActive = true;
      setPublicCourseDetail(null);
      setPublicCourseDetailError(null);
      setIsPublicCourseDetailLoading(true);
      axios.get(`/course/public/${encodeURIComponent(requestedCourseId.trim())}`)
        .then(({ data }) => {
          if (!data?.data) throw new Error("Course not found");
          if (isActive) setPublicCourseDetail(data.data);
        })
        .catch((error: any) => {
          if (isActive) setPublicCourseDetailError(error?.response?.data?.error || error?.message || "Course not found");
        })
        .finally(() => {
          if (isActive) setIsPublicCourseDetailLoading(false);
        });
      return () => { isActive = false; };
    }, [isCourseEnrolled, requestedCourseId, stores.auth.user?._id]);

    const activeCourse = useMemo(() => {
      if (!requestedCourseId) {
        return null;
      }

      const enrolled = courses.some(
        (c) => String(c.courseId || c._id).trim() === String(requestedCourseId).trim()
      );

      if (enrolled) {
        const currentCourseId = String(
          courseStore.currentCourse?._id || courseStore.currentCourse?.courseId || ""
        ).trim();
        if (currentCourseId === String(requestedCourseId).trim()) {
          return courseStore.currentCourse;
        }
        return null;
      }

      if (publicCourseDetailError) return null;
      if (String(publicCourseDetail?._id || "").trim() === String(requestedCourseId).trim()) {
        return publicCourseDetail;
      }
      const pubCourse = (courseStore.publicCourses || []).find(
        (c) => String(c._id).trim() === String(requestedCourseId).trim()
      );
      return pubCourse || null;
    }, [requestedCourseId, courseStore.currentCourse, courseStore.publicCourses, courses, publicCourseDetail, publicCourseDetailError]);
    const role = String(stores.auth.userType || stores.auth.user?.role || "").toLowerCase();
    const isLearner = isLearnerRole(role);

    useEffect(() => {
      if (!requestedCourseId || !isCourseEnrolled) {
        return;
      }

      const activeCourseId = String(activeCourse?._id || "").trim();
      if (!activeCourseId) {
        return;
      }

      managerStore.fetchMyCourseAnswers(activeCourseId).catch(() => undefined);
      courseStore.fetchCourseQuizzes(activeCourseId).catch(() => undefined);
    }, [activeCourse?._id, isCourseEnrolled, requestedCourseId]);

    useEffect(() => {
      setLatestSectionProgress(null);

      const courseId = String(activeCourse?._id || "").trim();
      if (!courseId || !playerSection || !isCourseEnrolled || playerSection.contentKind !== "video") {
        return;
      }

      let isCancelled = false;

      courseStore.fetchSectionProgress({
        courseId,
        moduleId: playerSection.moduleId,
        sectionId: playerSection.sectionId,
      }).then((progress) => {
        if (isCancelled || !progress) {
          return;
        }

        const sectionProgress = progress?.sectionProgress || progress;
        const sectionKey = `${courseId}:${playerSection.sectionId}`;
        lastPersistedVideoProgressRef.current[sectionKey] = {
          currentTime: Number(sectionProgress?.currentTime || 0),
          progress: Number(sectionProgress?.progress || 0),
        };
        setLatestSectionProgress(sectionProgress);
      });

      return () => {
        isCancelled = true;
      };
    }, [
      activeCourse?._id,
      isCourseEnrolled,
      playerSection?.contentKind,
      playerSection?.moduleId,
      playerSection?.sectionId,
    ]);

    const initialSectionProgress = useMemo(
      () => latestSectionProgress?.sectionId === playerSection?.sectionId
        ? latestSectionProgress
        : getCourseSectionProgress(activeCourse, playerSection?.sectionId),
      [activeCourse, activeCourse?.progressModules, latestSectionProgress, playerSection?.sectionId],
    );

    const filteredCourses = useMemo(() => {
      const query = searchQuery.trim().toLowerCase();

      return courses.filter((course) => {
        const searchableText = [
          course.title,
          course.description?.text,
          ...(course.taxonomy?.categories || []),
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        if (query && !searchableText.includes(query)) {
          return false;
        }

        if (statusFilter === "active") {
          return !course.isExpired && course.visibilityStatus !== "expired";
        }

        if (statusFilter === "in_progress") {
          return course.status === "in_progress";
        }

        if (statusFilter === "completed") {
          return course.status === "completed";
        }

        return true;
      });
    }, [courses, searchQuery, statusFilter]);

    const summary = useMemo(() => {
      return {
        total: courses.length,
        active: courses.filter((course) => !course.isExpired && course.visibilityStatus !== "expired").length,
        completed: courses.filter((course) => course.status === "completed").length,
      };
    }, [courses]);

    const handleOpenCourse = (courseId: string) => {
      router.push(`${basePath}?courseId=${courseId}`);
    };

    const handleLaunchSection = useCallback((launchSection: CourseLaunchSection) => {
      setLatestSectionProgress(null);
      setPlayerSection(launchSection);
    }, []);

    const handleDownloadCertificate = async (courseId: string) => {
      try {
        await courseStore.downloadMyCertificate(courseId);
        toast({
          title: "Certificate downloaded",
          status: "success",
          duration: 3000,
        });
      } catch (error: any) {
        toast({
          title: "Unable to download certificate",
          description: error?.message || "Please try again.",
          status: "error",
          duration: 4000,
        });
      }
    };

    const handleEnrollCourse = async () => {
      if (!requestedCourseId) {
        return;
      }

      if (!stores.auth.user) {
        toast({
          title: "Sign in required",
          description: "Please sign in or sign up to enroll in this course.",
          status: "info",
          duration: 4000,
        });
        router.push(`/login?redirect=${encodeURIComponent(`${basePath}?courseId=${requestedCourseId}`)}`);
        return;
      }

      if (!isLearner) {
        toast({
          title: "Learner account required",
          description: "Sign in with a learner account to enroll in this course.",
          status: "error",
          duration: 4000,
        });
        return;
      }

      const requiresPayment =
        String(activeCourse?.commerce?.pricingModel || "free").toLowerCase() === "paid";

      if (requiresPayment) {
        toast({
          title: "Payment required",
          description: "Complete payment before enrolling in this course.",
          status: "error",
          duration: 4000,
        });
        return;
      }

      try {
        const response = await courseStore.enrollInPublishedCourse(requestedCourseId);
        await stores.auth.fetchUser();
        await courseStore.fetchMyCourseDetail(requestedCourseId);
        toast({
          title: response?.data?.alreadyEnrolled ? "Already enrolled" : "Enrollment complete",
          description: response?.message || "You can now start learning.",
          status: "success",
          duration: 4000,
        });
      } catch (error: any) {
        toast({
          title: "Enrollment failed",
          description: error?.message || error?.error || "Unable to enroll in this course.",
          status: "error",
          duration: 4000,
        });
      }
    };

    const saveDocumentProgress = async (section: CourseLaunchSection, page: number, completed: boolean) => {
      const courseId = activeCourse?._id;
      if (!courseId || !isCourseEnrolled) throw new Error("Enrollment required.");

      const ids = { courseId, moduleId: section.moduleId, sectionId: section.sectionId };
      const data = await courseStore.updateSectionProgress({
        ...ids,
        contentType: "document",
        status: completed ? "completed" : "in_progress",
        lessonLocation: String(page),
      });
      if (!data?.sectionProgress) throw new Error("Unable to save reading progress.");
      courseStore.applyRealtimeSectionProgressUpdate({ ...ids, data });
      if (completed) {
        void courseStore.fetchCourseQuizzes(courseId).catch(() => undefined);
        if (data.courseProgress?.isCompleted && activeCourse.progression?.certificateEnabled !== false) {
          void courseStore.fetchMyCertificate(courseId).catch(() => undefined);
        }
      }
    };

    const shouldPersistVideoProgress = useCallback((
      sectionKey: string,
      status: "in_progress" | "completed",
      data?: VideoProgressPayload,
    ) => {
      if (status === "completed" || data?.startOver || data?.reason === "pause" || data?.reason === "exit") {
        return true;
      }

      const currentTime = Number(data?.currentTime || 0);
      const progress = Number(data?.progress || 0);
      const previous = lastPersistedVideoProgressRef.current[sectionKey];

      if (!previous) {
        return progress > 0 || currentTime > 0;
      }

      if (!data?.startOver && currentTime > 0 && currentTime + 1 < previous.currentTime && progress <= previous.progress) {
        return false;
      }

      return (
        Math.abs(currentTime - previous.currentTime) >= VIDEO_PROGRESS_MIN_SECONDS_DELTA ||
        Math.abs(progress - previous.progress) >= VIDEO_PROGRESS_MIN_PERCENT_DELTA
      );
    }, []);

    const syncNonScormSectionProgress = useCallback(async (
      status: "in_progress" | "completed",
      data?: VideoProgressPayload,
    ) => {
      if (!activeCourse || !playerSection || !isCourseEnrolled) {
        return;
      }

      const courseId = String(activeCourse._id || "").trim();
      if (!courseId) {
        return;
      }
      const sectionKey = `${courseId}:${playerSection.sectionId}`;

      if (!shouldPersistVideoProgress(sectionKey, status, data)) {
        return;
      }

      if (videoProgressInFlightRef.current && status !== "completed" && !data?.startOver) {
        queuedVideoProgressRef.current = { status, data };
        return;
      }

      videoProgressInFlightRef.current = true;

      try {
        const response = await courseStore.updateSectionProgress({
          courseId,
          moduleId: playerSection.moduleId,
          sectionId: playerSection.sectionId,
          status,
          contentType: playerSection.contentKind,
          currentTime: data?.currentTime,
          duration: data?.duration,
          progress: data?.progress,
          startOver: data?.startOver,
        });

        if (response) {
          const sectionProgress = response?.sectionProgress || response;
          lastPersistedVideoProgressRef.current[sectionKey] = {
            currentTime: Number(sectionProgress?.currentTime ?? data?.currentTime ?? 0),
            progress: Number(sectionProgress?.progress ?? data?.progress ?? 0),
          };
          if (sectionProgress?.sectionId === playerSection.sectionId) {
            setLatestSectionProgress(sectionProgress);
          }
          courseStore.applyRealtimeSectionProgressUpdate({
            courseId,
            moduleId: playerSection.moduleId,
            sectionId: playerSection.sectionId,
            data: response,
          });
          await courseStore.fetchCourseQuizzes(courseId).catch(() => undefined);
        }
      } catch (error: any) {
        toast({
          title: "Unable to save progress",
          description: error?.message || error?.error || "Please try again.",
          status: "error",
          duration: 4000,
        });
      } finally {
        videoProgressInFlightRef.current = false;
        const queuedProgress = queuedVideoProgressRef.current;
        queuedVideoProgressRef.current = null;
        if (queuedProgress) {
          void syncNonScormSectionProgress(queuedProgress.status, queuedProgress.data);
        }
      }
    }, [activeCourse, isCourseEnrolled, playerSection, shouldPersistVideoProgress]);

    if (requestedCourseId) {
      const isCurrentCourseLoaded =
        Boolean(activeCourse) &&
        String((activeCourse as any)?.courseId || activeCourse?._id || "").trim() === String(requestedCourseId).trim();

      const isLoadingCourse = isCourseEnrolled
        ? !isCurrentCourseLoaded || courseStore.isMyCourseDetailLoading
        : isPublicCourseDetailLoading || (!isCurrentCourseLoaded && !publicCourseDetailError);

      if (isLoadingCourse) {
        return <CourseDetailsSkeleton />;
      }

      if (!activeCourse) {
        return (
          <Box textAlign="center" py={16} px={4}>
            <Text fontWeight="semibold" fontSize="lg">
              Course not found
            </Text>
            <Text color={subduedText} mt={2}>
              This course may have been removed or is no longer available.
            </Text>
            <Button mt={6} colorScheme="blue" borderRadius="xl" onClick={() => router.replace(basePath)}>
              Back to courses
            </Button>
          </Box>
        );
      }

      return (
        <>
          <CourseDetails
            key={String((activeCourse as any)?.courseId || activeCourse?._id || requestedCourseId)}
            course={activeCourse}
            onBack={() => {
              setPlayerSection(null);
              setLatestSectionProgress(null);
              setActiveQuiz(null);
              router.replace(basePath);
            }}
            onLaunchSection={handleLaunchSection}
            learnerAnswers={isCourseEnrolled ? managerStore.myCourseAnswers : []}
            isLearnerAnswersLoading={isCourseEnrolled && managerStore.isMyCourseAnswersLoading}
            courseQuizzes={isCourseEnrolled ? courseStore.courseQuizzes : []}
            isCourseQuizzesLoading={isCourseEnrolled && courseStore.isCourseQuizzesLoading}
            onTakeQuiz={isCourseEnrolled ? setActiveQuiz : undefined}
            onDownloadCertificate={isCourseEnrolled ? handleDownloadCertificate : undefined}
            isCertificateDownloading={
              isCourseEnrolled && courseStore.certificateDownloadCourseId === requestedCourseId
            }
            onEnrollCourse={!isCourseEnrolled ? handleEnrollCourse : undefined}
            isEnrolling={courseStore.enrollmentCourseId === requestedCourseId}
            activeSectionProgress={initialSectionProgress}
            onDocumentProgress={isCourseEnrolled ? saveDocumentProgress : undefined}
            onRefreshAnswers={() => {
              const activeCourseId = activeCourse._id;
              if (!activeCourseId) {
                return Promise.resolve();
              }

              return managerStore
                .fetchMyCourseAnswers(activeCourseId)
                .then(() => undefined);
            }}
            onRefreshProgress={() => {
              const activeCourseId = activeCourse._id;
              if (!activeCourseId) {
                return Promise.resolve();
              }

              return Promise.all([
                courseStore.fetchMyCourseDetail(activeCourseId),
                courseStore.fetchMyCourses(),
                courseStore.fetchCourseQuizzes(activeCourseId),
              ]).then(() => undefined);
            }}
            onNonScormOpened={
              playerSection?.contentKind === "video"
                ? () =>
                    syncNonScormSectionProgress(
                      "in_progress"
                    )
                : undefined
            }
            onNonScormProgressUpdate={(data) =>
              syncNonScormSectionProgress(
                "in_progress",
                data
              )
            }
            onNonScormCompleted={() =>
              syncNonScormSectionProgress("completed")
            }
            onNonScormStartOver={() =>
              syncNonScormSectionProgress("in_progress", {
                startOver: true,
              })
            }
          />

          <ResponsiveDrawer
            open={Boolean(activeQuiz)}
            onClose={() => setActiveQuiz(null)}
            title={activeQuiz?.title || "Course quiz"}
            desktopWidth="min(940px, 100vw)"
            bodyClassName="overflow-hidden"
          >
            {activeQuiz ? (
              <CourseQuizPlayer
                quiz={activeQuiz}
                displayMode="drawer"
                isSubmitting={courseStore.isQuizSubmitting}
                onClose={() => setActiveQuiz(null)}
                onSubmit={async (answers, metadata) => {
                  const activeCourseId = activeCourse._id;
                  const response = await courseStore.submitCourseQuiz(
                    activeCourseId,
                    activeQuiz.quizId,
                    answers,
                    metadata,
                  );
                  await Promise.all([
                    courseStore.fetchMyCourseDetail(activeCourseId),
                    courseStore.fetchMyCourses(),
                    managerStore.fetchMyCourseAnswers(activeCourseId),
                  ]).catch(() => undefined);
                  const refreshedQuiz = courseStore.courseQuizzes.find(
                    (quiz) => quiz.quizId === activeQuiz.quizId,
                  );
                  if (refreshedQuiz) {
                    setActiveQuiz(refreshedQuiz);
                  }
                  return response;
                }}
              />
            ) : null}
          </ResponsiveDrawer>
        </>
      );
    }

    return (
      <Box minH="100vh" bg={pageBg} px={{ base: 3, md: 6 }} py={{ base: 3, md: 6 }} overflowX="hidden">
        <Stack spacing={{ base: 3, md: 6 }} maxW="full" mx="auto">
          <Box
            borderRadius="2xl"
            overflow="hidden"
            position="relative"
            bg={heroBg}
            borderWidth="1px"
            borderColor={borderColor}
            boxShadow={useColorModeValue("0 18px 45px rgba(15, 23, 42, 0.06)", "none")}
            w="full"
          >
            <Grid
              templateColumns={{ base: "1fr", lg: nextUpCourse ? "1fr 380px" : "1fr 360px" }}
              minH={{ base: "auto", lg: "248px" }}
              gap={0}
            >
              <Box
                px={{ base: 3, sm: 5, md: 8 }}
                py={{ base: 4, md: 8 }}
                position="relative"
                zIndex={1}
                display="flex"
                flexDirection="column"
                justifyContent="space-between"
              >
                <Box>
                  <HStack spacing={2} mb={{ base: 2, md: 3 }}>
                    <Icon as={FiPlayCircle} color="blue.500" boxSize={4} />
                    <Badge colorScheme="blue" borderRadius="full" px={3} py={1} textTransform="none" fontSize="xs">
                      My learning
                    </Badge>
                  </HStack>

                  <Heading
                    fontSize={{ base: "xl", sm: "2xl", md: "4xl" }}
                    fontWeight="800"
                    lineHeight={{ base: "1.15", md: "1.08" }}
                  >
                    Continue learning{" "}
                    <Text as="span" color="blue.600">
                      today
                    </Text>
                  </Heading>
                  <Text mt={3} color={subduedText} maxW="2xl" display={{ base: "none", md: "block" }}>
                    Your assigned courses, progress, expiry status, and next actions are gathered into one focused learning space.
                  </Text>
                </Box>

                <Box mt={{ base: 3, md: 5 }}>
                  <Box maxW="560px">
                    <GlassSearchInput
                      value={searchQuery}
                      onChange={(val) => setSearchQuery(val)}
                      placeholder="Search courses"
                      maxW="100%"
                      isLearner={false}
                    />
                  </Box>

                  {nextUpCourse && (
                    <Box
                      display={{ base: "block", lg: "none" }}
                      mt={3}
                      p={3}
                      bg={useColorModeValue("blue.50", "blue.900")}
                      borderRadius="xl"
                      borderWidth="1px"
                      borderColor={useColorModeValue("blue.100", "blue.800")}
                      onClick={() => handleOpenCourse(nextUpCourse.courseId || nextUpCourse._id)}
                      cursor="pointer"
                    >
                      <HStack justify="space-between" align="center">
                        <VStack align="stretch" spacing={0.5} minW={0} flex="1">
                          <Text fontSize="9px" fontWeight="900" color="blue.500" textTransform="uppercase">
                            Resume Next Up • {Math.round(nextUpCourse.progress || 0)}%
                          </Text>
                          <Text fontSize="xs" fontWeight="800" noOfLines={1}>
                            {nextUpCourse.title}
                          </Text>
                        </VStack>
                        <Icon as={FiArrowRight} color="blue.500" />
                      </HStack>
                    </Box>
                  )}
                </Box>

                <SimpleGrid columns={3} spacing={{ base: 2, md: 3 }} mt={{ base: 3, md: 5 }} maxW="560px">
                  {[
                    { label: "Courses", value: summary.total, icon: FiBookOpen, color: "blue.500" },
                    { label: "Active", value: summary.active, icon: FiClock, color: "teal.500" },
                    { label: "Done", value: summary.completed, icon: FiCheckCircle, color: "green.500" },
                  ].map((item) => (
                    <HStack key={item.label} spacing={2} bg={panelBg} borderWidth="1px" borderColor={borderColor} borderRadius="lg" px={{ base: 2, md: 4 }} py={{ base: 2, md: 3 }}>
                      <Icon as={item.icon} color={item.color} boxSize={{ base: 4, md: 5 }} />
                      <Box minW={0}>
                        <Text fontSize={{ base: "md", md: "2xl" }} fontWeight="800" lineHeight="1">
                          {item.value}
                        </Text>
                        <Text fontSize={{ base: "10px", md: "xs" }} color={subduedText} noOfLines={1}>
                          {item.label}
                        </Text>
                      </Box>
                    </HStack>
                  ))}
                </SimpleGrid>
              </Box>

              {nextUpCourse ? (
                <Box
                  p={{ base: 4, md: 6 }}
                  bg={useColorModeValue("blue.50", "blue.900")}
                  display={{ base: "none", lg: "flex" }}
                  flexDirection="column"
                  justifyContent="space-between"
                  borderLeftWidth={{ lg: "1px" }}
                  borderColor={borderColor}
                  position="relative"
                  overflow="hidden"
                >
                  <Box
                    position="absolute"
                    top="-20%"
                    right="-20%"
                    w="150px"
                    h="150px"
                    bg="blue.400"
                    opacity={0.15}
                    filter="blur(40px)"
                    borderRadius="full"
                    pointerEvents="none"
                  />
                  <VStack align="stretch" spacing={3} zIndex={1}>
                    <HStack justify="space-between">
                      <Badge colorScheme="blue" borderRadius="full" px={2} py={0.5} fontSize="10px">
                        Next Up
                      </Badge>
                      <Text fontSize="xs" fontWeight="800" color="blue.500">
                        {Math.round(nextUpCourse.progress || 0)}% Done
                      </Text>
                    </HStack>
                    <Heading size="xs" noOfLines={2} fontWeight="900" lineHeight="1.3">
                      {nextUpCourse.title}
                    </Heading>
                    <Text fontSize="xs" color={subduedText} noOfLines={3}>
                      {nextUpCourse.description?.text || "Resume your course and continue building your skills."}
                    </Text>
                  </VStack>

                  <VStack align="stretch" spacing={2.5} mt={4} zIndex={1}>
                    <Progress
                      value={nextUpCourse.progress || 0}
                      size="xs"
                      borderRadius="full"
                      bg={useColorModeValue("blue.100", "whiteAlpha.200")}
                      colorScheme="blue"
                    />
                    <Button
                      w="full"
                      size="sm"
                      h="38px"
                      colorScheme="blue"
                      borderRadius="xl"
                      rightIcon={<FiArrowRight />}
                      onClick={() => handleOpenCourse(nextUpCourse.courseId || nextUpCourse._id)}
                    >
                      Resume Learning
                    </Button>
                  </VStack>
                </Box>
              ) : (
                <Box
                  position="relative"
                  overflow="hidden"
                  display={{ base: "none", lg: "block" }}
                  minH="248px"
                >
                  <Image
                    src="/images/happy-schoolgirl-with-new-books.jpg"
                    alt="Learning"
                    position="absolute"
                    inset={0}
                    w="full"
                    h="full"
                    objectFit="cover"
                    objectPosition="center top"
                  />
                </Box>
              )}
            </Grid>
          </Box>

          <Box overflowX="auto" pb={1} mx={{ base: -3, md: 0 }} px={{ base: 3, md: 0 }}>
          <HStack spacing={2} flexWrap="nowrap" w="max-content">
            {[
              { key: "all", label: "All courses" },
              { key: "active", label: "Active" },
              { key: "in_progress", label: "In progress" },
              { key: "completed", label: "Completed" },
            ].map((option) => {
              const isActive = statusFilter === option.key;
              return (
                <Button
                  key={option.key}
                  size="sm"
                  borderRadius="full"
                  variant={isActive ? "solid" : "outline"}
                  colorScheme={isActive ? "blue" : "gray"}
                  minH={{ base: "34px", md: "40px" }}
                  px={{ base: 3, md: 4 }}
                  fontSize={{ base: "xs", md: "sm" }}
                  onClick={() =>
                    setStatusFilter(option.key as typeof statusFilter)
                  }
                >
                  {option.label}
                </Button>
              );
            })}
          </HStack>
          </Box>

          {courseStore.isMyCoursesLoading ? (
            <HStack justify="center" py={{ base: 10, md: 16 }} bg={cardBg} borderRadius="2xl" borderWidth="1px" borderColor={borderColor}>
              <Spinner />
              <Text color={subduedText}>Loading courses...</Text>
            </HStack>
          ) : courses.length === 0 ? (
            <Box
              bg={cardBg}
              borderRadius="2xl"
              borderWidth="1px"
              borderColor={borderColor}
              p={{ base: 5, md: 8 }}
            >
              <Text fontWeight="semibold" fontSize="lg">
                No courses assigned yet
              </Text>
              <Text color={subduedText} mt={2} display={{ base: "none", md: "block" }}>
                When a course is assigned directly to you or delivered through a
                batch, it will appear here with its thumbnail, status, and
                launch access.
              </Text>
            </Box>
          ) : filteredCourses.length === 0 ? (
            <Box
              bg={cardBg}
              borderRadius="2xl"
              borderWidth="1px"
              borderColor={borderColor}
              p={{ base: 5, md: 8 }}
            >
              <Text fontWeight="semibold" fontSize="lg">
                No courses match this filter
              </Text>
              <Text color={subduedText} mt={2} display={{ base: "none", md: "block" }}>
                Try another search keyword or switch the status filter to see
                the rest of your learning library.
              </Text>
            </Box>
          ) : (
            <SimpleGrid columns={{ base: 1, sm: 2, lg: 3, xl: 4 }} spacing={{ base: 3, md: 4 }}>
              {filteredCourses.map((course, index) => (
                <MYCourseBoardCard
                  key={course.courseId}
                  course={course}
                  index={index}
                  handleOpenCourse={handleOpenCourse}
                  handleDownloadCertificate={handleDownloadCertificate}
                  isCertificateDownloading={courseStore.certificateDownloadCourseId === course.courseId}
                  getStatusColor={getStatusColor}
                  formatDate={formatDate}
                />
              ))}
            </SimpleGrid>
          )}
        </Stack>
      </Box>
    );
  },
);

export default MyCoursesBoard;
