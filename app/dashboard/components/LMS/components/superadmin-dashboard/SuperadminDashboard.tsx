"use client";

import {
  Alert,
  AlertDescription,
  AlertIcon,
  AlertTitle,
  Badge,
  Box,
  Button,
  Flex,
  Grid,
  Heading,
  HStack,
  Icon,
  IconButton,
  Progress,
  SimpleGrid,
  Skeleton,
  Stack,
  Text,
  useColorModeValue,
} from "@chakra-ui/react";
import {
  Activity,
  AlertCircle,
  Award,
  BookOpen,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  GraduationCap,
  RefreshCw,
  Users
} from "lucide-react";
import { useState } from "react";
import StatCard from "../../../../../component/common/StatCard/StatCard";
import {
  DashboardPageHeader,
  DashboardPageShell,
  DashboardPanel,
  dashboardGhostButtonProps,
} from "../../../common/lmsDashboardUI";
import { dashboardPalette } from "../../../../../layouts/dashboardLayout/dashboardPalette";
import { AnalyticsCharts } from "./AnalyticsCharts";
import { DashboardFilters } from "./DashboardFilters";
import { DashboardInsights } from "./DashboardInsights";
import {
  DashboardFiltersValue,
  SuperadminDashboardSummary,
} from "./types";

type SuperadminDashboardProps = {
  summary: SuperadminDashboardSummary;
  isLoading: boolean;
  error: string | null;
  onRefresh: (filters?: Record<string, string>) => Promise<unknown>;
};

const emptyFilters: DashboardFiltersValue = {
  from: "",
  to: "",
  companyId: "",
  role: "",
  courseId: "",
  batchStatus: "",
  activityStatus: "",
};

const statDefinitions = [
  { key: "totalCompanies", label: "Companies", detailKey: "activeCompanies", detail: "active", icon: Building2, color: "purple", href: "/dashboard/admins" },
  { key: "learners", label: "Learners", detailKey: "recentlyActiveLearners", detail: "active in 30 days", icon: Users, color: "blue", href: "/dashboard/users" },
  { key: "totalCourses", label: "Courses", detailKey: "publishedCourses", detail: "published", icon: BookOpen, color: "teal", href: "/dashboard/course" },
  { key: "totalEnrollments", label: "Enrollments", detailKey: "inProgressEnrollments", detail: "in progress", icon: GraduationCap, color: "purple", href: "/dashboard/learner-progress" },
  { key: "completionRate", label: "Completion", suffix: "%", detailKey: "completedEnrollments", detail: "completed", icon: CheckCircle2, color: "green", href: "/dashboard/learner-progress" },
  { key: "quizPassRate", label: "Quiz pass rate", suffix: "%", detailKey: "quizAttempts", detail: "attempts", icon: ClipboardCheck, color: "pink", href: "/dashboard/quiz" },
  { key: "certificatesIssued", label: "Certificates", detailKey: "certificatesIssued", detail: "issued", icon: Award, color: "teal", href: "/dashboard/learner-progress" },
  { key: "activeBatches", label: "Active batches", detailKey: "totalBatches", detail: "total", icon: GraduationCap, color: "orange", href: "/dashboard/batches" },
] as const;

