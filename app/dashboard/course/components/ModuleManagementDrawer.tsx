"use client";

import CommonDrawer from "@/app/component/common/Drawer/CommonDrawer";
import CustomInput from "@/app/component/config/component/customInput/CustomInput";
import { CourseListItem, courseStore } from "@/app/store/courseStore/courseStore";
import {
  Alert,
  AlertDescription,
  AlertIcon,
  AlertTitle,
  Badge,
  Box,
  Button,
  Flex,
  HStack,
  Heading,
  Image,
  IconButton,
  Progress,
  SimpleGrid,
  Stack,
  Text,
  VStack,
  useColorModeValue,
  useToast,
} from "@chakra-ui/react";
import { useEffect, useState } from "react";
import {
  FiBookOpen,
  FiCheckCircle,
  FiChevronDown,
  FiChevronUp,
  FiClipboard,
  FiFileText,
  FiInfo,
  FiImage,
  FiLayers,
  FiLoader,
  FiLock,
  FiPackage,
  FiPlayCircle,
  FiPlus,
  FiTrash2,
  FiUnlock,
  FiUploadCloud,
  FiVideo,
  FiX
} from "react-icons/fi";
import CourseQuizBuilder from "../components/CourseQuizBuilder";
import {
  CourseModuleSectionInput,
  CourseQuizInput,
  StoredFile,
  createEmptyModuleSection,
  createEmptyQuiz,
  createExistingStoredFile,
  createStoredFile,
  createStudyMaterialFiles,
  createUrlStoredFile,
  getFileKindLabel,
  getExistingSectionContentType,
  lessonFileForSection,
  lessonUploads,
  missingLessonPdf,
  mapExistingQuiz,
  summarizeQuiz,
} from "../courseForm";

interface ModuleManagementDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  course: CourseListItem;
  onModulesUpdated?: () => void;
}

interface FullModuleFormState {
  name: string;
  description: string;
  thumbnail: StoredFile | null;
  hasQuiz: boolean;
  hasTest: boolean;
  quiz: CourseQuizInput;
  studyMaterials: StoredFile[];
  sections: CourseModuleSectionInput[];
}

