"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { observer } from "mobx-react-lite";
import {
  Box,
  Button,
  Flex,
  Heading,
  HStack,
  IconButton,
  Progress,
  Text,
  useColorModeValue,
} from "@chakra-ui/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { CourseStepper } from "./CourseStepper";
import Step1BasicInfo from "./steps/Step1BasicInfo";
import Step2Structure from "./steps/Step2Structure";
import Step3Progress from "./steps/Step3Progress";
import Step4Pricing from "./steps/Step4Pricing";
import Step7Preview from "./steps/Step7Preview";
import Step8Review from "./steps/Step8Review";
import { CourseFormState, buildCoursePayload, collectCourseUploadFiles, courseToFormState, initialCourseFormState, missingLessonPdf } from "./courseForm";
import { courseStore } from "@/app/store/courseStore/courseStore";
import stores from "@/app/store/stores";

const TOTAL_STEPS = 6;

interface CourseListProps {
  mode?: "create" | "edit";
  courseId?: string;
  initialCourse?: any;
  initialFolderId?: string;
  onSuccess?: () => void;
  onCancel?: () => void;
}

function CourseList({ mode = "create", courseId, initialCourse, initialFolderId, onSuccess, onCancel }: CourseListProps) {
  const cardBg = useColorModeValue("white", "gray.800");
  const borderColor = useColorModeValue("gray.200", "gray.700");
  const pageBg = useColorModeValue("gray.50", "gray.900");
  const mutedText = useColorModeValue("gray.500", "gray.400");
  const titleText = useColorModeValue("gray.800", "white");
  const [currentStep, setCurrentStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());
  const [stepProgress, setStepProgress] = useState<Record<number, number>>({});
  const [courseForm, setCourseForm] = useState<CourseFormState>(() => {
    if (mode === "edit" && initialCourse) {
      return courseToFormState(initialCourse);
    }
    return initialCourseFormState;
  });
  const [finalAction, setFinalAction] = useState<"draft" | "publish">(mode === "create" ? "draft" : "publish");
  const topRef = useRef<HTMLDivElement>(null);
  const hasMountedStepRef = useRef(false);

  useEffect(() => {
    if (!hasMountedStepRef.current) {
      hasMountedStepRef.current = true;
      return;
    }
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [currentStep]);
  const router = useRouter();
  const isEditMode = mode === "edit";
  const role = String(stores.auth.userType || stores.auth.user?.role || "").toLowerCase();
  const isSuperadmin = role === "superadmin";
  const companyOptions = useMemo(() => {
    const managedCompanies = stores.companyStore.companies.data || [];
    const accountCompany = stores.auth.user?.companyDetails;
    const options = isSuperadmin
      ? managedCompanies
      : accountCompany?._id
        ? [accountCompany]
        : [];
    const currentCompany = initialCourse?.company;

    if (
      currentCompany?._id &&
      !options.some((company: any) => String(company?._id) === String(currentCompany._id))
    ) {
      return [currentCompany, ...options];
    }

    return options;
  }, [initialCourse?.company, isSuperadmin, stores.auth.user?.companyDetails, stores.companyStore.companies.data]);

  useEffect(() => {
    if (isSuperadmin && !stores.companyStore.companies.data?.length) {
      stores.companyStore.getManagedCompanies().catch(() => undefined);
    }
  }, [isSuperadmin]);

  useEffect(() => {
    if (courseForm.basicInfo.companyId) {
      return;
    }

    const activeCompanyId = stores.companyStore.getActiveCompanyId();
    if (!activeCompanyId) {
      return;
    }

    setCourseForm((current) => ({
      ...current,
      basicInfo: {
        ...current.basicInfo,
        companyId: activeCompanyId,
      },
    }));
  }, [companyOptions.length, courseForm.basicInfo.companyId]);

  useEffect(() => {
    if (isEditMode || courseForm.basicInfo.courseCode) {
      return;
    }

    courseStore
      .fetchNextCourseCode()
      .then((courseCode) => {
        if (!courseCode) {
          return;
        }

        setCourseForm((prev) => ({
          ...prev,
          basicInfo: {
            ...prev.basicInfo,
            courseCode,
          },
        }));
      })
      .catch(() => undefined);
  }, [courseForm.basicInfo.courseCode, isEditMode]);

  useEffect(() => {
    if (!isEditMode) {
      return;
    }

    if (!courseId) {
      if (initialCourse) {
        setCourseForm(courseToFormState(initialCourse));
      }
      return;
    }

    let isMounted = true;
    courseStore
      .fetchCourse(courseId, { includeCurriculum: true })
      .then((course) => {
        if (course && isMounted) {
          setCourseForm(courseToFormState(course));
        }
      })
      .catch(() => undefined);

    return () => {
      isMounted = false;
    };
  }, [courseId, initialCourse, isEditMode]);

  const updateStepProgress = useCallback((step: number, progress: number) => {
    setStepProgress((prev) => {
      if (prev[step] === progress) {
        return prev;
      }

      return { ...prev, [step]: progress };
    });
  }, []);

  const goNext = () => {
    if (currentStep < TOTAL_STEPS - 1) {
      setCompletedSteps((prev) => new Set(prev).add(currentStep));
      setCurrentStep(currentStep + 1);
    }
  };

  const goBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSave = async (action: "draft" | "publish") => {
    if (courseForm.structure.modules.some(module => module.sections.some(missingLessonPdf))) {
      courseStore.error = "Upload a PDF for each document lesson before saving.";
      setCurrentStep(1);
      return;
    }
    if (
      action === "publish" &&
      courseForm.basicInfo.visibilityType === "public" &&
      !courseForm.basicInfo.companyId
    ) {
      courseStore.error = "Select a company before publishing a public course.";
      setCurrentStep(0);
      return;
    }

    let wasSuccessful = false;
    const uploadFiles = collectCourseUploadFiles(courseForm);
    const payload: any = buildCoursePayload(courseForm, action);
    if (!isEditMode && initialFolderId) {
      payload.courseLibraryFolderId = initialFolderId;
    }

    try {
      const input = {
        payload,
        thumbnailFile: courseForm.basicInfo.thumbnail?.file ?? null,
        scormFiles: uploadFiles.scormFiles,
        contentFiles: uploadFiles.contentFiles,
        studyMaterialFiles: uploadFiles.studyMaterialFiles,
      };

      if (isEditMode && courseId) {
        await courseStore.updateCourse(courseId, input, {
          action,
          fileCount: uploadFiles.totalFileCount,
        });
      } else {
        await courseStore.createCourse(input, {
          action,
          fileCount: uploadFiles.totalFileCount,
        });
      }

      wasSuccessful = true;
      if (onSuccess) {
        onSuccess();
      } else {
        router.push("/dashboard/course");
      }
    } catch (err) {
      console.error("Failed to save course:", err);
    } finally {
      if (wasSuccessful) {
        setTimeout(() => {
          courseStore.resetSubmissionState();
        }, 250);
      }
    }
  };

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 0:
        return (
          <Step1BasicInfo
            value={courseForm.basicInfo}
            onChange={(basicInfo) => setCourseForm((prev) => ({ ...prev, basicInfo }))}
            onProgressChange={(progress) => updateStepProgress(0, progress)}
            companies={companyOptions}
            isCompanySelectionDisabled={!isSuperadmin}
          />
        );
      case 1:
        return (
          <Step2Structure
            value={courseForm.structure}
            onChange={(structure) => setCourseForm((prev) => ({ ...prev, structure }))}
            onProgressChange={(progress) => updateStepProgress(1, progress)}
          />
        );
      case 2:
        return (
          <Step3Progress
            value={courseForm.progress}
            onChange={(progress) => setCourseForm((prev) => ({ ...prev, progress }))}
            onProgressChange={(progressValue) => updateStepProgress(2, progressValue)}
          />
        );
      case 3:
        return (
          <Step4Pricing
            value={courseForm.pricing}
            onChange={(pricing) => setCourseForm((prev) => ({ ...prev, pricing }))}
            onProgressChange={(progress) => updateStepProgress(3, progress)}
          />
        );
      case 4:
        return (
          <Step7Preview
            courseForm={courseForm}
            onProgressChange={(progress) => updateStepProgress(4, progress)}
          />
        );
      case 5:
        return (
          <Step8Review
            courseForm={courseForm}
            onEditStep={setCurrentStep}
            submitAction={finalAction}
            onSubmitActionChange={setFinalAction}
            onSubmit={() => handleSave(finalAction)}
            isSubmitting={courseStore.isSubmitting}
            allowPublish={isEditMode}
          />
        );
      default:
        return null;
    }
  };

  return (
    <Box ref={topRef} minH="100vh" bg={pageBg}>
      {courseStore.isSubmitting && (
        <Flex
          position="fixed"
          inset={0}
          zIndex={1000}
          bg="blackAlpha.600"
          backdropFilter="blur(8px)"
          align="center"
          justify="center"
          p={{ base: 4, md: 6 }}
        >
          <Box
            w="min(520px, 100%)"
            borderRadius="2xl"
            bg={cardBg}
            boxShadow="2xl"
            p={{ base: 5, md: 7 }}
            border="1px solid"
            borderColor={borderColor}
          >
            <Flex align="center" gap={4} mb={4}>
              <Flex
                w="48px"
                h="48px"
                borderRadius="xl"
                bg="brand.500"
                align="center"
                justify="center"
                flexShrink={0}
                boxShadow="md"
              >
                <Box
                  w="20px"
                  h="20px"
                  borderRadius="full"
                  border="2.5px solid rgba(255,255,255,0.35)"
                  borderTopColor="white"
                  sx={{ animation: "course-submit-spin 0.9s linear infinite" }}
                />
              </Flex>
              <Box>
                <Heading size="sm" fontWeight="600" color={titleText}>
                  {courseStore.submissionStage || (isEditMode ? "Updating course" : "Submitting course")}
                </Heading>
                <Text mt={1} fontSize="sm" color={mutedText} lineHeight="1.5">
                  {courseStore.submissionDetail || "Please keep this tab open while we finish preparing the course."}
                </Text>
              </Box>
            </Flex>

            <Progress
              value={Math.max(courseStore.submissionProgress, 8)}
              size="sm"
              colorScheme="brand"
              borderRadius="full"
              mb={3}
            />

            <Flex justify="space-between" gap={4} fontSize="xs" color={mutedText}>
              <Text>{Math.max(courseStore.submissionProgress, 8)}% complete</Text>
              <Text textAlign="right">SCORM, MP4, and PDF files upload in parts before creation.</Text>
            </Flex>
          </Box>
          <style>{`@keyframes course-submit-spin { to { transform: rotate(360deg); } }`}</style>
        </Flex>
      )}

      <Box px={{ base: 2, md: 6 }} pt={{ base: 2.5, md: 5 }} pb={{ base: 6, md: 8 }} maxW="1200px" mx="auto">
        <Flex
          bg={cardBg}
          border="1px solid"
          borderColor={borderColor}
          borderRadius={{ base: "xl", md: "2xl" }}
          px={{ base: 2.5, md: 4 }}
          py={{ base: 2, md: 3 }}
          mb={{ base: 3, md: 5 }}
          align="center"
          justify="space-between"
          gap={3}
        >
          <HStack spacing={{ base: 2.5, md: 3 }} minW={0}>
            <IconButton
              aria-label="Back"
              icon={<ChevronLeft size={18} />}
              size="sm"
              variant="outline"
              borderRadius="lg"
              onClick={() => (onCancel ? onCancel() : router.push("/dashboard"))}
            />
            <Box minW={0}>
              <Heading
                size={{ base: "sm", md: "md" }}
                fontWeight="600"
                color={titleText}
                lineHeight="1.2"
                noOfLines={1}
              >
                {isEditMode ? "Edit Course" : "Create New Course"}
              </Heading>
              <Text fontSize="xs" color={mutedText} mt={0.5}>
                Step {currentStep + 1} of {TOTAL_STEPS}
              </Text>
            </Box>
          </HStack>

          <Text
            display={{ base: "none", lg: "block" }}
            fontSize="xs"
            color={mutedText}
            textAlign="right"
            maxW="420px"
          >
            {currentStep === TOTAL_STEPS - 1
              ? isEditMode
                ? "Choose draft or publish once and submit from the final review."
                : "New courses are created as drafts first. Publish them from the course list after modules are ready."
              : "Complete the course setup to unlock the final submit action."}
          </Text>
        </Flex>

        <CourseStepper
          currentStep={currentStep}
          onStepClick={setCurrentStep}
          completedSteps={completedSteps}
          stepProgress={stepProgress[currentStep] ?? 0}
        />

        {courseStore.error && !courseStore.isSubmitting && (
          <Box
            my={4}
            px={4}
            py={3}
            borderRadius="xl"
            border="1px solid"
            borderColor="red.200"
            bg="red.50"
            color="red.800"
            fontSize="sm"
            lineHeight="1.5"
          >
            {courseStore.error}
          </Box>
        )}

        {renderCurrentStep()}

        {currentStep < TOTAL_STEPS - 1 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.15 }}
          >
            <Flex
              justify="space-between"
              align="center"
              direction="row"
              mt={{ base: 5, md: 8 }}
              pt={{ base: 3.5, md: 6 }}
              gap={3}
              borderTop="1px solid"
              borderColor={borderColor}
            >
              <IconButton
                aria-label="Previous step"
                icon={<ChevronLeft size={18} />}
                onClick={goBack}
                isDisabled={currentStep === 0 || courseStore.isSubmitting}
                variant="outline"
                borderRadius="xl"
                size="sm"
                display={{ base: "inline-flex", sm: "none" }}
              />
              <Button
                onClick={goBack}
                isDisabled={currentStep === 0 || courseStore.isSubmitting}
                variant="outline"
                borderRadius="xl"
                leftIcon={<ChevronLeft size={16} />}
                fontWeight="600"
                size="md"
                display={{ base: "none", sm: "inline-flex" }}
              >
                Back
              </Button>

              <Button
                onClick={goNext}
                isDisabled={courseStore.isSubmitting}
                colorScheme="brand"
                borderRadius="xl"
                rightIcon={<ChevronRight size={16} />}
                px={{ base: 5, sm: 6 }}
                fontWeight="600"
                size={{ base: "sm", sm: "md" }}
              >
                Next
              </Button>
            </Flex>
          </motion.div>
        )}
      </Box>
    </Box>
  );
}

export default observer(CourseList);
