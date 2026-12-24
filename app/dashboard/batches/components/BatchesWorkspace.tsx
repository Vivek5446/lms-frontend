"use client";

import StatCard from "@/app/component/common/StatCard/StatCard";
import CustomInput from "@/app/component/config/component/customInput/CustomInput";
import { PERMISSION_KEYS, hasPermission } from "@/app/config/utils/permissions";
import { isLearnerRole } from "@/app/config/utils/roleAccess";
import { batchStore } from "@/app/store/batchStore/batchStore";
import stores from "@/app/store/stores";
import {
  Badge,
  Box,
  Button,
  Center,
  Flex,
  Heading,
  HStack,
  Icon,
  IconButton,
  Menu,
  MenuButton,
  MenuItem,
  MenuList,
  SimpleGrid,
  Skeleton,
  Stack,
  Table,
  Tbody,
  Td,
  Text,
  Th,
  Thead,
  Tooltip,
  Tr,
  useColorModeValue,
  useDisclosure,
  useToast,
} from "@chakra-ui/react";
import { observer } from "mobx-react-lite";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  FiArrowLeft,
  FiAward,
  FiBookOpen,
  FiCalendar,
  FiCheckCircle,
  FiClock,
  FiEdit2,
  FiGrid,
  FiList,
  FiMoreVertical,
  FiPlus,
  FiTrash2,
  FiUserPlus,
  FiUsers,
} from "react-icons/fi";
import BatchCard from "./BatchCard";
import BatchCreationModal from "./BatchCreationModal";
import BatchDetailsDrawer from "./BatchDetailsDrawer";

type BatchesWorkspaceProps = {
  courseBasePath?: string;
};

type StatusFilter = "all" | "active" | "completed" | "upcoming";