export default function ModuleManagementDrawer({
  isOpen,
  onClose,
  course,
  onModulesUpdated,
}: ModuleManagementDrawerProps) {
  const [modules, setModules] = useState<any[]>([]);
  const [isLoadingModules, setIsLoadingModules] = useState(false);
  const [savingModuleId, setSavingModuleId] = useState<string | null>(null);
  const [deletingModuleId, setDeletingModuleId] = useState<string | null>(null);
  const [saveProgress, setSaveProgress] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [expandedModuleId, setExpandedModuleId] = useState<string | null>(null);

  // Draft new module form
  const [isNewModuleFormOpen, setIsNewModuleFormOpen] = useState(false);

  const isCourseFree = course.commerce?.pricingModel === "free";

  // Per-module editable forms state dictionary
  const [moduleForms, setModuleForms] = useState<Record<string, FullModuleFormState>>({});

  const courseId = course._id;
  const toast = useToast();

  // Color Mode Theme Hooks
  const bg = useColorModeValue("gray.50", "gray.900");
  const cardBg = useColorModeValue("white", "gray.800");
  const borderColor = useColorModeValue("gray.200", "gray.700");
  const textColor = useColorModeValue("gray.900", "white");
  const mutedText = useColorModeValue("gray.600", "gray.400");
  const headerBg = useColorModeValue("gray.900", "gray.950");
  const bannerBg = useColorModeValue("brand.50", "whiteAlpha.100");
  const bannerBorder = useColorModeValue("brand.200", "brand.700");
  const bannerTextColor = useColorModeValue("brand.700", "brand.200");
  const formBg = useColorModeValue("white", "gray.800");
  const formBorderColor = useColorModeValue("brand.500", "brand.400");
  const sectionBg = useColorModeValue("gray.50", "gray.900");

  const buildInitialForm = (mod?: any): FullModuleFormState => {
    if (!mod) {
      return {
        name: "",
        description: "",
        thumbnail: null,
        hasQuiz: false,
        hasTest: false,
        quiz: createEmptyQuiz("Module quiz"),
        studyMaterials: [],
        sections: [createEmptyModuleSection()],
      };
    }

    const mappedSections: CourseModuleSectionInput[] = Array.isArray(mod.sections) && mod.sections.length > 0
      ? mod.sections.map((sec: any, sIdx: number) => ({
          id: String(sec.sectionId || sec._id || `sec-${sIdx + 1}`),
          title: sec.title || "",
          description: sec.description || "",
          isFreePreview: sec.isFreePreview === true,
          contentType: getExistingSectionContentType(sec.content),
          videoUrl: sec.content?.sourceType === "url" ? String(sec.content?.previewUrl || "") : "",
          contentFile: createExistingStoredFile(sec.content, `Section ${sIdx + 1} content`),
          studyMaterials: Array.isArray(sec.studyMaterial)
            ? sec.studyMaterial.map((m: any, mIdx: number) => ({
                id: m._id || `s-mat-${mIdx}`,
                name: m.name || "PDF Document",
                file: null,
                kind: m.kind || "document",
                previewUrl: m.previewUrl,
              }))
            : [],
        }))
      : [createEmptyModuleSection()];

    const moduleTitle = mod.title || "";
    const mappedQuiz = mapExistingQuiz(
      mod.assessments?.quiz,
      `${moduleTitle || "Module"} quiz`,
    );

    return {
      name: mod.title || "",
      description: mod.summary || "",
      thumbnail: mod.thumbnailUrl
        ? createExistingStoredFile(
            {
              name: "Module thumbnail",
              kind: "image",
              mimeType: "image/*",
              previewUrl: mod.thumbnailUrl,
            },
            "Module thumbnail"
          )
        : null,
      hasQuiz: Boolean(mod.assessments?.quizEnabled || mappedQuiz.questions.length > 0),
      hasTest: Boolean(mod.assessments?.testEnabled),
      quiz: mappedQuiz,
      studyMaterials: Array.isArray(mod.studyMaterial)
        ? mod.studyMaterial
            .map((material: any, materialIndex: number) =>
              createExistingStoredFile(material, `Module material ${materialIndex + 1}`)
            )
            .filter(Boolean) as StoredFile[]
        : [],
      sections: mappedSections,
    };
  };

  const loadModules = async () => {
    if (!courseId) return;
    setIsLoadingModules(true);
    setErrorMessage(null);
    try {
      const data = await courseStore.fetchCourseModules(courseId, { reset: true, limit: 100 });
      const loaded = Array.isArray(data) ? data : courseStore.modules || [];
      setModules(loaded);

      // Initialize form state for each module
      const initialForms: Record<string, FullModuleFormState> = {};
      loaded.forEach((mod: any) => {
        initialForms[mod._id] = buildInitialForm(mod);
      });
      setModuleForms(initialForms);

      if (loaded.length > 0 && !expandedModuleId) {
        setExpandedModuleId(loaded[0]._id);
      }
    } catch (err: any) {
      setErrorMessage(err?.message || "Failed to load course modules");
    } finally {
      setIsLoadingModules(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadModules();
      setIsNewModuleFormOpen(false);
      setErrorMessage(null);
      setSuccessMessage(null);
    }
  }, [isOpen, courseId]);

  const handleOpenAddForm = () => {
    setErrorMessage(null);
    setSuccessMessage(null);
    setModuleForms((prev) => ({
      ...prev,
      new: buildInitialForm(),
    }));
    setIsNewModuleFormOpen(true);
    setExpandedModuleId("new");
  };

  const handleCancelNewForm = () => {
    if (savingModuleId) return;
    setIsNewModuleFormOpen(false);
  };

  // Helper to update module form state for a given moduleId
  const updateModuleForm = (moduleId: string, patch: Partial<FullModuleFormState>) => {
    setModuleForms((prev) => ({
      ...prev,
      [moduleId]: {
        ...(prev[moduleId] || buildInitialForm()),
        ...patch,
      },
    }));
  };

  // Section helper handlers for a module
  const addSection = (moduleId: string) => {
    const currentForm = moduleForms[moduleId] || buildInitialForm();
    updateModuleForm(moduleId, {
      sections: [...currentForm.sections, createEmptyModuleSection()],
    });
  };

  const removeSection = (moduleId: string, sectionId: string) => {
    const currentForm = moduleForms[moduleId] || buildInitialForm();
    if (currentForm.sections.length <= 1) return;
    updateModuleForm(moduleId, {
      sections: currentForm.sections.filter((s) => s.id !== sectionId),
    });
  };

  const updateSection = (moduleId: string, sectionId: string, patch: Partial<CourseModuleSectionInput>) => {
    const currentForm = moduleForms[moduleId] || buildInitialForm();
    updateModuleForm(moduleId, {
      sections: currentForm.sections.map((sec) => (sec.id === sectionId ? { ...sec, ...patch } : sec)),
    });
  };

  const handleSectionFileChange = (moduleId: string, section: CourseModuleSectionInput, input: HTMLInputElement) => {
    const file = input.files?.[0];
    input.value = "";
    if (!file || section.contentType === "video_url") return;
    const contentFile = lessonFileForSection(section, file);
    if (!contentFile) {
      setErrorMessage(lessonUploads[section.contentType].prompt + ". Choose a non-empty file matching the selected lesson type.");
      return;
    }
    setErrorMessage(null);
    updateSection(moduleId, section.id, { videoUrl: "", contentFile });
  };

  const handleModuleThumbnailChange = (moduleId: string, fileList: FileList | null) => {
    const file = fileList?.[0];
    if (!file) return;

    updateModuleForm(moduleId, {
      thumbnail: createStoredFile(file, "image", URL.createObjectURL(file)),
    });
  };

  const handleModuleStudyMaterialChange = (moduleId: string, fileList: FileList | null) => {
    if (!fileList?.length) return;
    const currentForm = moduleForms[moduleId] || buildInitialForm();
    updateModuleForm(moduleId, {
      studyMaterials: [...currentForm.studyMaterials, ...createStudyMaterialFiles(fileList)],
    });
  };

  const removeModuleStudyMaterial = (moduleId: string, materialId: string) => {
    const currentForm = moduleForms[moduleId] || buildInitialForm();
    updateModuleForm(moduleId, {
      studyMaterials: currentForm.studyMaterials.filter((material) => material.id !== materialId),
    });
  };

  const addModuleStudyMaterialUrl = (moduleId: string) => {
    const url = window.prompt("Document URL");
    if (!url?.trim()) return;
    const currentForm = moduleForms[moduleId] || buildInitialForm();
    const material = createUrlStoredFile(url, "document", "Document URL");
    if (!material) return;
    updateModuleForm(moduleId, {
      studyMaterials: [...currentForm.studyMaterials, material],
    });
  };

  const handleSectionStudyMaterialChange = (moduleId: string, sectionId: string, fileList: FileList | null) => {
    if (!fileList?.length) return;
    const currentForm = moduleForms[moduleId] || buildInitialForm();
    const targetSection = currentForm.sections.find((s) => s.id === sectionId);
    if (!targetSection) return;
    updateSection(moduleId, sectionId, {
      studyMaterials: [...targetSection.studyMaterials, ...createStudyMaterialFiles(fileList)],
    });
  };

  const removeSectionStudyMaterial = (moduleId: string, sectionId: string, materialId: string) => {
    const currentForm = moduleForms[moduleId] || buildInitialForm();
    const targetSection = currentForm.sections.find((s) => s.id === sectionId);
    if (!targetSection) return;
    updateSection(moduleId, sectionId, {
      studyMaterials: targetSection.studyMaterials.filter((mat) => mat.id !== materialId),
    });
  };

  const addSectionStudyMaterialUrl = (moduleId: string, sectionId: string) => {
    const url = window.prompt("Document URL");
    if (!url?.trim()) return;
    const currentForm = moduleForms[moduleId] || buildInitialForm();
    const targetSection = currentForm.sections.find((s) => s.id === sectionId);
    const material = createUrlStoredFile(url, "document", "Document URL");
    if (!targetSection || !material) return;
    updateSection(moduleId, sectionId, {
      studyMaterials: [...targetSection.studyMaterials, material],
    });
  };

  const handleSaveModule = async (targetModuleId?: string) => {
    const isNew = !targetModuleId || targetModuleId === "new";
    const key = isNew ? "new" : targetModuleId;
    const formState = moduleForms[key];

    if (!formState || !formState.name.trim()) {
      setErrorMessage("Module title is required.");
      return;
    }

    if (formState.sections.length === 0 || !formState.sections[0].title.trim()) {
      setErrorMessage("At least one section with a title is required.");
      return;
    }

    if (formState.sections.some(missingLessonPdf)) {
      setErrorMessage("Upload a PDF for each document lesson before saving.");
      return;
    }
    setSavingModuleId(key);
    setSaveProgress(10);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const formData = new FormData();
      const contentUploadCounts = { scormZip: 0, contentMedia: 0 };
      let studyMaterialUploadIndex = 0;

      if (formState.thumbnail?.file) {
        formData.append("moduleThumbnail", formState.thumbnail.file);
      }

      const moduleStudyMaterials: any[] = [];
      formState.studyMaterials.forEach((material) => {
        if (material.file) {
          formData.append("studyMaterial", material.file);
          moduleStudyMaterials.push({
            name: material.name,
            fileName: material.file.name,
            uploadIndex: studyMaterialUploadIndex++,
            kind: material.kind,
            sourceType: "upload",
          });
        } else if (material.previewUrl) {
          moduleStudyMaterials.push({
            name: material.name,
            previewUrl: material.previewUrl,
            kind: material.kind,
            mimeType: material.type || (material.sourceType === "url" ? "application/url" : "application/octet-stream"),
            extension: material.extension || null,
            sizeInBytes: material.size || 0,
            sourceType: material.sourceType || (material.isUrl ? "url" : "upload"),
          });
        }
      });

      const sectionsPayload: any[] = [];
      formState.sections.forEach((sec, idx) => {
        let contentFileName = "";
        let contentUpload: { field: "scormZip" | "contentMedia"; index: number } | undefined;
        let contentPayload: any = null;
        if (sec.contentFile?.file) {
          contentFileName = sec.contentFile.file.name;
          const isScorm = sec.contentType === "scorm_upload";
          const fieldName = isScorm ? "scormZip" : "contentMedia";
          formData.append(fieldName, sec.contentFile.file);
          contentUpload = { field: fieldName, index: contentUploadCounts[fieldName]++ };
        } else if (sec.contentType === "video_url" && sec.videoUrl.trim()) {
          contentPayload = {
            name: sec.title || `Section ${idx + 1} video URL`,
            kind: "video",
            mimeType: "video/url",
            extension: null,
            sizeInBytes: 0,
            previewUrl: sec.videoUrl.trim(),
            sourceType: "url",
          };
        } else if (sec.contentFile?.previewUrl) {
          contentPayload = {
            name: sec.contentFile.name,
            kind: sec.contentFile.kind,
            mimeType: sec.contentFile.type || "application/octet-stream",
            extension: sec.contentFile.extension || null,
            sizeInBytes: sec.contentFile.size || 0,
            previewUrl: sec.contentFile.previewUrl,
            sourceType: sec.contentFile.sourceType || "upload",
          };
        }

        const sectionStudyMaterials: any[] = [];
        sec.studyMaterials.forEach((mat) => {
          if (mat.file) {
            formData.append("studyMaterial", mat.file);
            sectionStudyMaterials.push({ name: mat.name, fileName: mat.file.name, uploadIndex: studyMaterialUploadIndex++, kind: mat.kind });
          } else if (mat.previewUrl) {
            sectionStudyMaterials.push({
              name: mat.name,
              previewUrl: mat.previewUrl,
              kind: mat.kind,
              mimeType: mat.type || (mat.sourceType === "url" ? "application/url" : "application/octet-stream"),
              extension: mat.extension || null,
              sizeInBytes: mat.size || 0,
              sourceType: mat.sourceType || (mat.isUrl ? "url" : "upload"),
            });
          }
        });

        sectionsPayload.push({
          sectionId: sec.id,
          title: sec.title || `Section ${idx + 1}`,
          description: sec.description || "",
          isFreePreview: sec.isFreePreview === true,
          order: idx + 1,
          contentFileName,
          ...(contentUpload ? { contentUpload } : {}),
          content: contentPayload,
          studyMaterials: sectionStudyMaterials,
        });
      });

      const payload = {
        moduleId: isNew ? undefined : targetModuleId,
        name: formState.name,
        description: formState.description,
        thumbnailUrl: formState.thumbnail?.file ? "" : formState.thumbnail?.previewUrl || "",
        hasQuiz: formState.hasQuiz,
        hasTest: formState.hasTest,
        quiz: formState.hasQuiz ? summarizeQuiz(formState.quiz, `${formState.name || "Module"} quiz`) : null,
        studyMaterials: moduleStudyMaterials,
        sections: sectionsPayload,
      };

      formData.append("payload", JSON.stringify(payload));

      await courseStore.addSingleModule(courseId, formData, (progress) => {
        setSaveProgress(progress);
      });

      const actionText = isNew ? "uploaded & saved" : "updated";
      setSuccessMessage(`Module "${formState.name}" ${actionText} successfully!`);
      toast({
        title: "Module updated",
        description: `Module "${formState.name}" ${actionText} successfully.`,
        status: "success",
        duration: 3500,
        isClosable: true,
        position: "top-right",
      });
      if (isNew) {
        setIsNewModuleFormOpen(false);
      }

      await loadModules();
      onModulesUpdated?.();
    } catch (err: any) {
      const message = err?.message || "Failed to save module";
      setErrorMessage(message);
      toast({
        title: "Unable to save module",
        description: message,
        status: "error",
        duration: 4500,
        isClosable: true,
        position: "top-right",
      });
    } finally {
      setSavingModuleId(null);
      setSaveProgress(0);
    }
  };

  const handleDeleteModule = async (moduleId: string, moduleTitle: string) => {
    if (!confirm(`Are you sure you want to delete module "${moduleTitle}"?`)) return;
    setDeletingModuleId(moduleId);
    setErrorMessage(null);
    try {
      await courseStore.deleteCourseModule(courseId, moduleId);
      setSuccessMessage(`Module "${moduleTitle}" deleted successfully.`);
      await loadModules();
      onModulesUpdated?.();
    } catch (err: any) {
      setErrorMessage(err?.message || "Failed to delete module");
    } finally {
      setDeletingModuleId(null);
    }
  };

  // Render a full editable module form card (used for both existing modules & new module draft)
 const renderModuleCardForm = (
  key: string,
  isNew: boolean,
  modTitle?: string,
  modIndex?: number,
) => {
  const formState = moduleForms[key] || buildInitialForm();
  const isSaving = savingModuleId === key;

  const PanelHeader = ({
    icon,
    eyebrow,
    title,
    description,
    action,
  }: {
    icon: React.ReactNode;
    eyebrow: string;
    title: string;
    description: string;
    action?: React.ReactNode;
  }) => (
    <Flex
      align={{ base: "flex-start", sm: "center" }}
      justify="space-between"
      gap={4}
      mb={5}
      direction={{ base: "column", sm: "row" }}
    >
      <HStack align="flex-start" spacing={3.5}>
        <Flex
          w={10}
          h={10}
          flexShrink={0}
          align="center"
          justify="center"
          borderRadius="xl"
          bg="blue.50"
          color="blue.600"
          border="1px solid"
          borderColor="blue.100"
        >
          {icon}
        </Flex>

        <Box>
          <Text
            fontSize="10px"
            fontWeight="bold"
            color="blue.500"
            textTransform="uppercase"
            letterSpacing="0.12em"
            mb={0.5}
          >
            {eyebrow}
          </Text>
          <Text fontSize="sm" fontWeight="bold" color={textColor}>
            {title}
          </Text>
          <Text fontSize="xs" color={mutedText} mt={0.5} lineHeight="tall">
            {description}
          </Text>
        </Box>
      </HStack>

      {action}
    </Flex>
  );

  const UploadBox = ({
    children,
    compact = false,
  }: {
    children: React.ReactNode;
    compact?: boolean;
  }) => (
    <Box
      as="label"
      display="flex"
      alignItems="center"
      gap={3}
      p={compact ? 3 : 4}
      minH={compact ? "64px" : "80px"}
      borderRadius="xl"
      border="1.5px dashed"
      borderColor={borderColor}
      bg={cardBg}
      cursor="pointer"
      transition="all 0.2s ease"
      _hover={{
        borderColor: "blue.300",
        bg: sectionBg,
        transform: "translateY(-1px)",
        boxShadow: "sm",
      }}
    >
      {children}
    </Box>
  );

  const contentTypeOptions = [
    { label: "Video Upload", value: "video_upload" },
    { label: "Video URL", value: "video_url" },
    { label: "Document (PDF)", value: "document_upload" },
    { label: "SCORM Upload", value: "scorm_upload" },
  ];

  return (
    <Box borderTopWidth="1px" borderColor={borderColor} bg={bg}>
      <Box px={{ base: 2, md: 6, xl: 8 }} py={{ base: 3, md: 6 }}>
        <Stack spacing={{ base: 3.5, md: 5 }}>
          {/* Basic information */}
          <Box
            p={{ base: 3, md: 5 }}
            borderRadius={{ base: "xl", md: "2xl" }}
            border="1px solid"
            borderColor={borderColor}
            bg={cardBg}
            boxShadow="xs"
          >
            <PanelHeader
              icon={<FiBookOpen size={18} />}
              eyebrow="Step 1"
              title="Module information"
              description="Add the module identity and a short overview."
            />

            <CustomInput
              type="text"
              name={`moduleName-${key}`}
              label="Module name"
              required
              placeholder="e.g., Foundations & Core Concepts"
              value={formState.name}
              onChange={(e: any) => updateModuleForm(key, { name: e.target.value })}
            />

            <Box mt={4}>
              <Text fontSize="xs" fontWeight="500" color={textColor} mb={1.5}>
                Module thumbnail
              </Text>
              <UploadBox compact>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleModuleThumbnailChange(key, e.target.files)}
                  style={{ display: "none" }}
                />

                <Flex
                  w="56px"
                  h="40px"
                  align="center"
                  justify="center"
                  flexShrink={0}
                  borderRadius="lg"
                  overflow="hidden"
                  bg="brand.50"
                  color="brand.600"
                  border="1px solid"
                  borderColor={borderColor}
                >
                  {formState.thumbnail?.previewUrl ? (
                    <Image
                      src={formState.thumbnail.previewUrl}
                      alt={formState.thumbnail.name || "Module thumbnail"}
                      w="full"
                      h="full"
                      objectFit="cover"
                    />
                  ) : (
                    <FiImage size={18} />
                  )}
                </Flex>

                <Box flex={1} minW={0}>
                  <Text
                    fontSize="xs"
                    fontWeight={formState.thumbnail ? "500" : "normal"}
                    color={formState.thumbnail ? textColor : mutedText}
                    isTruncated
                  >
                    {formState.thumbnail?.name || "Add an optional module thumbnail"}
                  </Text>
                  <Text fontSize="10px" color={formState.thumbnail ? "brand.500" : mutedText} mt={0.5}>
                    {formState.thumbnail ? "Thumbnail ready" : "Used in the course player"}
                  </Text>
                </Box>

                {formState.thumbnail && (
                  <Button
                    size="xs"
                    colorScheme="red"
                    variant="ghost"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      updateModuleForm(key, { thumbnail: null });
                    }}
                    flexShrink={0}
                  >
                    Remove
                  </Button>
                )}
              </UploadBox>
            </Box>

            <Box mt={4}>
              <CustomInput
                type="textarea"
                name={`moduleOverview-${key}`}
                label="Module overview"
                rows={3}
                placeholder="Summarize what this module covers and what learners will gain."
                value={formState.description}
                onChange={(e: any) => updateModuleForm(key, { description: e.target.value })}
              />
            </Box>

            <Box mt={5}>
              <Flex align={{ base: "stretch", sm: "center" }} justify="space-between" direction={{ base: "column", sm: "row" }} gap={2} mb={2}>
                <Box>
                  <Text fontSize="xs" fontWeight="semibold" color={textColor}>
                    Module Study Materials
                  </Text>
                  <Text fontSize="xs" color={mutedText} mt={0.5}>
                    Files and document URLs attached directly to this module.
                  </Text>
                </Box>
                <Button size="xs" variant="outline" leftIcon={<FiPlus />} onClick={() => addModuleStudyMaterialUrl(key)}>
                  Add Document URL
                </Button>
              </Flex>

              <Box
                as="label"
                display="flex"
                alignItems="center"
                gap={3}
                border="1px dashed"
                borderColor={borderColor}
                borderRadius="xl"
                bg={bg}
                px={4}
                py={3}
                cursor="pointer"
              >
                <input
                  type="file"
                  hidden
                  accept="application/pdf,.pdf"
                  multiple
                  onChange={(event) => {
                    handleModuleStudyMaterialChange(key, event.target.files);
                    event.currentTarget.value = "";
                  }}
                />
                <FiFileText />
                <Text fontSize="xs" color={mutedText}>
                  Upload module document
                </Text>
              </Box>

              {formState.studyMaterials.length > 0 && (
                <VStack align="stretch" spacing={2} mt={3}>
                  {formState.studyMaterials.map((material) => (
                    <Flex key={material.id} align="center" gap={3} border="1px solid" borderColor={borderColor} borderRadius="lg" px={3} py={2}>
                      <FiFileText />
                      <Box minW={0} flex={1}>
                        <Text fontSize="xs" color={textColor} isTruncated>{material.name}</Text>
                        <Text fontSize="10px" color={mutedText}>{getFileKindLabel(material.kind)}</Text>
                      </Box>
                      <Button size="xs" colorScheme="red" variant="ghost" onClick={() => removeModuleStudyMaterial(key, material.id)}>
                        Remove
                      </Button>
                    </Flex>
                  ))}
                </VStack>
              )}
            </Box>
          </Box>

          {/* Sections */}
          <Box
            p={{ base: 4, md: 5 }}
            borderRadius="2xl"
            border="1px solid"
            borderColor={borderColor}
            bg={cardBg}
            boxShadow="sm"
          >
            <PanelHeader
              icon={<FiLayers size={18} />}
              eyebrow="Step 2"
              title={`Module sections (${formState.sections.length})`}
              description="Choose a PDF, uploaded video, video URL or SCORM package for each lesson."
              action={
                <Button
                  size="sm"
                  colorScheme="blue"
                  variant="outline"
                  leftIcon={<FiPlus />}
                  onClick={() => addSection(key)}
                  borderRadius="xl"
                  w={{ base: "full", sm: "auto" }}
                >
                  Add Section
                </Button>
              }
            />

            <VStack align="stretch" spacing={4}>
              {formState.sections.map((section, sIdx) => (
                <Box
                  key={section.id}
                  borderRadius="2xl"
                  border="1px solid"
                  borderColor={borderColor}
                  bg={sectionBg}
                  overflow="hidden"
                >
                  {/* Section header */}
                  <Flex
                    align="center"
                    justify="space-between"
                    gap={3}
                    px={{ base: 4, md: 5 }}
                    py={3.5}
                    bg={cardBg}
                    borderBottom="1px solid"
                    borderColor={borderColor}
                  >
                    <HStack spacing={3} minW={0}>
                      <Flex
                        w={9}
                        h={9}
                        align="center"
                        justify="center"
                        borderRadius="xl"
                        bg="blue.500"
                        color="white"
                        fontSize="xs"
                        fontWeight="bold"
                        flexShrink={0}
                      >
                        {String(sIdx + 1).padStart(2, "0")}
                      </Flex>
                      <Box minW={0}>
                        <Text fontSize="xs" fontWeight="bold" color={textColor}>
                          Section {sIdx + 1}
                        </Text>
                        <Text fontSize="xs" color={mutedText} isTruncated mt={0.5}>
                          {section.title || "Untitled section"}
                        </Text>
                      </Box>
                    </HStack>

                    {formState.sections.length > 1 && (
                      <IconButton
                        aria-label="Remove section"
                        icon={<FiTrash2 />}
                        size="sm"
                        colorScheme="red"
                        variant="ghost"
                        onClick={() => removeSection(key, section.id)}
                        borderRadius="lg"
                      />
                    )}
                  </Flex>

                  <Box p={{ base: 4, md: 5 }}>
                    <Flex
                      align="center"
                      justify="space-between"
                      gap={4}
                      p={3}
                      mb={5}
                      borderRadius="xl"
                      border="1px solid"
                      borderColor={borderColor}
                      bg={cardBg}
                    >
                      <HStack spacing={3}>
                        {section.isFreePreview ? <FiUnlock /> : <FiLock />}
                        <Box>
                          <Text fontSize="sm" fontWeight="semibold" color={textColor}>Allow preview</Text>
                          <Text fontSize="xs" color={mutedText} mt={0.5}>
                            Let public visitors preview this section before enrolling in a public course.
                          </Text>
                        </Box>
                      </HStack>
                      <Box flexShrink={0}>
                        <CustomInput
                          type="switch"
                          name={`preview-${section.id}`}
                          colorScheme="green"
                          value={section.isFreePreview}
                          onChange={(event: any) =>
                            updateSection(key, section.id, { isFreePreview: event.target.checked })
                          }
                          aria-label={`Allow preview for section ${sIdx + 1}`}
                        />
                      </Box>
                    </Flex>
                    <SimpleGrid columns={{ base: 1, xl: 2 }} spacing={{ base: 3.5, md: 5 }}>
                      <CustomInput
                        type="text"
                        name={`sectionTitle-${section.id}`}
                        label="Section title"
                        required
                        placeholder="e.g., Lesson 1: Introduction"
                        value={section.title}
                        onChange={(e: any) =>
                          updateSection(key, section.id, { title: e.target.value })
                        }
                      />

                      <CustomInput
                        type="select"
                        name={`contentType-${section.id}`}
                        label="Content type"
                        options={contentTypeOptions}
                        value={contentTypeOptions.find((o) => o.value === section.contentType) || contentTypeOptions[0]}
                        onChange={(selected: any) =>
                          updateSection(key, section.id, {
                            contentType: (selected?.value || "video_upload") as CourseModuleSectionInput["contentType"],
                            contentFile: null,
                            videoUrl: "",
                          })
                        }
                      />
                    </SimpleGrid>

                    <Box mt={4}>
                      {section.contentType === "video_url" ? (
                        <CustomInput
                          type="url"
                          name={`videoUrl-${section.id}`}
                          label="Primary lesson content (Video URL)"
                          placeholder="https://example.com/video.mp4"
                          value={section.videoUrl}
                          onChange={(e: any) =>
                            updateSection(key, section.id, { videoUrl: e.target.value, contentFile: null })
                          }
                        />
                      ) : (
                        <>
                          <Text fontSize="xs" fontWeight="500" color={textColor} mb={1.5}>
                            Primary lesson content
                          </Text>
                          <UploadBox compact>
                            <input
                              type="file"
                              accept={lessonUploads[section.contentType].accept}
                              onChange={(e) =>
                                handleSectionFileChange(key, section, e.target)
                              }
                              style={{ display: "none" }}
                            />

                            <Flex
                              w={9}
                              h={9}
                              align="center"
                              justify="center"
                              borderRadius="lg"
                              bg="brand.50"
                              color="brand.600"
                              flexShrink={0}
                            >
                              {section.contentType === "video_upload" ? (
                                <FiVideo size={17} />
                              ) : section.contentType === "document_upload" ? (
                                <FiFileText size={17} />
                              ) : (
                                <FiUploadCloud size={17} />
                              )}
                            </Flex>

                            <Box flex={1} minW={0}>
                              <Text
                                fontSize="xs"
                                fontWeight={section.contentFile ? "500" : "normal"}
                                color={section.contentFile ? textColor : mutedText}
                                isTruncated
                              >
                                {section.contentFile?.name || lessonUploads[section.contentType].prompt}
                              </Text>
                              <Text fontSize="10px" color={section.contentFile ? "brand.500" : mutedText} mt={0.5}>
                                {section.contentFile
                                  ? `${getFileKindLabel(section.contentFile.kind)} lesson ready`
                                  : "One primary lesson source per section"}
                              </Text>
                            </Box>

                            {section.contentFile && (
                              <Button
                                size="xs"
                                colorScheme="red"
                                variant="ghost"
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  updateSection(key, section.id, { contentFile: null });
                                }}
                                flexShrink={0}
                              >
                                Remove
                              </Button>
                            )}
                          </UploadBox>
                        </>
                      )}
                    </Box>

                    <Box mt={4}>
                      <CustomInput
                        type="textarea"
                        name={`sectionDesc-${section.id}`}
                        label="Section description"
                        rows={3}
                        placeholder="Explain what learners will cover in this section."
                        value={section.description}
                        onChange={(e: any) =>
                          updateSection(key, section.id, { description: e.target.value })
                        }
                      />
                    </Box>

                    <Box mt={5}>
                      <Flex align="center" justify="space-between" gap={3} mb={2}>
                        <Text fontSize="xs" fontWeight="semibold" color={textColor}>
                          Section Study Materials
                        </Text>
                        <Text fontSize="10px" color={mutedText}>
                          Upload document or add URL
                        </Text>
                      </Flex>

                      <SimpleGrid columns={{ base: 1, md: 2 }} spacing={3}>
                        <UploadBox compact>
                          <input
                            type="file"
                            multiple
                            accept="application/pdf,.pdf"
                            onChange={(e) => {
                              handleSectionStudyMaterialChange(key, section.id, e.target.files);
                              e.target.value = "";
                            }}
                            style={{ display: "none" }}
                          />

                          <Flex
                            w={9}
                            h={9}
                            align="center"
                            justify="center"
                            borderRadius="lg"
                            bg="blue.50"
                            color="blue.600"
                            flexShrink={0}
                          >
                            <FiFileText size={16} />
                          </Flex>

                          <Box flex={1} minW={0}>
                            <Text fontSize="xs" fontWeight="semibold" color={textColor}>
                              Upload document
                            </Text>
                            <Text fontSize="10px" color={mutedText} mt={0.5}>
                              {section.studyMaterials.length > 0
                                ? `${section.studyMaterials.length} material(s) attached`
                                : "Notes, worksheets, or references"}
                            </Text>
                          </Box>
                        </UploadBox>
                        <Button
                          variant="outline"
                          borderRadius="xl"
                          h="full"
                          minH="58px"
                          onClick={() => addSectionStudyMaterialUrl(key, section.id)}
                        >
                          Add Document URL
                        </Button>
                      </SimpleGrid>

                      {section.studyMaterials.length > 0 && (
                        <VStack align="stretch" spacing={2} mt={2.5}>
                          {section.studyMaterials.map((mat) => (
                            <Flex
                              key={mat.id}
                              align="center"
                              justify="space-between"
                              gap={3}
                              p={2.5}
                              px={3}
                              bg={cardBg}
                              borderRadius="lg"
                              border="1px solid"
                              borderColor={borderColor}
                            >
                              <HStack spacing={2.5} minW={0}>
                                <FiFileText color="#2563EB" />
                                <Text fontSize="xs" fontWeight="semibold" color={textColor} isTruncated>
                                  {mat.name}
                                </Text>
                              </HStack>
                              <Button
                                size="xs"
                                colorScheme="red"
                                variant="ghost"
                                onClick={() =>
                                  removeSectionStudyMaterial(key, section.id, mat.id)
                                }
                                flexShrink={0}
                              >
                                Remove
                              </Button>
                            </Flex>
                          ))}
                        </VStack>
                      )}
                    </Box>
                  </Box>
                </Box>
              ))}
            </VStack>
          </Box>

          {/* Quiz */}
          <Box
            p={{ base: 4, md: 5 }}
            borderRadius="2xl"
            border="1px solid"
            borderColor={borderColor}
            bg={cardBg}
            boxShadow="sm"
          >
            <Flex
              align={{ base: "flex-start", sm: "center" }}
              justify="space-between"
              direction={{ base: "column", sm: "row" }}
              gap={4}
            >
              <HStack align="flex-start" spacing={3.5}>
                <Flex
                  w={10}
                  h={10}
                  align="center"
                  justify="center"
                  borderRadius="xl"
                  bg="blue.50"
                  color="blue.600"
                  border="1px solid"
                  borderColor="blue.100"
                  flexShrink={0}
                >
                  <FiClipboard size={18} />
                </Flex>
                <Box>
                  <Text
                    fontSize="10px"
                    fontWeight="bold"
                    color="blue.500"
                    textTransform="uppercase"
                    letterSpacing="0.12em"
                    mb={0.5}
                  >
                    Step 4
                  </Text>
                  <Text fontSize="sm" fontWeight="bold" color={textColor}>
                    Checkpoint quiz
                  </Text>
                  <Text fontSize="xs" color={mutedText} mt={0.5} lineHeight="tall">
                    Optionally assess learners at the end of this module.
                  </Text>
                </Box>
              </HStack>

              <HStack
                spacing={3}
                px={3.5}
                py={2.5}
                borderRadius="xl"
                bg={sectionBg}
                border="1px solid"
                borderColor={borderColor}
              >
                <Text fontSize="xs" fontWeight="500" color={textColor}>
                  {formState.hasQuiz ? "Quiz enabled" : "Quiz disabled"}
                </Text>
                <Box>
                  <CustomInput
                    type="switch"
                    name={`hasQuiz-${key}`}
                    id={`hasQuizToggle-${key}`}
                    value={formState.hasQuiz}
                    onChange={(e: any) =>
                      updateModuleForm(key, { hasQuiz: e.target.checked })
                    }
                  />
                </Box>
              </HStack>
            </Flex>

            {formState.hasQuiz && (
              <Box mt={5} pt={5} borderTop="1px solid" borderColor={borderColor}>
                <CourseQuizBuilder
                  quiz={formState.quiz}
                  onChange={(quiz) =>
                    updateModuleForm(key, {
                      quiz,
                      hasQuiz: quiz.questions.length > 0 || formState.hasQuiz,
                    })
                  }
                  title={`${formState.name || "Module"} Checkpoint Quiz`}
                  helper="Add multiple-choice questions or import from Excel for this module."
                />
              </Box>
            )}
          </Box>
        </Stack>

        {/* Upload progress */}
        {isSaving && (
          <Box
            mt={5}
            p={4}
            borderRadius="xl"
            border="1px solid"
            borderColor="blue.100"
            bg="blue.50"
          >
            <Flex
              justify="space-between"
              align="center"
              fontSize="xs"
              fontWeight="semibold"
              color="blue.600"
              mb={2}
            >
              <HStack spacing={2}>
                <FiUploadCloud />
                <Text>Uploading and processing module content</Text>
              </HStack>
              <Text>{saveProgress}%</Text>
            </Flex>
            <Progress
              value={saveProgress}
              size="sm"
              colorScheme="blue"
              borderRadius="full"
              hasStripe
              isAnimated
            />
          </Box>
        )}
      </Box>

      {/* Sticky form actions */}
      <Flex
        position="sticky"
        bottom="0"
        zIndex={3}
        align={{ base: "stretch", sm: "center" }}
        justify="space-between"
        direction={{ base: "column", sm: "row" }}
        gap={3}
        px={{ base: 4, md: 6, xl: 8 }}
        py={4}
        bg={cardBg}
        borderTop="1px solid"
        borderColor={borderColor}
        boxShadow="0 -12px 30px rgba(15, 23, 42, 0.06)"
      >
        <HStack spacing={2} color={mutedText}>
          <FiPlayCircle size={15} />
          <Text fontSize="xs">
            Save this module before creating another one.
          </Text>
        </HStack>

        <HStack spacing={3} w={{ base: "full", sm: "auto" }}>
          {isNew && (
            <Button
              variant="ghost"
              isDisabled={isSaving}
              onClick={handleCancelNewForm}
              borderRadius="xl"
              flex={{ base: 1, sm: "initial" }}
            >
              Cancel
            </Button>
          )}
          <Button
            colorScheme="blue"
            isLoading={isSaving}
            loadingText="Saving..."
            leftIcon={<FiCheckCircle />}
            onClick={() => handleSaveModule(isNew ? undefined : key)}
            borderRadius="xl"
            px={6}
            flex={{ base: 1, sm: "initial" }}
            boxShadow="sm"
          >
            {isNew ? "Save Module" : "Save Changes"}
          </Button>
        </HStack>
      </Flex>
    </Box>
  );
};

