"use client";

import StatCard, { StatCardProps } from "@/app/component/common/StatCard/StatCard";
import {
  DashboardPageHeader,
  DashboardPageShell,
  DashboardPanel,
} from "@/app/dashboard/components/common/lmsDashboardUI";
import { dashboardPalette } from "@/app/layouts/dashboardLayout/dashboardPalette";
import stores from "@/app/store/stores";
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
  Icon,
  SimpleGrid,
  Skeleton,
  Stack,
  Tab,
  TabList,
  TabPanel,
  TabPanels,
  Tabs,
  Text,
  useColorModeValue,
  useTheme,
} from "@chakra-ui/react";
import { observer } from "mobx-react-lite";
import { useEffect, useState } from "react";
import {
  FiActivity,
  FiAlertCircle,
  FiAward,
  FiBookOpen,
  FiBriefcase,
  FiCheckCircle,
  FiChevronDown,
  FiChevronUp,
  FiClock,
  FiDollarSign,
  FiGrid,
  FiLayers,
  FiRefreshCw,
  FiTarget,
  FiTrendingUp,
  FiUsers,
} from "react-icons/fi";
import { DailyRegistrationChart } from "./components/scoped-dashboard/DailyRegistrationChart";
import { DashboardCharts } from "./components/scoped-dashboard/DashboardCharts";
import { DashboardFilters } from "./components/scoped-dashboard/DashboardFilters";
import { DashboardInsights } from "./components/scoped-dashboard/DashboardInsights";
import { RevenueAnalytics } from "./components/scoped-dashboard/RevenueAnalytics";
import {
  EMPTY_SCOPED_FILTERS,
  ScopedDashboardFilters,
  ScopedDashboardSummary,
} from "./components/scoped-dashboard/types";
import { SuperadminDashboard } from "./components/superadmin-dashboard/SuperadminDashboard";
import { SuperadminDashboardSummary } from "./components/superadmin-dashboard/types";

function DashboardSkeleton() {
  return (
    <Stack spacing={{ base: 2.5, md: 4 }}>
      <Skeleton h={{ base: "88px", md: "112px" }} borderRadius={{ base: "xl", md: "2xl" }} />
      <SimpleGrid columns={{ base: 2, md: 4 }} spacing={{ base: 2, md: 3 }}>
        {Array.from({ length: 8 }).map((_, index) => (
          <Skeleton key={index} h={{ base: "88px", md: "112px" }} borderRadius="xl" />
        ))}
      </SimpleGrid>
      <SimpleGrid columns={{ base: 1, xl: 2 }} spacing={{ base: 2.5, md: 4 }}>
        <Skeleton h={{ base: "220px", md: "300px" }} borderRadius="xl" />
        <Skeleton h={{ base: "220px", md: "300px" }} borderRadius="xl" />
      </SimpleGrid>
    </Stack>
  );
}