const BatchesWorkspace = observer(
  ({
    courseBasePath = "/dashboard/course/my-courses",
  }: BatchesWorkspaceProps) => {
    const { auth, companyStore } = stores;
    const role = String(auth.userType || auth.user?.role || "").toLowerCase();
    const currentUserId = String(auth.user?._id || "");
    const router = useRouter();
    const toast = useToast();
    const isLearner = isLearnerRole(role);
    const isSuperadmin = role === "superadmin";
    const canCreate = hasPermission(auth.user, PERMISSION_KEYS.MANAGE_BATCHES);
    const canManage = hasPermission(auth.user, PERMISSION_KEYS.MANAGE_BATCHES);
    const creationDisclosure = useDisclosure();
    const detailsDisclosure = useDisclosure();
    const editDisclosure = useDisclosure();
    const [editStep, setEditStep] = useState(0);
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
    const [viewMode, setViewMode] = useState<"card" | "table">("card");

    const companyId = isSuperadmin
      ? companyStore.getActiveCompanyId()
      : auth.company;
    const companies = companyStore.companies.data || [];
    const activeCompany =
      companies.find((company: any) => company._id === companyId) ||
      auth.user?.companyDetails ||
      null;

    // Consistent calm tokens (all top-level)
    const cardBg = useColorModeValue("white", "gray.800");
    const softBg = useColorModeValue("gray.50", "whiteAlpha.50");
    const borderColor = useColorModeValue("gray.200", "gray.700");
    const headingColor = useColorModeValue("gray.800", "gray.100");
    const textColor = useColorModeValue("gray.500", "gray.400");
    const backBg = useColorModeValue("gray.50", "whiteAlpha.100");
    const backHoverBg = useColorModeValue("gray.100", "whiteAlpha.200");
    const backColor = useColorModeValue("gray.600", "gray.300");
    const pillActiveBg = useColorModeValue("brand.50", "whiteAlpha.150");
    const pillActiveBorder = useColorModeValue("brand.300", "brand.400");
    const pillActiveColor = useColorModeValue("brand.600", "brand.200");
    const tableHeadBg = useColorModeValue("gray.50", "gray.700");
    const tableRowHoverBg = useColorModeValue("gray.50", "whiteAlpha.50");
    const iconMutedColor = useColorModeValue("gray.400", "gray.500");

    useEffect(() => {
      if (isSuperadmin) {
        companyStore.getManagedCompanies().catch(() => undefined);
      }
    }, [companyStore, isSuperadmin]);

    useEffect(() => {
      if (isLearner) {
        batchStore.fetchMyBatches().catch(() => undefined);
        return;
      }

      if (!companyId && isSuperadmin) {
        return;
      }

      batchStore
        .fetchBatches({ companyId: companyId || undefined })
        .catch(() => undefined);
    }, [companyId, isSuperadmin, isLearner]);

    useEffect(() => {
      if (typeof window === "undefined") return;
      const forceCardViewOnMobile = () => {
        if (window.innerWidth < 768) {
          setViewMode("card");
        }
      };
      forceCardViewOnMobile();
      window.addEventListener("resize", forceCardViewOnMobile);
      return () => window.removeEventListener("resize", forceCardViewOnMobile);
    }, []);

    const items = isLearner ? batchStore.myBatches : batchStore.batches;
    const isLoading = isLearner
      ? batchStore.isMyBatchesLoading
      : batchStore.isLoading;

    const stats = useMemo(() => {
      const totalBatches = items.length;
      const activeBatches = items.filter(
        (b) => (b.status || "active").toLowerCase() === "active"
      ).length;
      const completedBatches = items.filter(
        (b) => (b.status || "").toLowerCase() === "completed"
      ).length;
      const upcomingBatches = items.filter(
        (b) => (b.status || "").toLowerCase() === "upcoming"
      ).length;
      const totalUsers = items.reduce((sum, b) => sum + (b.userCount || 0), 0);
      const totalCourses = items.reduce((sum, b) => sum + (b.courseCount || 0), 0);

      return {
        totalBatches,
        activeBatches,
        completedBatches,
        upcomingBatches,
        totalUsers,
        totalCourses,
        completionRate:
          totalBatches > 0
            ? Math.round((completedBatches / totalBatches) * 100)
            : 0,
      };
    }, [items]);

    const filteredItems = useMemo(() => {
      const query = searchQuery.trim().toLowerCase();

      return items
        .filter((batch) => {
          const batchStatus = String(batch.status || "active").toLowerCase();
          if (statusFilter !== "all" && batchStatus !== statusFilter) {
            return false;
          }

          if (!query) return true;

          const searchableText = [
            batch.name,
            batch.company?.company_name,
            batch.createdBy?.name,
            batch.createdBy?.email,
            batch.createdBy?.username,
            batch.status,
          ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase();

          return searchableText.includes(query);
        })
        .sort((a, b) => a.name.localeCompare(b.name));
    }, [items, searchQuery, statusFilter]);

    const refreshBatches = async () => {
      if (isLearner) {
        await batchStore.fetchMyBatches();
        return;
      }

      await batchStore.fetchBatches({ companyId: companyId || undefined });
    };

    const handleBatchClick = async (batchId: string) => {
      detailsDisclosure.onOpen();
      await batchStore.fetchBatchDetails(batchId).catch(() => undefined);
    };

    const handleEditOpen = (initialStep = 0) => {
      setEditStep(initialStep);
      detailsDisclosure.onClose();
      editDisclosure.onOpen();
    };

    const canDeleteActiveBatch = Boolean(
      canManage &&
        batchStore.activeBatch?._id &&
        currentUserId &&
        String(batchStore.activeBatch.createdBy?._id || "") === currentUserId
    );

    const handleDeleteBatch = async () => {
      if (!batchStore.activeBatch?._id) {
        return;
      }

      const confirmed = window.confirm(
        `Delete "${batchStore.activeBatch.name}"? Learners will lose access to this batch and its batch-based course access.`
      );
      if (!confirmed) {
        return;
      }

      try {
        await batchStore.deleteBatch(batchStore.activeBatch._id);
        toast({
          title: "Batch deleted",
          description:
            "The batch and its batch-based learner access have been removed.",
          status: "success",
          duration: 4000,
          position: "top-right",
        });
        detailsDisclosure.onClose();
        batchStore.clearActiveBatch();
        await refreshBatches();
      } catch (error: any) {
        toast({
          title: "Unable to delete batch",
          description: error?.message || error?.error || "Please try again.",
          status: "error",
          duration: 4500,
          position: "top-right",
        });
      }
    };

    const getStatusIcon = (status: string) => {
      switch (status) {
        case "active":
          return FiCheckCircle;
        case "completed":
          return FiAward;
        default:
          return FiClock;
      }
    };

    const getStatusColor = (status: string) => {
      switch (status) {
        case "active":
          return "green";
        case "completed":
          return "brand";
        case "upcoming":
          return "purple";
        default:
          return "gray";
      }
    };

    const filterOptions: { key: StatusFilter; label: string; count: number }[] = [
      { key: "all", label: "All", count: stats.totalBatches },
      { key: "active", label: "Active", count: stats.activeBatches },
      { key: "upcoming", label: "Upcoming", count: stats.upcomingBatches },
      { key: "completed", label: "Completed", count: stats.completedBatches },
    ];

    return (
      <Box bg="transparent" minW={0} w="100%">
        <Stack spacing={{ base: 3, md: 4 }}>
          {/* Header (matches UsersHeader & Quizzes) */}
          <Box
            bg={cardBg}
            borderWidth="1px"
            borderColor={borderColor}
            borderRadius={{ base: "xl", md: "2xl" }}
            px={{ base: 2.5, md: 4 }}
            py={{ base: 2, md: 3 }}
            boxShadow="xs"
          >
            <Flex
              direction="row"
              justify="space-between"
              align="center"
              gap={{ base: 2, sm: 4 }}
            >
              <HStack spacing={{ base: 2.5, md: 3 }} align="center" minW={0}>
                <IconButton
                  aria-label="Go back"
                  icon={<FiArrowLeft size={16} />}
                  onClick={() => window.history.back()}
                  size="sm"
                  w={{ base: "32px", md: "36px" }}
                  h={{ base: "32px", md: "36px" }}
                  borderRadius="lg"
                  bg={backBg}
                  color={backColor}
                  borderWidth="1px"
                  borderColor={borderColor}
                  _hover={{ bg: backHoverBg }}
                  flexShrink={0}
                />
                <Box minW={0}>
                  <Heading
                    as="h1"
                    fontSize={{ base: "md", md: "xl" }}
                    fontWeight="600"
                    color={headingColor}
                    letterSpacing="-0.01em"
                    lineHeight="1.2"
                    noOfLines={1}
                  >
                    Batches
                  </Heading>
                  <Text
                    display={{ base: "none", sm: "block" }}
                    fontSize="13px"
                    fontWeight="400"
                    color={textColor}
                    mt={0.5}
                    noOfLines={1}
                  >
                    {isLearner
                      ? "Track assigned cohorts and schedules"
                      : `Manage learning cohorts for ${
                          activeCompany?.company_name || "your organization"
                        }`}
                  </Text>
                </Box>
              </HStack>

              {canCreate && !isLearner && (
                <Box flexShrink={0}>
                  <Tooltip label="Create batch" hasArrow>
                    <IconButton
                      display={{ base: "inline-flex", sm: "none" }}
                      aria-label="Create batch"
                      icon={<Icon as={FiPlus} boxSize={4} />}
                      onClick={creationDisclosure.onOpen}
                      isDisabled={!companyId && isSuperadmin}
                      size="sm"
                      w="34px"
                      h="34px"
                      borderRadius="lg"
                      colorScheme="brand"
                      boxShadow="xs"
                    />
                  </Tooltip>
                  <Button
                    display={{ base: "none", sm: "inline-flex" }}
                    leftIcon={<Icon as={FiPlus} boxSize={4} />}
                    onClick={creationDisclosure.onOpen}
                    isDisabled={!companyId && isSuperadmin}
                    size="sm"
                    h="38px"
                    px={4}
                    borderRadius="xl"
                    colorScheme="brand"
                    fontWeight="500"
                    fontSize="sm"
                    boxShadow="xs"
                  >
                    Create batch
                  </Button>
                </Box>
              )}
            </Flex>
          </Box>

          {/* Summary Stat Cards */}
          {!isLoading && items.length > 0 && (
            <SimpleGrid columns={{ base: 2, md: 4 }} spacing={{ base: 2, md: 4 }}>
              <StatCard
                label="Total batches"
                value={stats.totalBatches}
                helper={`${stats.activeBatches} active`}
                icon={FiGrid}
                colorScheme="brand"
              />
              <StatCard
                label="Learners"
                value={stats.totalUsers}
                helper="Enrolled across batches"
                icon={FiUsers}
                colorScheme="green"
              />
              <StatCard
                label="Courses"
                value={stats.totalCourses}
                helper="Assigned in batches"
                icon={FiBookOpen}
                colorScheme="purple"
              />
              <StatCard
                label="Completion"
                value={`${stats.completionRate}%`}
                helper={`${stats.completedBatches} completed`}
                icon={FiAward}
                colorScheme="orange"
              />
            </SimpleGrid>
          )}

          {/* Search, Status Filter & View Mode Toolbar */}
          {!isLoading && items.length > 0 && (
            <Flex
              direction={{ base: "column", md: "row" }}
              justify="space-between"
              align={{ base: "stretch", md: "center" }}
              gap={{ base: 2.5, md: 3 }}
            >
              <Box w={{ base: "full", md: "280px" }}>
                <CustomInput
                  type="text"
                  name="batchSearch"
                  value={searchQuery}
                  onChange={(e: any) => setSearchQuery(e.target.value)}
                  placeholder="Search batches..."
                />
              </Box>

              <Flex justify="space-between" align="center" gap={2} flexWrap="wrap">
                <HStack spacing={1.5} overflowX="auto" flexShrink={0}>
                  {filterOptions.map((option) => {
                    const selected = statusFilter === option.key;
                    return (
                      <Button
                        key={option.key}
                        size="xs"
                        h="30px"
                        px={3}
                        borderRadius="full"
                        variant="outline"
                        borderColor={selected ? pillActiveBorder : borderColor}
                        bg={selected ? pillActiveBg : cardBg}
                        color={selected ? pillActiveColor : textColor}
                        fontWeight="500"
                        onClick={() => setStatusFilter(option.key)}
                        _hover={{ bg: selected ? pillActiveBg : backBg }}
                      >
                        {option.label}
                        <Text
                          as="span"
                          ml={1.5}
                          fontSize="11px"
                          opacity={0.75}
                          sx={{ fontVariantNumeric: "tabular-nums" }}
                        >
                          {option.count}
                        </Text>
                      </Button>
                    );
                  })}
                </HStack>

                <HStack
                  display={{ base: "none", md: "flex" }}
                  spacing={1}
                  bg={cardBg}
                  p={1}
                  borderWidth="1px"
                  borderColor={borderColor}
                  borderRadius="xl"
                >
                  <Tooltip label="Card view" hasArrow>
                    <IconButton
                      aria-label="Card view"
                      icon={<Icon as={FiGrid} boxSize={3.5} />}
                      size="xs"
                      borderRadius="lg"
                      variant={viewMode === "card" ? "solid" : "ghost"}
                      colorScheme={viewMode === "card" ? "brand" : "gray"}
                      onClick={() => setViewMode("card")}
                    />
                  </Tooltip>
                  <Tooltip label="Table view" hasArrow>
                    <IconButton
                      aria-label="Table view"
                      icon={<Icon as={FiList} boxSize={3.5} />}
                      size="xs"
                      borderRadius="lg"
                      variant={viewMode === "table" ? "solid" : "ghost"}
                      colorScheme={viewMode === "table" ? "brand" : "gray"}
                      onClick={() => setViewMode("table")}
                    />
                  </Tooltip>
                </HStack>
              </Flex>
            </Flex>
          )}

          {/* Content */}
          {isLoading ? (
            <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={{ base: 3, md: 4 }}>
              {Array.from({ length: 4 }).map((_, index) => (
                <Box
                  key={index}
                  bg={cardBg}
                  borderWidth="1px"
                  borderColor={borderColor}
                  borderRadius="2xl"
                  p={{ base: 3.5, md: 5 }}
                >
                  <Skeleton h="18px" w="55%" mb={2} />
                  <Skeleton h="12px" w="40%" mb={4} />
                  <SimpleGrid columns={3} gap={2}>
                    <Skeleton h="48px" borderRadius="xl" />
                    <Skeleton h="48px" borderRadius="xl" />
                    <Skeleton h="48px" borderRadius="xl" />
                  </SimpleGrid>
                </Box>
              ))}
            </SimpleGrid>
          ) : items.length === 0 ? (
            <Center
              flexDirection="column"
              py={{ base: 14, md: 20 }}
              px={4}
              bg={cardBg}
              borderWidth="1px"
              borderColor={borderColor}
              borderRadius="2xl"
              textAlign="center"
            >
              <Flex
                w="56px"
                h="56px"
                bg={softBg}
                color={textColor}
                borderRadius="2xl"
                align="center"
                justify="center"
                mb={4}
              >
                <Icon as={FiGrid} boxSize={6} />
              </Flex>
              <Heading fontSize="md" fontWeight="600" color={headingColor} mb={1}>
                No batches yet
              </Heading>
              <Text fontSize="sm" color={textColor} mb={5} maxW="sm">
                {isLearner
                  ? "You haven't been added to any batches yet."
                  : "Create your first batch to organize learners and courses."}
              </Text>
              {!isLearner && canCreate && (
                <Button
                  size="sm"
                  h="38px"
                  px={4}
                  borderRadius="xl"
                  leftIcon={<FiPlus size={15} />}
                  colorScheme="brand"
                  fontWeight="500"
                  onClick={creationDisclosure.onOpen}
                  isDisabled={!companyId && isSuperadmin}
                >
                  Create batch
                </Button>
              )}
            </Center>
          ) : filteredItems.length === 0 ? (
            <Center
              flexDirection="column"
              py={12}
              px={4}
              bg={cardBg}
              borderWidth="1px"
              borderColor={borderColor}
              borderRadius="2xl"
              textAlign="center"
            >
              <Text fontSize="sm" fontWeight="500" color={headingColor} mb={1}>
                No matching batches
              </Text>
              <Text fontSize="xs" color={textColor} mb={3}>
                Try clearing your search or switching the status filter.
              </Text>
              <Button
                size="xs"
                variant="ghost"
                colorScheme="brand"
                fontWeight="500"
                onClick={() => {
                  setSearchQuery("");
                  setStatusFilter("all");
                }}
              >
                Clear filters
              </Button>
            </Center>
          ) : viewMode === "card" ? (
            <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={{ base: 3, md: 4 }} w="100%">
              {filteredItems.map((batch) => (
                <BatchCard
                  key={batch._id}
                  batch={batch}
                  onClick={() => handleBatchClick(batch._id)}
                  isLearner={isLearner}
                />
              ))}
            </SimpleGrid>
          ) : (
            <Box
              display={{ base: "none", md: "block" }}
              bg={cardBg}
              borderRadius="2xl"
              borderWidth="1px"
              borderColor={borderColor}
              overflowX="auto"
              boxShadow="xs"
              w="100%"
            >
              <Table variant="simple" size="sm" w="100%">
                <Thead bg={tableHeadBg}>
                  <Tr>
                    <Th textTransform="none" fontWeight="500">Batch name</Th>
                    <Th textTransform="none" fontWeight="500">Status</Th>
                    <Th textTransform="none" fontWeight="500">Start date</Th>
                    <Th textTransform="none" fontWeight="500">End date</Th>
                    <Th textTransform="none" fontWeight="500">Courses</Th>
                    <Th textTransform="none" fontWeight="500">Users</Th>
                    <Th textTransform="none" fontWeight="500">Created by</Th>
                    {!isLearner && <Th textTransform="none" fontWeight="500">Actions</Th>}
                  </Tr>
                </Thead>

                <Tbody>
                  {filteredItems.map((batch) => {
                    const StatusIcon = getStatusIcon(batch.status);

                    return (
                      <Tr
                        key={batch._id}
                        cursor="pointer"
                        _hover={{ bg: tableRowHoverBg }}
                        onClick={() => handleBatchClick(batch._id)}
                      >
                        <Td fontWeight="500" color={headingColor}>
                          <HStack spacing={2}>
                            <Icon as={FiGrid} color="brand.500" boxSize={4} />
                            <Text>{batch.name}</Text>
                          </HStack>
                        </Td>

                        <Td>
                          <Badge
                            colorScheme={getStatusColor(batch.status)}
                            variant="subtle"
                            borderRadius="full"
                            px={2.5}
                            py={0.5}
                            fontSize="xs"
                            fontWeight="500"
                            textTransform="capitalize"
                          >
                            <HStack spacing={1}>
                              <Icon as={StatusIcon} boxSize={3} />
                              <Text>{batch.status || "active"}</Text>
                            </HStack>
                          </Badge>
                        </Td>

                        <Td fontSize="xs" color={textColor}>
                          <HStack spacing={1}>
                            <Icon as={FiCalendar} boxSize={3} color={iconMutedColor} />
                            <Text>
                              {batch.startDate
                                ? new Date(batch.startDate).toLocaleDateString()
                                : "Not set"}
                            </Text>
                          </HStack>
                        </Td>

                        <Td fontSize="xs" color={textColor}>
                          {batch.endDate
                            ? new Date(batch.endDate).toLocaleDateString()
                            : "Not set"}
                        </Td>

                        <Td fontSize="xs">
                          <HStack spacing={1}>
                            <Icon as={FiBookOpen} boxSize={3} color="brand.500" />
                            <Text>{batch.courseCount || 0}</Text>
                          </HStack>
                        </Td>

                        <Td fontSize="xs">
                          <HStack spacing={1}>
                            <Icon as={FiUsers} boxSize={3} color="green.500" />
                            <Text>{batch.userCount || 0}</Text>
                          </HStack>
                        </Td>

                        <Td fontSize="xs" color={textColor}>
                          {batch.createdBy?.name ||
                            batch.createdBy?.email ||
                            "System"}
                        </Td>

                        {!isLearner && (
                          <Td onClick={(event) => event.stopPropagation()}>
                            <Menu>
                              <MenuButton
                                as={IconButton}
                                icon={<Icon as={FiMoreVertical} />}
                                variant="ghost"
                                size="xs"
                                aria-label="Options"
                              />
                              <MenuList>
                                <MenuItem
                                  fontSize="sm"
                                  icon={<Icon as={FiEdit2} />}
                                  onClick={() => handleEditOpen(0)}
                                >
                                  Edit batch
                                </MenuItem>
                                <MenuItem
                                  fontSize="sm"
                                  icon={<Icon as={FiUserPlus} />}
                                  onClick={() => handleEditOpen(2)}
                                >
                                  Manage users
                                </MenuItem>
                                <MenuItem
                                  fontSize="sm"
                                  icon={<Icon as={FiTrash2} />}
                                  color="red.500"
                                  onClick={handleDeleteBatch}
                                >
                                  Delete batch
                                </MenuItem>
                              </MenuList>
                            </Menu>
                          </Td>
                        )}
                      </Tr>
                    );
                  })}
                </Tbody>
              </Table>
            </Box>
          )}
        </Stack>

        <BatchDetailsDrawer
          isOpen={detailsDisclosure.isOpen}
          onClose={() => {
            detailsDisclosure.onClose();
            batchStore.clearActiveBatch();
          }}
          batch={batchStore.activeBatch}
          isLoading={batchStore.isDetailsLoading}
          canManage={canManage && !isLearner}
          canDelete={canDeleteActiveBatch}
          isLearner={isLearner}
          isDeleteLoading={batchStore.isSubmitting}
          onEditBatch={() => handleEditOpen(0)}
          onDeleteBatch={handleDeleteBatch}
          onManageUsers={() => handleEditOpen(2)}
          onOpenCourse={
            isLearner
              ? (courseId) => router.push(`${courseBasePath}?courseId=${courseId}`)
              : undefined
          }
        />

        <BatchCreationModal
          isOpen={creationDisclosure.isOpen}
          onClose={creationDisclosure.onClose}
          companyId={companyId || undefined}
          onCreated={refreshBatches}
        />

        <BatchCreationModal
          isOpen={editDisclosure.isOpen}
          onClose={editDisclosure.onClose}
          companyId={companyId || undefined}
          onCreated={async () => {
            await refreshBatches();
            if (batchStore.activeBatch?._id) {
              await batchStore.fetchBatchDetails(batchStore.activeBatch._id);
            }
          }}
          mode="edit"
          initialBatch={batchStore.activeBatch}
          initialStep={editStep}
        />
      </Box>
    );
  }
);

export default BatchesWorkspace;
