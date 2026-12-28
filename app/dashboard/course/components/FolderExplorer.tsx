"use client";

import {
  CourseFolderAssignmentItem,
  CourseLibraryFolderItem,
  CourseListItem,
  courseStore,
} from "@/app/store/courseStore/courseStore";
import {
  AlertDialog,
  AlertDialogBody,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogOverlay,
  Badge,
  Box,
  Button,
  Flex,
  HStack,
  Icon,
  IconButton,
  Input,
  InputGroup,
  InputLeftElement,
  Select,
  SimpleGrid,
  Skeleton,
  SkeletonCircle,
  SkeletonText,
  Stack,
  Text,
  Tooltip,
  useBreakpointValue,
  useColorModeValue,
  useToast,
} from "@chakra-ui/react";
import { motion } from "framer-motion";
import { observer } from "mobx-react-lite";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  FiArrowLeft,
  FiBookOpen,
  FiCheckCircle,
  FiChevronLeft,
  FiChevronRight,
  FiEdit3,
  FiEye,
  FiFolder,
  FiGlobe,
  FiLock,
  FiPackage,
  FiPlus,
  FiSearch,
  FiTrash2,
  FiUsers,
} from "react-icons/fi";
import { getCategoryIconMeta } from "../utils/folderIconUtils";
import CreateCategoryModal from "./CreateCategoryModal";

interface FolderExplorerProps {
  folders: CourseLibraryFolderItem[];
  assignments: CourseFolderAssignmentItem[];
  courses: CourseListItem[];
  canCreateCourses: boolean;
  canEditCourses: boolean;
  canDeleteCourses: boolean;
  canManageFolders: boolean;
  canViewUsers: boolean;
  onOpenDetails: (course: CourseListItem) => void;
  onOpenEdit: (course: CourseListItem) => void;
  onOpenModulesDrawer?: (course: CourseListItem) => void;
  onCreateCourse: (folderId?: string) => void;
  onDeleteCourse?: any;
  onViewCourseUsers?: (course: CourseListItem) => void;
  onRegisterReload?: (reload: () => void) => void;
}

const ALL_COURSES_KEY = "__all_courses__";
const UNASSIGNED_KEY = "__unassigned__";
const PAGE_SIZE = 8;