function asNumber(value: number | null | undefined) {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

export function SuperadminDashboard({
  summary,
  isLoading,
  error,
  onRefresh,
}: SuperadminDashboardProps) {
  const panelBg = useColorModeValue("white", dashboardPalette.shell);
  const borderColor = useColorModeValue("gray.200", dashboardPalette.border);
  const headingColor = useColorModeValue("#0F172A", "#F8FAFC");
  const subTextColor = useColorModeValue("#64748B", "#94A3B8");
  const rowTextColor = useColorModeValue("gray.700", "gray.200");
  const softBg = useColorModeValue("gray.50", dashboardPalette.surfaceAlt);
  const softBorder = useColorModeValue("gray.100", dashboardPalette.border);
  const tealBg = useColorModeValue("teal.50", "teal.900");
  const tealColor = useColorModeValue("teal.600", "teal.300");
  const orangeBg = useColorModeValue("orange.50", "rgba(221, 107, 32, 0.1)");
  const orangeBorder = useColorModeValue("orange.100", "rgba(221, 107, 32, 0.2)");
  const orangeText = useColorModeValue("orange.600", "orange.300");
  const orangeValue = useColorModeValue("orange.500", "orange.400");
  const orangeIconBg = useColorModeValue("orange.50", "orange.900");
  const orangeIconColor = useColorModeValue("orange.500", "orange.300");
  const refreshColor = useColorModeValue("gray.700", "gray.200");
  const refreshBorder = useColorModeValue("gray.200", "gray.600");
  const refreshHoverBg = useColorModeValue("gray.50", "whiteAlpha.100");

  const [showAllStats, setShowAllStats] = useState(false);
  const [filters, setFilters] = useState<DashboardFiltersValue>(() => ({
    ...emptyFilters,
    ...summary.appliedFilters,
  }));

  const stats = summary.stats || {};
  const charts = summary.charts || {};
  const highlights = summary.highlights || {};
  const availability = summary.availability || {};
  const options = summary.filterOptions || {};

  const applyFilters = () => {
    const params = Object.fromEntries(
      Object.entries(filters).filter(([, value]) => Boolean(value))
    );
    void onRefresh(params);
  };

  const resetFilters = () => {
    setFilters(emptyFilters);
    void onRefresh({});
  };

  if (error && !summary.stats) {
    return (
      <DashboardPageShell>
        <DashboardPanel>
          <Alert status="error" borderRadius="16px">
            <AlertIcon />
            <Box>
              <AlertTitle>Unable to load Superadmin analytics</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
              <Button
                mt={3}
                size="sm"
                leftIcon={<RefreshCw size={15} />}
                onClick={() => void onRefresh({})}
              >
                Try again
              </Button>
            </Box>
          </Alert>
        </DashboardPanel>
      </DashboardPageShell>
    );
  }

  return (
    <DashboardPageShell>
      <DashboardPageHeader
        icon={Building2}
        title="Platform Overview"
        description="Monitor organizations, learners, courses, and engagement across the platform."
        actions={
          <HStack spacing={2}>
            <DashboardFilters
              value={filters}
              companies={options.companies || []}
              roles={options.roles || []}
              courses={options.courses || []}
              isLoading={isLoading}
              onChange={setFilters}
              onApply={applyFilters}
              onReset={resetFilters}
            />

            <Button
              size="sm"
              h="38px"
              leftIcon={<RefreshCw size={14} />}
              isLoading={isLoading}
              onClick={applyFilters}
              {...dashboardGhostButtonProps}
            >
              Refresh
            </Button>
          </HStack>
        }
        mobileActions={
          <HStack spacing={1.5}>
            <DashboardFilters
              value={filters}
              companies={options.companies || []}
              roles={options.roles || []}
              courses={options.courses || []}
              isLoading={isLoading}
              onChange={setFilters}
              onApply={applyFilters}
              onReset={resetFilters}
            />

            <IconButton
              aria-label="Refresh dashboard"
              icon={<RefreshCw size={15} />}
              size="sm"
              h="34px"
              w="34px"
              isLoading={isLoading}
              onClick={applyFilters}
              {...dashboardGhostButtonProps}
            />
          </HStack>
        }
      />

      <Stack spacing={{ base: 4, md: 6 }}>
        {error ? (
          <Alert status="warning" borderRadius="16px">
            <AlertIcon />
            <AlertDescription>
              The last refresh failed. Showing the most recently loaded dashboard data.
            </AlertDescription>
          </Alert>
        ) : null}

        <Box>
          <SimpleGrid columns={{ base: 2, lg: 4 }} spacing={{ base: 3, md: 4 }}>
            {statDefinitions.map((definition, index) => {
              const value = asNumber(stats[definition.key]);
              const detailValue = asNumber(stats[definition.detailKey]);
              const hiddenOnMobile = index >= 4 && !showAllStats;
              return (
                <Skeleton
                  isLoaded={!isLoading}
                  key={definition.key}
                  borderRadius="16px"
                  display={hiddenOnMobile ? { base: "none", md: "block" } : "block"}
                >
                  <StatCard
                    label={definition.label}
                    value={value === null ? "N/A" : `${value.toLocaleString()}${"suffix" in definition ? definition.suffix : ""}`}
                    helper={`${detailValue === null ? "N/A" : detailValue.toLocaleString()} ${definition.detail}`}
                    icon={definition.icon}
                    colorScheme={definition.color}
                    href={definition.href}
                    variant={index >= 4 ? "compact" : "panel"}
                    animationDelay={index * 0.05}
                  />
                </Skeleton>
              );
            })}
          </SimpleGrid>

          <Flex justify="center" mt={2.5} display={{ base: "flex", md: "none" }}>
            <Button
              size="xs"
              variant="ghost"
              color={subTextColor}
              fontWeight="600"
              rightIcon={showAllStats ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              onClick={() => setShowAllStats((prev) => !prev)}
            >
              {showAllStats
                ? "Show fewer metrics"
                : `Show all ${statDefinitions.length} metrics`}
            </Button>
          </Flex>
        </Box>

        <Grid templateColumns={{ base: "1fr", lg: "1.25fr 0.75fr" }} gap={{ base: 4, md: 6 }}>
          <DashboardPanel>
            <Flex justify="space-between" align="center" mb={{ base: 3, md: 5 }}>
              <HStack spacing={{ base: 2.5, md: 3 }}>
                <Flex p={{ base: 2, md: 2.5 }} bg={tealBg} color={tealColor} borderRadius="12px" flexShrink={0}>
                  <Icon as={Activity} boxSize={{ base: 4, md: 5 }} />
                </Flex>
                <Box minW={0}>
                  <Heading fontSize={{ base: "15px", md: "17px" }} fontWeight="800" color={headingColor} letterSpacing="-0.015em">
                    Learner progress
                  </Heading>
                  <Text fontSize="xs" fontWeight="500" color={subTextColor} mt={0.5} noOfLines={1}>
                    Measured from enrollment and course progress records
                  </Text>
                </Box>
              </HStack>
            </Flex>
            <Grid templateColumns={{ base: "repeat(2, 1fr)", md: "repeat(3, 1fr)" }} gap={{ base: 3, md: 4 }}>
              <Box p={{ base: 3, md: 4 }} bg={softBg} borderRadius="16px" borderWidth="1px" borderColor={softBorder}>
                <Text fontSize="xs" fontWeight="600" color={subTextColor}>Average progress</Text>
                <Text fontSize={{ base: "xl", md: "2xl" }} fontWeight="800" color={headingColor} mt={1} sx={{ fontVariantNumeric: "tabular-nums" }}>
                  {asNumber(stats.averageProgress) === null ? "N/A" : `${stats.averageProgress}%`}
                </Text>
                <Progress
                  value={asNumber(stats.averageProgress) || 0}
                  colorScheme="teal"
                  size="xs"
                  borderRadius="full"
                  mt={{ base: 2, md: 3 }}
                />
              </Box>
              <Box p={{ base: 3, md: 4 }} bg={softBg} borderRadius="16px" borderWidth="1px" borderColor={softBorder}>
                <Text fontSize="xs" fontWeight="600" color={subTextColor}>Completion</Text>
                <Text fontSize={{ base: "xl", md: "2xl" }} fontWeight="800" color={headingColor} mt={1} sx={{ fontVariantNumeric: "tabular-nums" }}>
                  {asNumber(stats.completionRate) === null ? "N/A" : `${stats.completionRate}%`}
                </Text>
                <Text fontSize={{ base: "11px", md: "xs" }} fontWeight="500" color={subTextColor} mt={{ base: 1, md: 2 }}>
                  {asNumber(stats.completedEnrollments) || 0} of {asNumber(stats.totalEnrollments) || 0} completed
                </Text>
              </Box>
              <Box gridColumn={{ base: "span 2", md: "auto" }} p={{ base: 3, md: 4 }} bg={orangeBg} borderRadius="16px" borderWidth="1px" borderColor={orangeBorder}>
                <Text fontSize="xs" fontWeight="600" color={orangeText}>Low engagement</Text>
                <Text fontSize={{ base: "xl", md: "2xl" }} fontWeight="800" color={orangeValue} mt={1} sx={{ fontVariantNumeric: "tabular-nums" }}>
                  {asNumber(stats.lowEngagementUsers) || 0}
                </Text>
                <Text fontSize={{ base: "11px", md: "xs" }} fontWeight="500" color={orangeText} mt={{ base: 1, md: 2 }} lineHeight="1.4">
                  Enrolled learners without progress activity in 30 days
                </Text>
              </Box>
            </Grid>
          </DashboardPanel>

          <DashboardPanel>
            <Flex justify="space-between" align="center" mb={{ base: 3, md: 5 }}>
              <HStack spacing={{ base: 2.5, md: 3 }}>
                <Flex p={{ base: 2, md: 2.5 }} bg={orangeIconBg} color={orangeIconColor} borderRadius="12px" flexShrink={0}>
                  <Icon as={AlertCircle} boxSize={{ base: 4, md: 5 }} />
                </Flex>
                <Box minW={0}>
                  <Heading fontSize={{ base: "15px", md: "17px" }} fontWeight="800" color={headingColor} letterSpacing="-0.015em">
                    Operational attention
                  </Heading>
                  <Text fontSize="xs" fontWeight="500" color={subTextColor} mt={0.5} noOfLines={1}>
                    Items that may need Superadmin follow-up
                  </Text>
                </Box>
              </HStack>
            </Flex>
            <Stack spacing={{ base: 2.5, md: 3 }}>
              <Flex justify="space-between" align="center" p={{ base: 3, md: 3.5 }} px={{ base: 3.5, md: 4 }} bg={softBg} borderRadius="16px" borderWidth="1px" borderColor={softBorder}>
                <Text fontSize={{ base: "xs", md: "sm" }} fontWeight="600" color={rowTextColor}>Pending assessment reviews</Text>
                <Badge variant="subtle" colorScheme={stats.pendingReviews ? "orange" : "gray"} borderRadius="full" px={2.5} py={0.5} fontWeight="700">
                  {asNumber(stats.pendingReviews) ?? "N/A"}
                </Badge>
              </Flex>
              <Flex justify="space-between" align="center" p={{ base: 3, md: 3.5 }} px={{ base: 3.5, md: 4 }} bg={softBg} borderRadius="16px" borderWidth="1px" borderColor={softBorder}>
                <Text fontSize={{ base: "xs", md: "sm" }} fontWeight="600" color={rowTextColor}>Expiring within 30 days</Text>
                <Badge variant="subtle" colorScheme={stats.expiringItems ? "yellow" : "gray"} borderRadius="full" px={2.5} py={0.5} fontWeight="700">
                  {asNumber(stats.expiringItems) || 0}
                </Badge>
              </Flex>
              <Flex justify="space-between" align="center" p={{ base: 3, md: 3.5 }} px={{ base: 3.5, md: 4 }} bg={softBg} borderRadius="16px" borderWidth="1px" borderColor={softBorder}>
                <Text fontSize={{ base: "xs", md: "sm" }} fontWeight="600" color={rowTextColor}>Inactive companies</Text>
                <Badge variant="subtle" colorScheme={stats.inactiveCompanies ? "purple" : "gray"} borderRadius="full" px={2.5} py={0.5} fontWeight="700">
                  {asNumber(stats.inactiveCompanies) || 0}
                </Badge>
              </Flex>
            </Stack>
          </DashboardPanel>
        </Grid>

        <AnalyticsCharts charts={charts} availability={availability} />
        <DashboardInsights highlights={highlights} />
      </Stack>
    </DashboardPageShell>
  );
}