const savingModuleTitle = savingModuleId
  ? moduleForms[savingModuleId]?.name || "Module"
  : "";
const visibleSaveProgress = savingModuleId ? Math.max(saveProgress, 10) : 0;

/* Replace your current Drawer JSX with this block. */

return (
  <CommonDrawer
    isOpen={isOpen}
    onClose={onClose}
    title="Course module builder"
    subtitle={`${course.title}${course.courseCode ? ` · ${course.courseCode}` : ""}`}
    headerRight={
      <Badge
        colorScheme={isCourseFree ? "green" : "orange"}
        variant="subtle"
        borderRadius="full"
        px={2.5}
        py={0.5}
        fontSize="11px"
        fontWeight="500"
        textTransform="none"
      >
        {isCourseFree ? "Free course" : "Paid course"}
      </Badge>
    }
    width={{ base: "100vw", xl: "88vw" }}
    isFullHeight
    bodyProps={{ p: 0, bg }}
  >
    {savingModuleId && (
      <Box
        position="fixed"
        top={{ base: "76px", md: "84px" }}
        right={{ base: 4, md: 8 }}
        zIndex={40}
        w={{ base: "calc(100vw - 32px)", sm: "380px" }}
        maxW="calc(90vw - 32px)"
        p={4}
        borderRadius="xl"
        border="1px solid"
        borderColor="brand.200"
        bg={cardBg}
        boxShadow="0 18px 45px rgba(15, 23, 42, 0.22)"
      >
        <Flex justify="space-between" align="flex-start" gap={4} mb={3}>
          <HStack spacing={3} minW={0}>
            <Flex
              w={9}
              h={9}
              align="center"
              justify="center"
              borderRadius="lg"
              bg="brand.50"
              color="brand.600"
              flexShrink={0}
            >
              <FiUploadCloud />
            </Flex>
            <Box minW={0}>
              <Text fontSize="sm" fontWeight="600" color={textColor}>
                Saving module changes
              </Text>
              <Text fontSize="xs" color={mutedText} mt={0.5} isTruncated>
                {savingModuleTitle}
              </Text>
            </Box>
          </HStack>
          <Text fontSize="xs" fontWeight="600" color="brand.600">
            {visibleSaveProgress}%
          </Text>
        </Flex>
        <Progress
          value={visibleSaveProgress}
          size="sm"
          colorScheme="brand"
          borderRadius="full"
          hasStripe
          isAnimated
        />
        <Text fontSize="11px" color={mutedText} mt={2}>
          Uploading content and updating quiz data. You can stay on this drawer.
        </Text>
      </Box>
    )}

    <Box
      px={{ base: 2, md: 6, xl: 8 }}
      py={{ base: 3, md: 6 }}
    >
          {errorMessage && (
            <Alert
              status="error"
              borderRadius="xl"
              mb={5}
              alignItems="flex-start"
              boxShadow="sm"
            >
              <AlertIcon mt={0.5} />
              <Box>
                <AlertTitle fontSize="sm">Unable to continue</AlertTitle>
                <AlertDescription fontSize="xs">{errorMessage}</AlertDescription>
              </Box>
            </Alert>
          )}

          {successMessage && (
            <Alert
              status="success"
              borderRadius="xl"
              mb={5}
              alignItems="flex-start"
              boxShadow="sm"
            >
              <AlertIcon mt={0.5} />
              <Box>
                <AlertTitle fontSize="sm">Module updated</AlertTitle>
                <AlertDescription fontSize="xs">{successMessage}</AlertDescription>
              </Box>
            </Alert>
          )}

          {/* Overview/control card */}
          <Flex
            align={{ base: "stretch", md: "center" }}
            justify="space-between"
            direction={{ base: "column", md: "row" }}
            gap={3}
            mb={{ base: 3.5, md: 5 }}
            p={{ base: 3, md: 5 }}
            borderRadius={{ base: "xl", md: "2xl" }}
            border="1px solid"
            borderColor={borderColor}
            bg={cardBg}
            boxShadow="xs"
          >
            <HStack spacing={3} align="flex-start">
              <Flex
                w={9}
                h={9}
                align="center"
                justify="center"
                borderRadius="xl"
                bg="brand.50"
                color="brand.600"
                flexShrink={0}
              >
                <FiLayers size={18} />
              </Flex>
              <Box>
                <HStack spacing={2} flexWrap="wrap">
                  <Heading size="sm" fontWeight="600" color={textColor}>
                    Course modules
                  </Heading>
                  <Badge
                    colorScheme="brand"
                    variant="subtle"
                    borderRadius="full"
                    px={2}
                    fontWeight="500"
                  >
                    {modules.length}
                  </Badge>
                </HStack>
                <Text fontSize="xs" color={mutedText} mt={1} lineHeight="1.4">
                  Expand a saved module to edit it, or add a new module.
                </Text>
              </Box>
            </HStack>

            <Button
              colorScheme="brand"
              leftIcon={<FiPlus />}
              isDisabled={isNewModuleFormOpen || Boolean(savingModuleId)}
              onClick={handleOpenAddForm}
              size="sm"
              h="38px"
              borderRadius="xl"
              px={4}
              fontWeight="500"
              w={{ base: "full", md: "auto" }}
            >
              {isNewModuleFormOpen ? "Finish current module" : "Add module"}
            </Button>
          </Flex>

          {/* New module */}
          {isNewModuleFormOpen && (
            <Box
              mb={7}
              borderRadius="2xl"
              borderWidth="2px"
              borderColor={formBorderColor}
              bg={formBg}
              overflow="hidden"
              boxShadow="lg"
            >
              <Flex
                px={{ base: 4, md: 5 }}
                py={4}
                align="center"
                justify="space-between"
                gap={3}
                bg="blue.50"
                borderBottom="1px solid"
                borderColor="blue.100"
              >
                <HStack spacing={3} minW={0}>
                  <Flex
                    w={9}
                    h={9}
                    borderRadius="xl"
                    bg="blue.500"
                    color="white"
                    align="center"
                    justify="center"
                    flexShrink={0}
                  >
                    <FiPlus />
                  </Flex>
                  <Box minW={0}>
                    <Heading size="xs" color="blue.900" fontWeight="bold">
                      New Module
                    </Heading>
                    <Text fontSize="xs" color="blue.600" mt={0.5} isTruncated>
                      Add the details, lessons, resources, and quiz, then save this module.
                    </Text>
                  </Box>
                </HStack>

                <IconButton
                  aria-label="Close new module form"
                  icon={<FiX />}
                  size="sm"
                  variant="ghost"
                  colorScheme="blue"
                  isDisabled={Boolean(savingModuleId)}
                  onClick={handleCancelNewForm}
                  borderRadius="lg"
                />
              </Flex>

              {renderModuleCardForm("new", true)}
            </Box>
          )}

          {/* Existing module list */}
          {isLoadingModules ? (
            <Flex
              direction="column"
              align="center"
              justify="center"
              minH="260px"
              py={12}
              color={mutedText}
              bg={cardBg}
              borderRadius="2xl"
              border="1px solid"
              borderColor={borderColor}
            >
              <Flex
                w={12}
                h={12}
                align="center"
                justify="center"
                borderRadius="2xl"
                bg="blue.50"
                color="blue.600"
              >
                <FiLoader size={23} className="animate-spin" />
              </Flex>
              <Text mt={3} fontSize="sm" fontWeight="semibold">
                Loading course modules...
              </Text>
              <Text mt={1} fontSize="xs">
                Preparing your saved module content.
              </Text>
            </Flex>
          ) : modules.length === 0 && !isNewModuleFormOpen ? (
            <Flex
              direction="column"
              align="center"
              justify="center"
              minH="280px"
              py={12}
              px={6}
              bg={cardBg}
              borderRadius="2xl"
              border="1.5px dashed"
              borderColor={borderColor}
              textAlign="center"
            >
              <Flex
                w={14}
                h={14}
                align="center"
                justify="center"
                borderRadius="2xl"
                bg="blue.50"
                color="blue.500"
                mb={4}
              >
                <FiPackage size={27} />
              </Flex>
              <Heading size="sm" color={textColor} fontWeight="bold">
                Start with your first module
              </Heading>
              <Text fontSize="xs" color={mutedText} mt={2} maxW="420px" lineHeight="tall">
                Add PDF, video or SCORM lessons, optional study materials and a checkpoint quiz.
              </Text>
              <Button
                mt={5}
                colorScheme="blue"
                leftIcon={<FiPlus />}
                onClick={handleOpenAddForm}
                borderRadius="xl"
              >
                Add First Module
              </Button>
            </Flex>
          ) : (
            <VStack align="stretch" spacing={3.5}>
              {modules.map((mod, idx) => {
                const isExpanded = expandedModuleId === mod._id;
                const isDeleting = deletingModuleId === mod._id;
                const formState = moduleForms[mod._id];
                const sectionCount =
                  formState?.sections?.length || mod.sectionCount || 0;

                return (
                  <Box
                    key={mod._id || idx}
                    borderRadius="2xl"
                    borderWidth="1px"
                    borderColor={isExpanded ? formBorderColor : borderColor}
                    bg={cardBg}
                    overflow="hidden"
                    boxShadow={isExpanded ? "md" : "sm"}
                    transition="all 0.2s ease"
                    _hover={!isExpanded ? { boxShadow: "md", transform: "translateY(-1px)" } : undefined}
                  >
                    <Flex
                      px={{ base: 4, md: 5 }}
                      py={4}
                      align="center"
                      justify="space-between"
                      gap={4}
                      bg={isExpanded ? sectionBg : cardBg}
                      cursor="pointer"
                      onClick={() =>
                        setExpandedModuleId(isExpanded ? null : mod._id)
                      }
                    >
                      <HStack spacing={{ base: 3, md: 4 }} minW={0}>
                        <Flex
                          w={10}
                          h={10}
                          borderRadius="xl"
                          bg={isExpanded ? "blue.500" : "blue.50"}
                          color={isExpanded ? "white" : "blue.600"}
                          align="center"
                          justify="center"
                          fontSize="xs"
                          fontWeight="bold"
                          flexShrink={0}
                          transition="all 0.2s ease"
                        >
                          {String(idx + 1).padStart(2, "0")}
                        </Flex>

                        <Box minW={0}>
                          <HStack spacing={2.5} flexWrap="wrap">
                            <Text
                              fontSize={{ base: "sm", md: "md" }}
                              fontWeight="bold"
                              color={textColor}
                              isTruncated
                            >
                              {formState?.name || mod.title}
                            </Text>
                          </HStack>

                          <HStack spacing={2} mt={1} color={mutedText}>
                            <FiLayers size={12} />
                            <Text fontSize="xs">
                              {sectionCount} {sectionCount === 1 ? "section" : "sections"}
                            </Text>
                            <Text fontSize="xs">•</Text>
                            <Text fontSize="xs">
                              {isExpanded ? "Editing open" : "Click to edit"}
                            </Text>
                          </HStack>
                        </Box>
                      </HStack>

                      <HStack spacing={1.5} onClick={(e) => e.stopPropagation()} flexShrink={0}>
                        <IconButton
                          aria-label="Delete module"
                          icon={<FiTrash2 />}
                          size="sm"
                          colorScheme="red"
                          variant="ghost"
                          isLoading={isDeleting}
                          onClick={() =>
                            handleDeleteModule(
                              mod._id,
                              formState?.name || mod.title,
                            )
                          }
                          borderRadius="lg"
                        />

                        <IconButton
                          aria-label={isExpanded ? "Collapse module" : "Expand module"}
                          icon={isExpanded ? <FiChevronUp /> : <FiChevronDown />}
                          size="sm"
                          variant="ghost"
                          colorScheme="blue"
                          onClick={() =>
                            setExpandedModuleId(isExpanded ? null : mod._id)
                          }
                          borderRadius="lg"
                        />
                      </HStack>
                    </Flex>

                    {isExpanded &&
                      renderModuleCardForm(mod._id, false, mod.title, idx)}
                  </Box>
                );
              })}
            </VStack>
          )}
        </Box>
        <Box
        bg={bannerBg}
        borderBottomWidth="1px"
        borderColor={bannerBorder}
        px={{ base: 4, md: 7, xl: 10 }}
        py={2}
      >
        <Flex
          // maxW="1440px"
          // mx="auto"
          align={{ base: "flex-start", md: "center" }}
          gap={3}
        >
          <Flex
            w={8}
            h={8}
            align="center"
            justify="center"
            borderRadius="lg"
            bg="blue.100"
            color="blue.600"
            flexShrink={0}
          >
            <FiInfo size={16} />
          </Flex>
          <Box>
            <Text fontSize="sm" fontWeight="bold" color={bannerTextColor}>
              Add and save one module at a time
            </Text>
            <Text fontSize="xs" color={bannerTextColor} mt={0.5} lineHeight="tall">
              Complete the active module and save it under this course. After it is saved,
              the Add Module button becomes available for the next module.
            </Text>
          </Box>
        </Flex>
      </Box>
  </CommonDrawer>
);
}