export const FolderExplorer = observer(function FolderExplorer({
  folders,
  assignments,
  courses,
  canCreateCourses,
  canEditCourses,
  canDeleteCourses,
  canManageFolders,
  canViewUsers,
  onOpenDetails,
  onOpenEdit,
  onOpenModulesDrawer,
  onCreateCourse,
  onDeleteCourse,
  onViewCourseUsers,
  onRegisterReload,
}: FolderExplorerProps) {
  const toast = useToast();
  const [selectedFolder, setSelectedFolder] = useState<string | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingFolder, setEditingFolder] = useState<CourseLibraryFolderItem | null>(null);
  const [folderSearch, setFolderSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "draft" | "published">("all");
  const [pricingFilter, setPricingFilter] = useState<"all" | "free" | "paid">("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [publishTarget, setPublishTarget] = useState<CourseListItem | null>(null);
  const cancelPublishRef = useRef<HTMLButtonElement | null>(null);

  const cardBg = useColorModeValue("#FFFFFF", "#1E293B");
  const borderColor = useColorModeValue("#E2E8F0", "#334155");
  const titleColor = useColorModeValue("#0F172A", "#F8FAFC");
  const textColor = useColorModeValue("#475569", "#CBD5E1");
  const mutedColor = useColorModeValue("#64748B", "#94A3B8");
  const addFolderBg = useColorModeValue(
    "linear-gradient(180deg, rgba(239,246,255,0.7) 0%, rgba(219,234,254,0.4) 100%)",
    "rgba(30, 41, 59, 0.4)"
  );
  const fieldBg = useColorModeValue("#FAFAFA", "#0F172A");
  const tableHeaderBg = useColorModeValue("#F8FAFC", "#172033");
  const tableRowHoverBg = useColorModeValue("#F8FAFC", "#172033");
  const isMobile = useBreakpointValue({ base: true, md: false }) ?? false;
  const MotionBox = motion(Box);
  const MotionFlex = motion(Flex);

  const folderCounts = useMemo(() => {
    const counts = new Map<string, number>();
    assignments.forEach((assignment) => {
      const folderId = String(assignment.folder);
      counts.set(folderId, (counts.get(folderId) || 0) + 1);
    });
    return counts;
  }, [assignments]);

  const totalCourseCount = courseStore.courseSummary.total || courseStore.coursePagination.total || courses.length;
  const unassignedCount = Math.max(totalCourseCount - assignments.length, 0);

  const folderCards = useMemo(() => {
    return [
      {
        _id: ALL_COURSES_KEY,
        selectionKey: ALL_COURSES_KEY,
        name: "All Courses",
        description: "Browse every course available in your library.",
        courseCount: totalCourseCount,
        isVirtual: true,
      },
      {
        _id: UNASSIGNED_KEY,
        selectionKey: UNASSIGNED_KEY,
        name: "Unassigned",
        description: "Courses you have not placed in a personal folder yet.",
        courseCount: unassignedCount,
        isVirtual: true,
      },
      ...folders.map((folder) => ({
        ...folder,
        selectionKey: folder._id,
        courseCount: folderCounts.get(folder._id) || 0,
        isVirtual: false,
      })),
    ];
  }, [folderCounts, folders, totalCourseCount, unassignedCount]);

  const selectedFolderName = useMemo(() => {
    return folderCards.find((folder) => folder.selectionKey === selectedFolder)?.name || "";
  }, [folderCards, selectedFolder]);

  const selectedFolderRecord = useMemo(() => {
    return folders.find((folder) => folder._id === selectedFolder) || null;
  }, [folders, selectedFolder]);

  const selectedFolderKey = selectedFolder || ALL_COURSES_KEY;
  const selectedFolderCourseTotal = courseStore.coursePagination.total || courses.length;

  const buildCourseParams = (page: number) => {
    const params: Record<string, unknown> = {
      paginate: true,
      page,
      limit: PAGE_SIZE,
      folderId: selectedFolderKey,
    };

    if (selectedFolder) {
      if (folderSearch.trim()) {
        params.search = folderSearch.trim();
      }
      if (statusFilter !== "all") {
        params.status = statusFilter;
      }
      if (pricingFilter !== "all") {
        params.pricingModel = pricingFilter;
      }
    }

    return params;
  };

  const reloadCurrentCourses = async (page = currentPage) => {
    await courseStore.fetchCourses(buildCourseParams(page));
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedFolder, folderSearch, pricingFilter, statusFilter]);

  useEffect(() => {
    reloadCurrentCourses(currentPage).catch(() => undefined);
  }, [currentPage, selectedFolder, folderSearch, statusFilter, pricingFilter]);

  useEffect(() => {
    if (!onRegisterReload) {
      return;
    }

    onRegisterReload(() => {
      void reloadCurrentCourses(currentPage);
    });
  }, [currentPage, folderSearch, onRegisterReload, pricingFilter, selectedFolder, statusFilter]);

  const handleCreateFolder = async (name: string, description: string) => {
    await courseStore.createCourseLibraryFolder({ name, description });
    await courseStore.fetchCourseLibraryFolders();
  };

  const handleUpdateFolder = async (name: string, description: string) => {
    if (!editingFolder) {
      return;
    }

    await courseStore.updateCourseLibraryFolder(editingFolder._id, { name, description });
    await courseStore.fetchCourseLibraryFolders();
    setEditingFolder(null);
  };

  const handleDeleteFolder = async (folder: CourseLibraryFolderItem) => {
    try {
      await courseStore.deleteCourseLibraryFolder(folder._id);
      if (selectedFolder === folder._id) {
        setSelectedFolder(null);
      }
      toast({
        title: "Folder deleted",
        description: `"${folder.name}" was removed from your library.`,
        status: "success",
        duration: 3000,
        isClosable: true,
        position: "top-right",
      });
    } catch (error: unknown) {
      toast({
        title: "Unable to delete folder",
        description: error instanceof Error ? error.message : "Failed to delete folder",
        status: "error",
        duration: 4000,
        isClosable: true,
        position: "top-right",
      });
    }
  };

  const handleDeleteCourseRecord = (course: any) => {
    if (!onDeleteCourse) {
      return;
    }

    onDeleteCourse(course, async () => {
      await courseStore.fetchCourseLibraryFolders();
      if (courses.length === 1 && currentPage > 1) {
        setCurrentPage((page) => page - 1);
        return;
      }
      await reloadCurrentCourses();
    });
  };

  const handleConfirmPublish = async () => {
    if (!publishTarget) {
      return;
    }

    try {
      await courseStore.publishCourse(publishTarget._id);
      toast({
        title: "Course published",
        description: `"${publishTarget.title}" is now live.`,
        status: "success",
        duration: 3000,
        isClosable: true,
        position: "top-right",
      });
      setPublishTarget(null);
      if (courses.length === 1 && currentPage > 1) {
        setCurrentPage((page) => page - 1);
        return;
      }
      await reloadCurrentCourses();
    } catch (error: unknown) {
      toast({
        title: "Unable to publish course",
        description: error instanceof Error ? error.message : "Publishing failed",
        status: "error",
        duration: 4000,
        isClosable: true,
        position: "top-right",
      });
    }
  };

  if (!selectedFolder) {
    return (
      <div style={{ marginTop: 8 }}>
        <Flex align="center" justify="space-between" mb={5} gap={3} wrap="wrap">
          <Box>
            <Text as="h2" fontSize="20px" fontWeight="700" color={titleColor} display="flex" alignItems="center" gap={2} m={0}>
              <FiFolder style={{ color: "var(--chakra-colors-brand-500)" }} /> Course Library Folders
            </Text>
            <Text mt={1} fontSize="13px" color={textColor}>
              Organize courses in your own folders without changing course categories.
            </Text>
          </Box>
        </Flex>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 20 }}>
          {(courseStore.isCourseFoldersLoading || courseStore.isLoading) && folderCards.length === 0
            ? Array.from({ length: isMobile ? 4 : 6 }, (_, index) => (
                <Box
                  key={`folder-skeleton-${index}`}
                  borderRadius="16px"
                  bg={cardBg}
                  border="1px solid"
                  borderColor={borderColor}
                  p={6}
                  boxShadow="sm"
                  minH="224px"
                >
                  <Flex justify="space-between" align="center" mb={5}>
                    <SkeletonCircle size="14" />
                    <Skeleton h="26px" w="84px" borderRadius="full" />
                  </Flex>
                  <Skeleton h="24px" w="65%" mb={3} borderRadius="md" />
                  <SkeletonText noOfLines={2} spacing={3} skeletonHeight={3} />
                </Box>
              ))
            : folderCards.map((folder) => {
                const iconMeta = getCategoryIconMeta(folder.name);
                const IconComponent = iconMeta.icon;
                return (

             <MotionBox
  key={folder._id}
  onClick={() => setSelectedFolder(folder.selectionKey)}
  role="button"
  tabIndex={0}
  aria-label={`Open ${folder.name}`}
  onKeyDown={(event: React.KeyboardEvent) => {
    if (event.target !== event.currentTarget) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      setSelectedFolder(folder.selectionKey);
    }
  }}
  display="grid"
  gridTemplateColumns="auto minmax(0, 1fr)"
  gridTemplateRows="auto auto 1fr auto"
  gridTemplateAreas={{
    base: `"icon title" "icon count" "desc desc" "footer footer"`,
    md: `"icon count" "title title" "desc desc" "footer footer"`,
  }}
  columnGap={3}
  h="full"
  cursor="pointer"
  borderRadius={{ base: "14px", md: "18px" }}
  bg={cardBg}
  border="1px solid"
  borderColor={borderColor}
  p={{ base: 3.5, md: 5 }}
  boxShadow="xs"
  animation="border-color 0.2s, box-shadow 0.2s"
  _hover={{ borderColor: iconMeta.color, boxShadow: "lg" }}
  _focusVisible={{ outline: "2px solid", outlineColor: "blue.400", outlineOffset: "2px" }}
  whileHover={{ y: -4 }}
  whileTap={{ scale: 0.98 }}
>
  <Flex
    gridArea="icon"
    alignSelf="center"
    justifySelf="start"
    w={{ base: "42px", md: "52px" }}
    h={{ base: "42px", md: "52px" }}
    borderRadius={{ base: "11px", md: "14px" }}
    bgGradient={iconMeta.gradient}
    justify="center"
    align="center"
  >
    <Icon as={IconComponent} boxSize={{ base: 5, md: 6 }} color={iconMeta.color} />
  </Flex>

  <Box
    gridArea="count"
    justifySelf={{ base: "start", md: "end" }}
    alignSelf={{ base: "start", md: "center" }}
    mt={{ base: 1, md: 0 }}
    px={{ base: 2, md: 3 }}
    py={{ base: 0.5, md: 1 }}
    borderRadius="full"
    bg={iconMeta.badgeBg}
    color={iconMeta.color}
    fontSize={{ base: "11px", md: "12px" }}
    fontWeight="semibold"
    whiteSpace="nowrap"
  >
    {folder.courseCount} {folder.courseCount === 1 ? "Course" : "Courses"}
  </Box>

  <Text
    gridArea="title"
    alignSelf="end"
    mt={{ base: 0, md: 4 }}
    fontWeight="bold"
    fontSize={{ base: "sm", md: "lg" }}
    lineHeight="short"
    color={titleColor}
    noOfLines={1}
  >
    {folder.name}
  </Text>

  <Text
    gridArea="desc"
    mt={{ base: 2.5, md: 1.5 }}
    fontSize={{ base: "xs", md: "sm" }}
    lineHeight="tall"
    color={mutedColor}
    noOfLines={{ base: 1, md: 2 }}
  >
    {folder.description || `Browse courses in ${folder.name}.`}
  </Text>

  {!folder.isVirtual && canManageFolders ? (
    <Flex
      gridArea="footer"
      justify="flex-end"
      gap={1}
      mt={{ base: 2.5, md: 4 }}
      pt={{ base: 2, md: 3 }}
      borderTop="1px solid"
      borderColor={borderColor}
    >
      <Button
        size="xs"
        h={{ base: "32px", md: "30px" }}
        px={3}
        variant="ghost"
        colorScheme="blue"
        leftIcon={<FiEdit3 />}
        onClick={(event) => {
          event.stopPropagation();
          setEditingFolder(folder as CourseLibraryFolderItem);
        }}
      >
        Edit
      </Button>
      <Button
        size="xs"
        h={{ base: "32px", md: "30px" }}
        px={3}
        variant="ghost"
        colorScheme="red"
        leftIcon={<FiTrash2 />}
        onClick={(event) => {
          event.stopPropagation();
          handleDeleteFolder(folder as CourseLibraryFolderItem);
        }}
      >
        Delete
      </Button>
    </Flex>
  ) : null}
</MotionBox>

                );
              })}

          {canManageFolders ? (
            <motion.div
              whileHover={{ y: -4, scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setIsAddModalOpen(true)}
              style={{
                borderRadius: 16,
                border: "2px dashed #93C5FD",
                background: addFolderBg,
                padding: "20px 22px",
                cursor: "pointer",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                minHeight: 190,
                textAlign: "center",
              }}
            >
              <Flex w="52px" h="52px" borderRadius="50%" bg="brand.500" color="#FFFFFF" align="center" justify="center" mb={3} boxShadow="0 8px 18px rgba(37, 99, 235, 0.3)">
                <FiPlus size={26} />
              </Flex>
              <Text fontSize="16px" fontWeight="700" color="#1E40AF">Add Folder</Text>
              <Text fontSize="12px" color="#3B82F6" mt={1}>Create personal folder</Text>
            </motion.div>
          ) : null}
        </div>

        <CreateCategoryModal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onCreate={handleCreateFolder}
          onCreated={(folderName) => {
            const folder = courseStore.courseLibraryFolders.find((item) => item.name.toLowerCase() === folderName.toLowerCase());
            if (folder) {
              setSelectedFolder(folder._id);
            }
          }}
        />
        <CreateCategoryModal
          isOpen={Boolean(editingFolder)}
          onClose={() => setEditingFolder(null)}
          onCreate={handleUpdateFolder}
          initialName={editingFolder?.name || ""}
          initialDescription={editingFolder?.description || ""}
          title="Edit Folder"
          submitLabel="Update Folder"
        />
      </div>
    );
  }

  return (
    <Box mt={1} minW={0}>
      {/* Folder Header Bar */}
      <Box
        bg={cardBg}
        borderWidth="1px"
        borderColor={borderColor}
        borderRadius={{ base: "xl", md: "2xl" }}
        px={{ base: 2.5, md: 4 }}
        py={{ base: 2, md: 3 }}
        mb={{ base: 3, md: 4 }}
        boxShadow="xs"
      >
        <Flex align="center" justify="space-between" gap={2}>
          <HStack spacing={{ base: 2, md: 3 }} align="center" minW={0} flex={1}>
            <Tooltip label="Back to all folders" hasArrow>
              <IconButton
                display={{ base: "inline-flex", sm: "none" }}
                aria-label="Back to all folders"
                icon={<FiArrowLeft size={16} />}
                variant="outline"
                borderColor={borderColor}
                color={textColor}
                size="sm"
                w="32px"
                h="32px"
                borderRadius="lg"
                onClick={() => setSelectedFolder(null)}
                flexShrink={0}
              />
            </Tooltip>
            <Button
              display={{ base: "none", sm: "inline-flex" }}
              leftIcon={<FiArrowLeft size={14} />}
              variant="outline"
              borderColor={borderColor}
              size="sm"
              h="34px"
              borderRadius="xl"
              fontWeight="500"
              fontSize="xs"
              onClick={() => setSelectedFolder(null)}
              flexShrink={0}
            >
              All folders
            </Button>

            <Box minW={0} flex={1}>
              <HStack spacing={2} align="center">
                <Text
                  as="h2"
                  fontSize={{ base: "sm", md: "md" }}
                  fontWeight="600"
                  color={titleColor}
                  noOfLines={1}
                >
                  {selectedFolderName}
                </Text>
                <Badge
                  colorScheme="brand"
                  variant="subtle"
                  borderRadius="full"
                  px={2}
                  py={0.5}
                  fontSize="11px"
                  fontWeight="500"
                  textTransform="none"
                  flexShrink={0}
                >
                  {selectedFolderCourseTotal}{" "}
                  {selectedFolderCourseTotal === 1 ? "course" : "courses"}
                </Badge>
              </HStack>
            </Box>
          </HStack>

          {canCreateCourses &&
          selectedFolder !== ALL_COURSES_KEY &&
          selectedFolder !== UNASSIGNED_KEY ? (
            <HStack spacing={1.5} flexShrink={0}>
              {canManageFolders && selectedFolderRecord ? (
                <>
                  <Tooltip label="Edit folder" hasArrow>
                    <IconButton
                      display={{ base: "inline-flex", sm: "none" }}
                      aria-label="Edit folder"
                      icon={<FiEdit3 size={15} />}
                      variant="outline"
                      colorScheme="brand"
                      size="sm"
                      w="34px"
                      h="34px"
                      borderRadius="lg"
                      onClick={() => setEditingFolder(selectedFolderRecord)}
                    />
                  </Tooltip>
                  <Button
                    display={{ base: "none", sm: "inline-flex" }}
                    leftIcon={<FiEdit3 size={14} />}
                    variant="outline"
                    colorScheme="brand"
                    size="sm"
                    h="36px"
                    px={3.5}
                    borderRadius="xl"
                    fontSize="xs"
                    fontWeight="500"
                    onClick={() => setEditingFolder(selectedFolderRecord)}
                  >
                    Edit folder
                  </Button>
                </>
              ) : null}

              <Tooltip label="Create course" hasArrow>
                <IconButton
                  display={{ base: "inline-flex", sm: "none" }}
                  aria-label="Create course"
                  icon={<FiPlus size={16} />}
                  colorScheme="brand"
                  size="sm"
                  w="34px"
                  h="34px"
                  borderRadius="lg"
                  onClick={() => onCreateCourse(selectedFolder)}
                />
              </Tooltip>
              <Button
                display={{ base: "none", sm: "inline-flex" }}
                leftIcon={<FiPlus size={15} />}
                colorScheme="brand"
                size="sm"
                h="36px"
                px={4}
                borderRadius="xl"
                fontSize="xs"
                fontWeight="500"
                onClick={() => onCreateCourse(selectedFolder)}
              >
                Create course
              </Button>
            </HStack>
          ) : null}
        </Flex>
      </Box>

      {/* Search & Filters */}
      <Flex
        bg={cardBg}
        p={{ base: 3, md: 3.5 }}
        borderRadius={{ base: "xl", md: "2xl" }}
        borderWidth="1px"
        borderColor={borderColor}
        mb={{ base: 3, md: 4 }}
        gap={2.5}
        direction={{ base: "column", md: "row" }}
        align={{ base: "stretch", md: "center" }}
      >
        <InputGroup size="sm" flex={1}>
          <InputLeftElement pointerEvents="none">
            <Icon as={FiSearch} color={mutedColor} boxSize={3.5} />
          </InputLeftElement>
          <Input
            type="text"
            placeholder={`Search courses in ${selectedFolderName}...`}
            value={folderSearch}
            onChange={(event) => setFolderSearch(event.target.value)}
            bg={fieldBg}
            borderColor={borderColor}
            borderRadius="xl"
            fontSize="xs"
            focusBorderColor="brand.500"
          />
        </InputGroup>

        <SimpleGrid columns={2} gap={2} w={{ base: "full", md: "280px" }} flexShrink={0}>
          <Select
            size="sm"
            borderRadius="xl"
            bg={fieldBg}
            borderColor={borderColor}
            fontSize="xs"
            focusBorderColor="brand.500"
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value as "all" | "draft" | "published")
            }
          >
            <option value="all">All statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </Select>
          <Select
            size="sm"
            borderRadius="xl"
            bg={fieldBg}
            borderColor={borderColor}
            fontSize="xs"
            focusBorderColor="brand.500"
            value={pricingFilter}
            onChange={(event) =>
              setPricingFilter(event.target.value as "all" | "free" | "paid")
            }
          >
            <option value="all">All pricing</option>
            <option value="free">Free</option>
            <option value="paid">Paid</option>
          </Select>
        </SimpleGrid>
      </Flex>

      {courseStore.isLoading ? (
        <Stack spacing={2.5}>
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} h="72px" borderRadius="xl" />
          ))}
        </Stack>
      ) : courses.length === 0 ? (
        <Box
          bg={cardBg}
          borderRadius="2xl"
          borderWidth="1px"
          borderColor={borderColor}
          p={{ base: 8, md: 12 }}
          textAlign="center"
        >
          <FiBookOpen
            size={30}
            style={{ color: "var(--chakra-colors-brand-500)", margin: "0 auto 12px" }}
          />
          <Text fontSize="md" fontWeight="600" color={titleColor} mb={1}>
            No courses here
          </Text>
          <Text fontSize="xs" color={mutedColor}>
            {selectedFolder === ALL_COURSES_KEY || selectedFolder === UNASSIGNED_KEY
              ? "Create courses from inside a personal folder to keep them organized here."
              : "Create a course from this folder to add it here automatically."}
          </Text>
        </Box>
      ) : (
        <>
          {/* Mobile Course Cards */}
          <Stack display={{ base: "flex", md: "none" }} spacing={2.5}>
            {courses.map((course) => {
              const totalModules = Number(course.curriculum?.totalModules || 0);
              const totalSections = Number(course.curriculum?.totalSections || 0);
              const amount = Number(course.commerce?.amountInRupees || 0);
              const visibilityType = course.visibility?.type || "private";
              const canPublish = course.status === "draft" && totalModules > 0;

              return (
                <Box
                  key={course._id}
                  bg={cardBg}
                  borderWidth="1px"
                  borderColor={borderColor}
                  borderRadius="xl"
                  p={3.5}
                  boxShadow="xs"
                >
                  <Flex align="flex-start" gap={3} mb={2.5}>
                    <Flex
                      w="44px"
                      h="44px"
                      borderRadius="xl"
                      overflow="hidden"
                      align="center"
                      justify="center"
                      bg={fieldBg}
                      borderWidth="1px"
                      borderColor={borderColor}
                      flexShrink={0}
                    >
                      {course.thumbnailUrl ? (
                        <img
                          src={course.thumbnailUrl}
                          alt={course.title}
                          style={{ width: "100%", height: "100%", objectFit: "cover" }}
                        />
                      ) : (
                        <FiBookOpen size={18} color="var(--chakra-colors-brand-500)" />
                      )}
                    </Flex>

                    <Box minW={0} flex={1}>
                      <Flex justify="space-between" align="flex-start" gap={2}>
                        <Text
                          fontSize="sm"
                          fontWeight="600"
                          color={titleColor}
                          noOfLines={1}
                        >
                          {course.title}
                        </Text>
                        <Badge
                          colorScheme={course.status === "published" ? "green" : "orange"}
                          variant="subtle"
                          borderRadius="full"
                          px={2}
                          py={0.5}
                          fontSize="10px"
                          fontWeight="500"
                          textTransform="capitalize"
                          flexShrink={0}
                        >
                          {course.status}
                        </Badge>
                      </Flex>
                      <Text fontSize="xs" color={mutedColor} noOfLines={1} mt={0.5}>
                        {course.courseCode || "COURSE"} ·{" "}
                        {course.taxonomy?.level || "Beginner"}
                      </Text>
                    </Box>
                  </Flex>

                  <HStack spacing={2} flexWrap="wrap" mb={3}>
                    <Badge
                      colorScheme={visibilityType === "public" ? "green" : "brand"}
                      variant="subtle"
                      borderRadius="md"
                      px={2}
                      py={0.5}
                      fontSize="10px"
                      fontWeight="500"
                    >
                      {visibilityType === "public" ? "Public" : "Private"}
                    </Badge>
                    <Text fontSize="xs" color={mutedColor}>
                      {totalModules} {totalModules === 1 ? "module" : "modules"} ·{" "}
                      {totalSections} {totalSections === 1 ? "lesson" : "lessons"}
                    </Text>
                    <Text fontSize="xs" fontWeight="500" color={titleColor} ml="auto">
                      {amount > 0 ? `Rs ${amount}` : "Free"}
                    </Text>
                  </HStack>

                  <Flex
                    gap={1.5}
                    flexWrap="wrap"
                    pt={2.5}
                    borderTopWidth="1px"
                    borderColor={borderColor}
                  >
                    <Button
                      size="xs"
                      variant="outline"
                      borderRadius="lg"
                      fontWeight="500"
                      leftIcon={<FiEye size={12} />}
                      onClick={() => onOpenDetails(course)}
                    >
                      View
                    </Button>
                    {canEditCourses && onOpenModulesDrawer ? (
                      <Button
                        size="xs"
                        colorScheme="brand"
                        borderRadius="lg"
                        fontWeight="500"
                        leftIcon={<FiPackage size={12} />}
                        onClick={() => onOpenModulesDrawer(course)}
                      >
                        Modules
                      </Button>
                    ) : null}
                    {canEditCourses ? (
                      <Button
                        size="xs"
                        variant="outline"
                        colorScheme="brand"
                        borderRadius="lg"
                        fontWeight="500"
                        leftIcon={<FiEdit3 size={12} />}
                        onClick={() => onOpenEdit(course)}
                      >
                        Edit
                      </Button>
                    ) : null}
                    {canEditCourses && course.status === "draft" ? (
                      <Button
                        size="xs"
                        colorScheme="green"
                        variant={canPublish ? "solid" : "outline"}
                        borderRadius="lg"
                        fontWeight="500"
                        leftIcon={<FiCheckCircle size={12} />}
                        isDisabled={!canPublish || courseStore.publishingCourseId === course._id}
                        isLoading={courseStore.publishingCourseId === course._id}
                        onClick={() => setPublishTarget(course)}
                      >
                        Publish
                      </Button>
                    ) : null}
                    {canViewUsers && onViewCourseUsers ? (
                      <Button
                        size="xs"
                        variant="outline"
                        colorScheme="purple"
                        borderRadius="lg"
                        fontWeight="500"
                        leftIcon={<FiUsers size={12} />}
                        onClick={() => onViewCourseUsers(course)}
                      >
                        Users
                      </Button>
                    ) : null}
                    {canDeleteCourses && onDeleteCourse ? (
                      <IconButton
                        aria-label="Delete course"
                        icon={<FiTrash2 size={12} />}
                        size="xs"
                        variant="ghost"
                        colorScheme="red"
                        borderRadius="lg"
                        ml="auto"
                        onClick={() => handleDeleteCourseRecord(course)}
                      />
                    ) : null}
                  </Flex>
                </Box>
              );
            })}
          </Stack>

          {/* Desktop Table */}
          <Box
            display={{ base: "none", md: "block" }}
            bg={cardBg}
            borderRadius="2xl"
            borderWidth="1px"
            borderColor={borderColor}
            overflow="hidden"
          >
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", minWidth: 1080, borderCollapse: "separate", borderSpacing: 0 }}>
                <thead>
                  <tr style={{ background: tableHeaderBg }}>
                    {["Course", "Code", "Visibility", "Modules", "Lessons", "Status", "Price", "Actions"].map((label) => (
                      <th
                        key={label}
                        style={{
                          textAlign: label === "Actions" ? "center" : "left",
                          padding: "12px 16px",
                          fontSize: 12,
                          fontWeight: 600,
                          color: mutedColor,
                          borderBottom: `1px solid ${borderColor}`,
                        }}
                      >
                        {label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {courses.map((course) => {
                    const totalModules = Number(course.curriculum?.totalModules || 0);
                    const totalSections = Number(course.curriculum?.totalSections || 0);
                    const amount = Number(course.commerce?.amountInRupees || 0);
                    const visibilityType = course.visibility?.type || "private";
                    const canPublish = course.status === "draft" && totalModules > 0;

                    return (
                      <tr
                        key={course._id}
                        onMouseEnter={(event) => {
                          event.currentTarget.style.background = tableRowHoverBg;
                        }}
                        onMouseLeave={(event) => {
                          event.currentTarget.style.background = "transparent";
                        }}
                      >
                        <td style={{ padding: "14px 16px", borderBottom: `1px solid ${borderColor}` }}>
                          <Flex align="center" gap={3}>
                            <Flex
                              width="44px"
                              height="44px"
                              borderRadius="12px"
                              overflow="hidden"
                              align="center"
                              justify="center"
                              bg={fieldBg}
                              borderWidth="1px"
                              borderColor={borderColor}
                              flexShrink={0}
                            >
                              {course.thumbnailUrl ? (
                                <img src={course.thumbnailUrl} alt={course.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                              ) : (
                                <FiBookOpen size={18} color="var(--chakra-colors-brand-500)" />
                              )}
                            </Flex>
                            <Box minW={0}>
                              <Text fontSize="14px" fontWeight="500" color={titleColor} noOfLines={1}>
                                {course.title}
                              </Text>
                              <Text fontSize="12px" color={mutedColor} noOfLines={1}>
                                {course.taxonomy?.level || "Beginner"}
                                {(course.taxonomy?.categories || []).length
                                  ? ` · ${(course.taxonomy?.categories || []).slice(0, 2).join(", ")}`
                                  : ""}
                              </Text>
                            </Box>
                          </Flex>
                        </td>
                        <td style={{ padding: "14px 16px", borderBottom: `1px solid ${borderColor}` }}>
                          <Text fontSize="13px" fontWeight="500" color={titleColor}>
                            {course.courseCode || "COURSE"}
                          </Text>
                        </td>
                        <td style={{ padding: "14px 16px", borderBottom: `1px solid ${borderColor}` }}>
                          <Badge
                            colorScheme={visibilityType === "public" ? "green" : "brand"}
                            variant="subtle"
                            borderRadius="full"
                            px={2.5}
                            py={0.5}
                            fontSize="11px"
                            fontWeight="500"
                            textTransform="capitalize"
                          >
                            {visibilityType}
                          </Badge>
                        </td>
                        <td style={{ padding: "14px 16px", borderBottom: `1px solid ${borderColor}` }}>
                          <Text fontSize="13px" fontWeight="500" color={titleColor}>{totalModules}</Text>
                        </td>
                        <td style={{ padding: "14px 16px", borderBottom: `1px solid ${borderColor}` }}>
                          <Text fontSize="13px" fontWeight="500" color={titleColor}>{totalSections}</Text>
                        </td>
                        <td style={{ padding: "14px 16px", borderBottom: `1px solid ${borderColor}` }}>
                          <Badge
                            colorScheme={course.status === "published" ? "green" : "orange"}
                            variant="subtle"
                            borderRadius="full"
                            px={2.5}
                            py={0.5}
                            fontSize="11px"
                            fontWeight="500"
                            textTransform="capitalize"
                          >
                            {course.status}
                          </Badge>
                        </td>
                        <td style={{ padding: "14px 16px", borderBottom: `1px solid ${borderColor}` }}>
                          <Text fontSize="13px" fontWeight="500" color={titleColor}>
                            {amount > 0 ? `Rs ${amount}` : "Free"}
                          </Text>
                        </td>
                        <td style={{ padding: "12px 16px", borderBottom: `1px solid ${borderColor}` }}>
                          <Flex justify="center" gap={2} wrap="wrap">
                            <Button size="xs" variant="outline" leftIcon={<FiEye />} onClick={() => onOpenDetails(course)}>
                              View
                            </Button>
                            {canEditCourses && onOpenModulesDrawer ? (
                              <Button size="xs" colorScheme="brand" leftIcon={<FiPackage />} onClick={() => onOpenModulesDrawer(course)}>
                                Add modules
                              </Button>
                            ) : null}
                            {canEditCourses ? (
                              <Button size="xs" variant="outline" colorScheme="brand" leftIcon={<FiEdit3 />} onClick={() => onOpenEdit(course)}>
                                Edit
                              </Button>
                            ) : null}
                            {canEditCourses && course.status === "draft" ? (
                              <Button
                                size="xs"
                                colorScheme="green"
                                variant={canPublish ? "solid" : "outline"}
                                leftIcon={<FiCheckCircle />}
                                isDisabled={!canPublish || courseStore.publishingCourseId === course._id}
                                isLoading={courseStore.publishingCourseId === course._id}
                                title={canPublish ? "Publish course" : "Add at least one module before publishing"}
                                onClick={() => setPublishTarget(course)}
                              >
                                Publish
                              </Button>
                            ) : null}
                            {canDeleteCourses && onDeleteCourse ? (
                              <Button size="xs" variant="outline" colorScheme="red" leftIcon={<FiTrash2 />} onClick={() => handleDeleteCourseRecord(course)}>
                                Delete
                              </Button>
                            ) : null}
                            {canViewUsers && onViewCourseUsers ? (
                              <Button size="xs" variant="outline" colorScheme="purple" leftIcon={<FiUsers />} onClick={() => onViewCourseUsers(course)}>
                                Users
                              </Button>
                            ) : null}
                          </Flex>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Box>
        </>
      )}

      {selectedFolderCourseTotal > 0 ? (
        <Flex mt={5} align="center" justify="space-between" gap={3} wrap="wrap">
          <Text fontSize="13px" color={textColor}>
            Showing <strong>{selectedFolderCourseTotal === 0 ? 0 : (courseStore.coursePagination.page - 1) * PAGE_SIZE + 1}</strong> to{" "}
            <strong>{Math.min(courseStore.coursePagination.page * PAGE_SIZE, selectedFolderCourseTotal)}</strong> of{" "}
            <strong>{selectedFolderCourseTotal}</strong> courses
          </Text>
          <Flex align="center" gap={2}>
            <Button
              size="sm"
              variant="outline"
              leftIcon={<FiChevronLeft />}
              isDisabled={courseStore.coursePagination.page <= 1}
              onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
            >
              Prev
            </Button>
            <Text fontSize="13px" fontWeight="700" color={titleColor}>
              Page {courseStore.coursePagination.page} of {courseStore.coursePagination.totalPages}
            </Text>
            <Button
              size="sm"
              variant="outline"
              rightIcon={<FiChevronRight />}
              isDisabled={courseStore.coursePagination.page >= courseStore.coursePagination.totalPages}
              onClick={() => setCurrentPage((page) => Math.min(courseStore.coursePagination.totalPages, page + 1))}
            >
              Next
            </Button>
          </Flex>
        </Flex>
      ) : null}

      <CreateCategoryModal
        isOpen={Boolean(editingFolder)}
        onClose={() => setEditingFolder(null)}
        onCreate={handleUpdateFolder}
        initialName={editingFolder?.name || ""}
        initialDescription={editingFolder?.description || ""}
        title="Edit Folder"
        submitLabel="Update Folder"
      />

    <AlertDialog
  isOpen={Boolean(publishTarget)}
  leastDestructiveRef={cancelPublishRef}
  onClose={() => setPublishTarget(null)}
  isCentered
>
  <AlertDialogOverlay
    backdropFilter="blur(2px)"
  />

  <AlertDialogContent
    mx={4}
    maxW="420px"
    borderRadius="24px"
    overflow="hidden"
    boxShadow="0 24px 70px rgba(0, 0, 0, 0.2)"
    border="1px solid"
    borderColor="gray.100"
  >
    {/* Playful header */}
    <Box
      position="relative"
      bg="green.50"
      px={6}
      pt={5}
      pb={4}
      overflow="hidden"
    >
      {/* Decorative bubbles */}
      <Box
        position="absolute"
        w="90px"
        h="90px"
        borderRadius="full"
        bg="green.100"
        top="-45px"
        right="-20px"
        opacity={0.7}
      />

      <Box
        position="absolute"
        w="42px"
        h="42px"
        borderRadius="full"
        border="8px solid"
        borderColor="green.100"
        bottom="-20px"
        right="80px"
      />

      <Flex
        position="relative"
        align="center"
        gap={4}
      >
        {/* Icon */}
        <Flex
          w="54px"
          h="54px"
          flexShrink={0}
          align="center"
          justify="center"
          borderRadius="18px"
          bg="green.500"
          color="white"
          boxShadow="0 8px 20px rgba(72, 187, 120, 0.28)"
          transform="rotate(-4deg)"
        >
          <Icon
            viewBox="0 0 24 24"
            boxSize={6}
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 16V4" />
            <path d="m7 9 5-5 5 5" />
            <path d="M5 15v3a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-3" />
          </Icon>
        </Flex>

        <Box>
          <Text
            fontSize="xs"
            fontWeight="700"
            color="green.600"
            textTransform="uppercase"
            letterSpacing="0.08em"
            mb={1}
          >
            Almost there
          </Text>

          <AlertDialogHeader
            p={0}
            fontSize="xl"
            fontWeight="800"
            lineHeight="1.2"
            letterSpacing="-0.025em"
            color="gray.800"
          >
            Ready to publish?
          </AlertDialogHeader>
        </Box>
      </Flex>
    </Box>

    {/* Content */}
    <AlertDialogBody px={6} pt={5} pb={4}>
      {/* Course card */}
      <Flex
        align="center"
        gap={3}
        p={3}
        borderRadius="14px"
        bg="gray.50"
        border="1px solid"
        borderColor="gray.100"
      >
        <Flex
          w="36px"
          h="36px"
          flexShrink={0}
          borderRadius="10px"
          align="center"
          justify="center"
          bg="white"
          border="1px solid"
          borderColor="gray.200"
        >
          <Icon
            viewBox="0 0 24 24"
            boxSize={4}
            color="green.500"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
            <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" />
          </Icon>
        </Flex>

        <Box minW={0}>
          <Text
            fontSize="xs"
            color="gray.500"
            fontWeight="600"
            mb={0.5}
          >
            Course
          </Text>

          <Text
            fontSize="sm"
            fontWeight="700"
            color="gray.800"
            noOfLines={1}
          >
            {publishTarget?.title || "This course"}
          </Text>
        </Box>

        <Box
          ml="auto"
          px={2.5}
          py={1}
          bg="green.100"
          color="green.700"
          borderRadius="full"
          fontSize="10px"
          fontWeight="700"
          flexShrink={0}
        >
          READY
        </Box>
      </Flex>

      <Text
        mt={4}
        fontSize="sm"
        color="gray.600"
        lineHeight="1.6"
      >
        Once published, this course will become available according to
        its visibility settings.
      </Text>
    </AlertDialogBody>

    {/* Footer */}
    <AlertDialogFooter
      px={6}
      pt={2}
      pb={6}
      gap={3}
    >
      <Button
        ref={cancelPublishRef}
        onClick={() => setPublishTarget(null)}
        variant="ghost"
        flex={1}
        h="44px"
        borderRadius="12px"
        fontWeight="600"
        color="gray.600"
        _hover={{
          bg: "gray.100",
        }}
      >
        Cancel
      </Button>

      <Button
        colorScheme="green"
        onClick={handleConfirmPublish}
        isLoading={
          courseStore.publishingCourseId === publishTarget?._id
        }
        flex={1.4}
        h="44px"
        borderRadius="12px"
        fontWeight="700"
        boxShadow="0 6px 14px rgba(72, 187, 120, 0.22)"
        _hover={{
          transform: "translateY(-1px)",
          boxShadow: "0 8px 18px rgba(72, 187, 120, 0.28)",
        }}
        _active={{
          transform: "translateY(0)",
        }}
        transition="all 0.18s ease"
      >
        Publish course
      </Button>
    </AlertDialogFooter>
  </AlertDialogContent>
</AlertDialog>

    </Box>
  );
});

export default FolderExplorer;
