"use client";

import CommonDrawer from "@/app/component/common/Drawer/CommonDrawer";
import StatCard from "@/app/component/common/StatCard/StatCard";
import CustomInput from "@/app/component/config/component/customInput/CustomInput";
import CustomTable from "@/app/component/config/component/CustomTable/CustomTable";
import { batchStore } from "@/app/store/batchStore/batchStore";
import {
  Badge,
  Box,
  Button,
  Flex,
  Heading,
  HStack,
  IconButton,
  SimpleGrid,
  Stack,
  Text,
  useColorModeValue,
  useDisclosure,
} from "@chakra-ui/react";
import { Filter, RotateCcw } from "lucide-react";
import { observer } from "mobx-react-lite";
import { useEffect, useMemo, useState } from "react";
import {
  FiArrowLeft,
  FiAward,
  FiCheckCircle,
  FiGrid,
  FiUsers,
} from "react-icons/fi";

const formatTime = (minutes?: number | null) => {
  if (!minutes) return "-";
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hrs}h ${mins}m`;
};

const statusOptions = [
  { value: "active", label: "Active" },
  { value: "completed", label: "Completed" },
  { value: "upcoming", label: "Upcoming" },
  { value: "expired", label: "Expired" },
  { value: "expiring_soon", label: "Expiring soon" },
];

const emptyFilters = {
  startDate: "",
  endDate: "",
  completionPercentage: "",
  status: "",
  courseMin: "",
  courseMax: "",
};

const getStatusColor = (status?: string) => {
  const s = String(status || "active").toLowerCase();
  if (s === "active") return "green";
  if (s === "completed") return "brand";
  if (s === "upcoming") return "purple";
  if (s === "expired") return "red";
  if (s === "expiring_soon") return "orange";
  return "gray";
};

const Page = observer(() => {
  useEffect(() => {
    batchStore.fetchBatches();
  }, []);

  const batches = batchStore.batches;
  const { isOpen, onOpen, onClose } = useDisclosure();

  const [filters, setFilters] = useState(emptyFilters);

  const cardBg = useColorModeValue("white", "gray.800");
  const borderColor = useColorModeValue("gray.200", "gray.700");
  const headingColor = useColorModeValue("gray.800", "gray.100");
  const subTextColor = useColorModeValue("gray.500", "gray.400");
  const backBg = useColorModeValue("gray.50", "whiteAlpha.100");
  const backHoverBg = useColorModeValue("gray.100", "whiteAlpha.200");
  const backColor = useColorModeValue("gray.600", "gray.300");

  const activeFilterCount = Object.values(filters).filter(Boolean).length;

  const handleFilterChange = (key: keyof typeof emptyFilters, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const resetFilters = () => {
    setFilters(emptyFilters);
  };

  const tableData = useMemo(() => {
    if (!batches.length) return [];

    return batches
      .filter((batch) => {
        if (filters.startDate && batch.startDate) {
          if (new Date(batch.startDate) < new Date(filters.startDate)) return false;
        }

        if (filters.endDate && batch.endDate) {
          if (new Date(batch.endDate) > new Date(filters.endDate)) return false;
        }

        if (filters.status && batch.status !== filters.status) return false;

        const courseCount = batch.courseCount || 0;
        if (filters.courseMin && courseCount < Number(filters.courseMin)) return false;
        if (filters.courseMax && courseCount > Number(filters.courseMax)) return false;

        return true;
      })
      .map((batch) => {
        const totalCourses = batch.courseCount || 0;
        const completedCourses = batch.completedCount || 0;
        const completionPercentage = totalCourses
          ? Math.round((completedCourses / totalCourses) * 100)
          : 0;

        if (
          filters.completionPercentage &&
          completionPercentage < Number(filters.completionPercentage)
        ) {
          return null;
        }

        const completionDate =
          completionPercentage === 100 && batch.endDate
            ? new Date(batch.endDate).toLocaleDateString()
            : "-";

        const start = batch.startDate ? new Date(batch.startDate).getTime() : 0;
        const end = batch.endDate ? new Date(batch.endDate).getTime() : 0;

        const timeToComplete =
          completionPercentage === 100 && start && end
            ? Math.floor((end - start) / (1000 * 60))
            : null;

        return {
          name: batch.name,
          status: batch.status || "active",
          completionNumeric: completionPercentage,
          completionPercentage: `${completionPercentage}%`,
          completionDate,
          timeToComplete: formatTime(timeToComplete),
          attempts: 1,
          courses: `${completedCourses}/${totalCourses}`,
          users: batch.userCount || 0,
        };
      })
      .filter(Boolean) as any[];
  }, [batches, filters]);

  const summaryStats = useMemo(() => {
    const total = tableData.length;
    const active = tableData.filter((row) => row.status === "active").length;
    const totalUsers = tableData.reduce((sum, row) => sum + (row.users || 0), 0);
    const avgCompletion =
      total > 0
        ? Math.round(
            tableData.reduce((sum, row) => sum + (row.completionNumeric || 0), 0) /
              total
          )
        : 0;
    return { total, active, totalUsers, avgCompletion };
  }, [tableData]);

  const columns = [
    { headerName: "Batch name", key: "name" },
    {
      headerName: "Status",
      key: "status",
      type: "component",
      metaData: {
        component: (row: any) => (
          <Badge
            colorScheme={getStatusColor(row.status)}
            variant="subtle"
            borderRadius="full"
            px={2.5}
            py={0.5}
            fontSize="xs"
            fontWeight="500"
            textTransform="capitalize"
          >
            {String(row.status || "active").replace(/_/g, " ")}
          </Badge>
        ),
      },
    },
    { headerName: "Completion", key: "completionPercentage" },
    { headerName: "Completion date", key: "completionDate" },
    { headerName: "Time taken", key: "timeToComplete" },
    { headerName: "Attempts", key: "attempts" },
    { headerName: "Courses", key: "courses" },
    { headerName: "Users", key: "users" },
  ];

  const filterFields = (
    <SimpleGrid columns={{ base: 1, sm: 2, md: 3, xl: 6 }} gap={3}>
      <CustomInput
        type="date"
        name="startDate"
        label="Start date"
        value={filters.startDate}
        onChange={(e: any) => handleFilterChange("startDate", e.target.value)}
      />
      <CustomInput
        type="date"
        name="endDate"
        label="End date"
        value={filters.endDate}
        onChange={(e: any) => handleFilterChange("endDate", e.target.value)}
      />
      <CustomInput
        type="select"
        name="status"
        label="Status"
        placeholder="All statuses"
        options={statusOptions}
        value={
          filters.status
            ? statusOptions.find((o) => o.value === filters.status) || null
            : null
        }
        onChange={(selected: any) =>
          handleFilterChange("status", selected?.value || "")
        }
        isClear
      />
      <CustomInput
        type="number"
        name="courseMin"
        label="Min courses"
        placeholder="0"
        value={filters.courseMin}
        onChange={(e: any) => handleFilterChange("courseMin", e.target.value)}
      />
      <CustomInput
        type="number"
        name="courseMax"
        label="Max courses"
        placeholder="Any"
        value={filters.courseMax}
        onChange={(e: any) => handleFilterChange("courseMax", e.target.value)}
      />
      <CustomInput
        type="number"
        name="completionPercentage"
        label="Min completion %"
        placeholder="0"
        value={filters.completionPercentage}
        onChange={(e: any) =>
          handleFilterChange("completionPercentage", e.target.value)
        }
      />
    </SimpleGrid>
  );

  return (
    <Box bg="transparent" minH="100vh" minW={0}>
      <Stack spacing={{ base: 3, md: 4 }}>
        {/* Header */}
        <Box
          bg={cardBg}
          borderWidth="1px"
          borderColor={borderColor}
          borderRadius={{ base: "xl", md: "2xl" }}
          px={{ base: 2.5, md: 4 }}
          py={{ base: 2, md: 3 }}
          boxShadow="xs"
        >
          <Flex justify="space-between" align="center" gap={{ base: 2, sm: 4 }}>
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
                  Batch reports
                </Heading>
                <Text
                  display={{ base: "none", sm: "block" }}
                  fontSize="13px"
                  fontWeight="400"
                  color={subTextColor}
                  mt={0.5}
                  noOfLines={1}
                >
                  View and filter batch completion and learner metrics
                </Text>
              </Box>
            </HStack>

            {/* Mobile filter icon button */}
            <Box
              position="relative"
              display={{ base: "inline-flex", md: "none" }}
              flexShrink={0}
            >
              <IconButton
                aria-label={
                  activeFilterCount > 0
                    ? `Filters (${activeFilterCount} active)`
                    : "Filters"
                }
                icon={<Filter size={15} />}
                size="sm"
                h="34px"
                w="34px"
                variant="outline"
                borderRadius="lg"
                borderColor={activeFilterCount > 0 ? "brand.400" : borderColor}
                color={activeFilterCount > 0 ? "brand.600" : headingColor}
                onClick={onOpen}
              />
              {activeFilterCount > 0 && (
                <Badge
                  position="absolute"
                  top="-4px"
                  right="-4px"
                  colorScheme="brand"
                  variant="solid"
                  borderRadius="full"
                  fontSize="9px"
                  minW="16px"
                  h="16px"
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                  px={1}
                  pointerEvents="none"
                >
                  {activeFilterCount}
                </Badge>
              )}
            </Box>

            {/* Desktop Reset button */}
            {activeFilterCount > 0 && (
              <Button
                display={{ base: "none", md: "inline-flex" }}
                size="sm"
                h="34px"
                px={3.5}
                variant="outline"
                borderRadius="xl"
                borderColor={borderColor}
                color={subTextColor}
                fontSize="xs"
                fontWeight="500"
                leftIcon={<RotateCcw size={14} />}
                onClick={resetFilters}
                flexShrink={0}
              >
                Reset filters ({activeFilterCount})
              </Button>
            )}
          </Flex>
        </Box>

        {/* Summary Stat Cards */}
        <SimpleGrid columns={{ base: 2, md: 4 }} spacing={{ base: 2, md: 4 }}>
          <StatCard
            label="Matching batches"
            value={summaryStats.total}
            icon={FiGrid}
            colorScheme="brand"
          />
          <StatCard
            label="Active batches"
            value={summaryStats.active}
            icon={FiCheckCircle}
            colorScheme="green"
          />
          <StatCard
            label="Total users"
            value={summaryStats.totalUsers}
            icon={FiUsers}
            colorScheme="purple"
          />
          <StatCard
            label="Avg completion"
            value={`${summaryStats.avgCompletion}%`}
            icon={FiAward}
            colorScheme="orange"
          />
        </SimpleGrid>

        {/* Desktop Filters Card */}
        <Box
          display={{ base: "none", md: "block" }}
          p={4}
          bg={cardBg}
          borderWidth="1px"
          borderColor={borderColor}
          borderRadius="2xl"
          boxShadow="xs"
        >
          {filterFields}
        </Box>

        {/* Report Table */}
        <CustomTable
          title="Batch report"
          columns={columns}
          data={tableData}
          loading={batchStore.isLoading}
          serial={{ show: true }}
        />
      </Stack>

      {/* Mobile Filters Drawer */}
      <CommonDrawer
        isOpen={isOpen}
        onClose={onClose}
        title="Filters"
        subtitle="Refine batch report metrics"
        size="md"
        mobileMaxHeight="90dvh"
        bodyProps={{ px: 4, py: 4 }}
        footer={
          <HStack w="100%" spacing={3} justify="space-between">
            <Button
              flex={1}
              variant="outline"
              size="md"
              borderRadius="xl"
              onClick={resetFilters}
              isDisabled={!activeFilterCount}
              leftIcon={<RotateCcw size={15} />}
            >
              Reset
            </Button>
            <Button
              flex={1}
              colorScheme="brand"
              size="md"
              borderRadius="xl"
              onClick={onClose}
            >
              Apply
            </Button>
          </HStack>
        }
      >
        {filterFields}
      </CommonDrawer>
    </Box>
  );
});

export default Page;