const ScopedDashboard = observer(() => {
  const {
    dashboardStore: { fetchScopedSummary, scopedSummary, scopedSummaryError, scopedSummaryLoading },
  } = stores;
  const [showAllStats, setShowAllStats] = useState(false);
  const [draftFilters, setDraftFilters] =
    useState<ScopedDashboardFilters>(EMPTY_SCOPED_FILTERS);
  const [appliedFilters, setAppliedFilters] =
    useState<ScopedDashboardFilters>(EMPTY_SCOPED_FILTERS);

  const theme = useTheme();
  const brandScale = (theme.colors?.brand || {}) as Record<number, string>;
  const heroBg = useColorModeValue("white", dashboardPalette.shell);
  const heroBorder = useColorModeValue("gray.200", dashboardPalette.border);
  const subTextColor = useColorModeValue("gray.500", dashboardPalette.textMuted);
  const badgeBg = useColorModeValue("brand.50", "whiteAlpha.100");
  const badgeColor = useColorModeValue("brand.600", "brand.200");
  const badgeBorder = useColorModeValue("brand.200", "whiteAlpha.200");
  const summary = scopedSummary as ScopedDashboardSummary | SuperadminDashboardSummary | null;
  const role = String(summary?.role || "").toLowerCase();

  useEffect(() => {
    const params = Object.fromEntries(
      Object.entries(appliedFilters).filter(([, value]) => Boolean(value))
    );
    fetchScopedSummary(params).catch(() => undefined);
  }, [appliedFilters, fetchScopedSummary]);

  if (scopedSummaryLoading && !summary) {
    return (
      <DashboardPageShell>
        <DashboardSkeleton />
      </DashboardPageShell>
    );
  }

  if (scopedSummaryError && !summary) {
    return (
      <DashboardPageShell>
        <DashboardPanel>
          <Alert status="error" borderRadius="xl">
            <AlertIcon />
            <Box flex={1}>
              <AlertTitle>Unable to load dashboard</AlertTitle>
              <AlertDescription>{scopedSummaryError}</AlertDescription>
            </Box>
            <Button
              size="sm"
              variant="outline"
              leftIcon={<FiRefreshCw />}
              onClick={() => fetchScopedSummary().catch(() => undefined)}
            >
              Retry
            </Button>
          </Alert>
        </DashboardPanel>
      </DashboardPageShell>
    );
  }

  if (role === "superadmin" && summary) {
    return (
      <SuperadminDashboard
        summary={summary as SuperadminDashboardSummary}
        isLoading={scopedSummaryLoading}
        error={scopedSummaryError}
        onRefresh={fetchScopedSummary}
      />
    );
  }

  if (!summary || !["admin", "departmenthead"].includes(role)) {
    return <DashboardSkeleton />;
  }

  const scoped = summary as ScopedDashboardSummary;
  const scope = scoped.scope || {};
  const stats = scoped.stats || {};
  const isAdmin = role === "admin";
  const completionRate =
    typeof stats.completionRate === "number" ? `${stats.completionRate}%` : "No data";
  const averageProgress =
    typeof stats.averageProgress === "number" ? `${stats.averageProgress}%` : "No data";
  const averageQuizScore =
    typeof stats.averageQuizScore === "number" ? `${stats.averageQuizScore}%` : "No data";

  const statCards: StatCardProps[] = isAdmin
    ? [
        {
          label: "Total learners",
          value: stats.learners || 0,
          helper: `${stats.activeUsers || 0} active accounts`,
          icon: FiUsers,
          colorScheme: "purple",
          href: "/dashboard/users",
        },
        {
          label: "Active learners",
          value: stats.recentlyActiveLearners || 0,
          helper: "Learning activity in 30 days",
          icon: FiActivity,
          colorScheme: "blue",
          href: "/dashboard/learner-progress",
        },
        {
          label: "Courses",
          value: stats.totalCourses || 0,
          helper: `${stats.publishedCourses || 0} published`,
          icon: FiBookOpen,
          colorScheme: "teal",
          href: "/dashboard/course",
        },
        {
          label: "Enrollments",
          value: stats.totalEnrollments || 0,
          helper: `${stats.inProgressEnrollments || 0} in progress · ${stats.notStartedEnrollments || 0} not started`,
          icon: FiGrid,
          colorScheme: "purple",
          href: "/dashboard/learner-progress",
        },
        {
          label: "Completion rate",
          value: completionRate,
          helper: `${stats.completedEnrollments || 0} completed`,
          icon: FiCheckCircle,
          colorScheme: "green",
          href: "/dashboard/learner-progress",
        },
        {
          label: "Active batches",
          value: stats.activeBatches || 0,
          helper: `${stats.totalBatches || 0} total batches`,
          icon: FiLayers,
          colorScheme: "orange",
          href: "/dashboard/batches",
        },
        {
          label: "Quiz pass rate",
          value: typeof stats.quizPassRate === "number" ? `${stats.quizPassRate}%` : "No data",
          helper: `${averageQuizScore} avg · ${stats.quizAttempts || 0} attempts`,
          icon: FiTarget,
          colorScheme: "pink",
          href: "/dashboard/quiz",
        },
        {
          label: "Certificates issued",
          value: stats.certificatesIssued || 0,
          helper: "Verified completion awards",
          icon: FiAward,
          colorScheme: "teal",
          href: "/dashboard/learner-progress",
        },
        {
          label: "Needs attention",
          value: stats.lowEngagementUsers || 0,
          helper: `${stats.pendingCompletions || 0} pending`,
          icon: FiAlertCircle,
          colorScheme: "red",
          href: "/dashboard/learner-progress",
        },
      ]
    : [
        {
          label: "Department users",
          value: stats.totalUsers || 0,
          helper: `${stats.activeUsers || 0} active`,
          icon: FiUsers,
          colorScheme: "teal",
        },
        {
          label: "Assigned courses",
          value: stats.totalCourses || 0,
          helper: `${stats.publishedCourses || 0} published`,
          icon: FiBookOpen,
          colorScheme: "blue",
        },
        {
          label: "Completion rate",
          value: completionRate,
          helper: `${stats.completedEnrollments || 0} complete`,
          icon: FiCheckCircle,
          colorScheme: "green",
        },
        {
          label: "Pending courses",
          value: stats.pendingCompletions || 0,
          helper: "Still to complete",
          icon: FiClock,
          colorScheme: "orange",
        },
        {
          label: "Average progress",
          value: averageProgress,
          helper: `${stats.totalEnrollments || 0} enrollments`,
          icon: FiTrendingUp,
          colorScheme: "purple",
        },
        {
          label: "Quiz average",
          value: averageQuizScore,
          helper: `${stats.quizAttempts || 0} attempts`,
          icon: FiTarget,
          colorScheme: "pink",
        },
        {
          label: "Learners at risk",
          value: stats.lowEngagementUsers || 0,
          helper: "Inactive for 30+ days",
          icon: FiAlertCircle,
          colorScheme: "red",
        },
        {
          label: "Upcoming deadlines",
          value: stats.expiringItems || 0,
          helper: "Within 30 days",
          icon: FiActivity,
          colorScheme: "orange",
        },
      ];

  const companyThemeColor =
    brandScale[500] ||
    scope.primaryThemeColor ||
    stores.auth?.user?.companyDetails?.primaryThemeColor ||
    "#6269FF";

  const dashboardTitle = isAdmin
    ? scope.companyName || "Company dashboard"
    : scope.departmentName || "Department dashboard";

  return (
    <DashboardPageShell>
      <DashboardPageHeader
        icon={isAdmin ? FiBriefcase : FiLayers}
        title={dashboardTitle}
        description={
          isAdmin
            ? "Monitor learning activity, people engagement and course performance."
            : `Track learning progress and engagement inside ${
                scope.companyName || "your company"
              }.`
        }
        badges={
          <Badge
            display={{ base: "none", sm: "inline-flex" }}
            alignItems="center"
            px={3}
            h="36px"
            borderRadius="full"
            bg={badgeBg}
            color={badgeColor}
            borderWidth="1px"
            borderColor={badgeBorder}
            fontSize="xs"
            fontWeight="600"
            textTransform="none"
          >
            <HStack spacing={1.5}>
              <Icon as={FiTarget} boxSize={3} />
              <Text>{isAdmin ? "Company" : "Department"}</Text>
            </HStack>
          </Badge>
        }
        actions={
          <DashboardFilters
            role={role as "admin" | "departmenthead"}
            value={draftFilters}
            options={scoped.filterOptions}
            isLoading={scopedSummaryLoading}
            onChange={setDraftFilters}
            onApply={() => setAppliedFilters(draftFilters)}
            onClear={() => {
              setDraftFilters(EMPTY_SCOPED_FILTERS);
              setAppliedFilters(EMPTY_SCOPED_FILTERS);
            }}
          />
        }
        mobileActions={
          <DashboardFilters
            role={role as "admin" | "departmenthead"}
            value={draftFilters}
            options={scoped.filterOptions}
            isLoading={scopedSummaryLoading}
            onChange={setDraftFilters}
            onApply={() => setAppliedFilters(draftFilters)}
            onClear={() => {
              setDraftFilters(EMPTY_SCOPED_FILTERS);
              setAppliedFilters(EMPTY_SCOPED_FILTERS);
            }}
          />
        }
      />

      <Stack spacing={{ base: 4, md: 6 }}>
        {scopedSummaryError ? (
          <Alert
            status="warning"
            variant="subtle"
            borderRadius="16px"
            py={2.5}
            px={4}
          >
            <AlertIcon boxSize={4} />
            <Text fontSize="sm" fontWeight="500">
              {scopedSummaryError}. Showing the last available
              result.
            </Text>
          </Alert>
        ) : null}

        {isAdmin ? (
          <Tabs variant="soft-rounded" colorScheme="brand" lazyBehavior="unmount">
            <TabList
              bg={heroBg}
              p={{ base: 1, md: 1.5 }}
              borderRadius="14px"
              borderWidth="1px"
              borderColor={heroBorder}
              gap={{ base: 1, md: 2 }}
              display="inline-flex"
              w={{ base: "full", md: "auto" }}
            >
              <Tab
                flex={{ base: 1, md: "none" }}
                justifyContent="center"
                fontSize="xs"
                fontWeight="600"
                borderRadius="10px"
                px={{ base: 2.5, md: 4 }}
                py={{ base: 1.5, md: 2 }}
                _selected={{ bg: "brand.500", color: "white", boxShadow: "sm" }}
              >
                <HStack spacing={1.5}>
                  <Icon as={FiActivity} boxSize={3.5} />
                  <Text>Overview</Text>
                </HStack>
              </Tab>
              <Tab
                flex={{ base: 1, md: "none" }}
                justifyContent="center"
                fontSize="xs"
                fontWeight="600"
                borderRadius="10px"
                px={{ base: 2.5, md: 4 }}
                py={{ base: 1.5, md: 2 }}
                _selected={{ bg: "brand.500", color: "white", boxShadow: "sm" }}
              >
                <HStack spacing={1.5}>
                  <Icon as={FiDollarSign} boxSize={3.5} />
                  <Text>Revenue & Sales</Text>
                </HStack>
              </Tab>
            </TabList>

            <TabPanels mt={{ base: 3, md: 4 }}>
              <TabPanel p={0}>
                <Stack spacing={{ base: 4, md: 6 }}>
                  <Box>
                    <SimpleGrid
                      columns={{
                        base: 2,
                        lg: 4,
                      }}
                      spacing={{ base: 3, md: 4 }}
                    >
                      {statCards.map((card, index) => (
                        <Box
                          key={card.label}
                          display={index >= 4 && !showAllStats ? { base: "none", md: "block" } : "block"}
                        >
                          <StatCard
                            {...card}
                            variant={index >= 4 ? "compact" : "panel"}
                            animationDelay={index * 0.05}
                          />
                        </Box>
                      ))}
                    </SimpleGrid>

                    <Flex justify="center" mt={2.5} display={{ base: "flex", md: "none" }}>
                      <Button
                        size="xs"
                        variant="ghost"
                        color={subTextColor}
                        fontWeight="600"
                        rightIcon={showAllStats ? <FiChevronUp size={14} /> : <FiChevronDown size={14} />}
                        onClick={() => setShowAllStats((prev) => !prev)}
                      >
                        {showAllStats
                          ? "Show fewer metrics"
                          : `Show all ${statCards.length} metrics`}
                      </Button>
                    </Flex>
                  </Box>

                  <DashboardCharts
                    role={role as "admin" | "departmenthead"}
                    charts={scoped.charts}
                    primaryThemeColor={companyThemeColor}
                  />
                  <DailyRegistrationChart
                    role={role as "admin" | "departmenthead"}
                    charts={scoped.charts}
                    isLoading={scopedSummaryLoading}
                    primaryThemeColor={companyThemeColor}
                  />
                  <DashboardInsights
                    highlights={scoped.highlights}
                    primaryThemeColor={companyThemeColor}
                  />
                </Stack>
              </TabPanel>

              <TabPanel p={0}>
                <RevenueAnalytics
                  summary={scoped}
                  isLoading={scopedSummaryLoading}
                  primaryThemeColor={companyThemeColor}
                />
              </TabPanel>
            </TabPanels>
          </Tabs>
        ) : (
          <Stack spacing={{ base: 4, md: 6 }}>
            <Box>
              <SimpleGrid
                columns={{
                  base: 2,
                  lg: 4,
                }}
                spacing={{ base: 3, md: 4 }}
              >
                {statCards.map((card, index) => (
                  <Box
                    key={card.label}
                    display={index >= 4 && !showAllStats ? { base: "none", md: "block" } : "block"}
                  >
                    <StatCard
                      {...card}
                      variant={index >= 4 ? "compact" : "panel"}
                      animationDelay={index * 0.05}
                    />
                  </Box>
                ))}
              </SimpleGrid>

              <Flex justify="center" mt={2.5} display={{ base: "flex", md: "none" }}>
                <Button
                  size="xs"
                  variant="ghost"
                  color={subTextColor}
                  fontWeight="600"
                  rightIcon={showAllStats ? <FiChevronUp size={14} /> : <FiChevronDown size={14} />}
                  onClick={() => setShowAllStats((prev) => !prev)}
                >
                  {showAllStats
                    ? "Show fewer metrics"
                    : `Show all ${statCards.length} metrics`}
                </Button>
              </Flex>
            </Box>

            <DailyRegistrationChart
              role={role as "admin" | "departmenthead"}
              charts={scoped.charts}
              isLoading={scopedSummaryLoading}
              primaryThemeColor={companyThemeColor}
            />

            <DashboardCharts
              role={role as "admin" | "departmenthead"}
              charts={scoped.charts}
              primaryThemeColor={companyThemeColor}
            />
            <DashboardInsights
              highlights={scoped.highlights}
              primaryThemeColor={companyThemeColor}
            />
          </Stack>
        )}
      </Stack>
    </DashboardPageShell>
  );
});

export default ScopedDashboard;
