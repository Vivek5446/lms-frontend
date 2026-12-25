"use client";

import StatCard, { StatCardProps } from "@/app/component/common/StatCard/StatCard";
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
  Heading,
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

  const heroBg = useColorModeValue("white", "gray.800");
  const heroBorder = useColorModeValue("gray.200", "gray.700");
  const headingColor = useColorModeValue("gray.800", "gray.100");
  const subTextColor = useColorModeValue("gray.500", "gray.400");
  const heroShadow = useColorModeValue(
    "0 4px 18px rgba(15, 23, 42, 0.05)",
    "0 4px 18px rgba(0, 0, 0, 0.22)"
  );
  const heroGlowOpacity = useColorModeValue(0.45, 0.06);
  const badgeBg = useColorModeValue("purple.50", "rgba(98, 105, 255, 0.12)");
  const badgeColor = useColorModeValue("purple.600", "purple.300");
  const badgeBorder = useColorModeValue("purple.100", "whiteAlpha.100");
  const summary = scopedSummary as ScopedDashboardSummary | SuperadminDashboardSummary | null;
  const role = String(summary?.role || "").toLowerCase();

  useEffect(() => {
    const params = Object.fromEntries(
      Object.entries(appliedFilters).filter(([, value]) => Boolean(value))
    );
    fetchScopedSummary(params).catch(() => undefined);
  }, [appliedFilters, fetchScopedSummary]);

  if (scopedSummaryLoading && !summary) {
    return <DashboardSkeleton />;
  }

  if (scopedSummaryError && !summary) {
    return (
      <Box p={{ base: 1, md: 4 }}>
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
      </Box>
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
    scope.primaryThemeColor ||
    stores.auth?.user?.companyDetails?.primaryThemeColor ||
    "#6269FF";

  const dashboardTitle = isAdmin
    ? scope.companyName || "Company dashboard"
    : scope.departmentName || "Department dashboard";

  return (
    <Box bg="transparent" px={0} py={{ base: 0.5, md: 0 }}>
      <Stack spacing={{ base: 2.5, md: 5 }}>
        <Box
          position="relative"
          overflow="hidden"
          bg={heroBg}
          borderWidth="1px"
          borderColor={heroBorder}
          borderRadius={{ base: "xl", md: "24px" }}
          px={{ base: 3.5, md: 6 }}
          py={{ base: 3, md: 5 }}
          boxShadow={heroShadow}
          _before={{
            content: '""',
            position: "absolute",
            top: "-70px",
            right: "-50px",
            w: { base: "120px", md: "180px" },
            h: { base: "120px", md: "180px" },
            borderRadius: "full",
            bgGradient: `linear(to-br, ${companyThemeColor}20, blue.100)`,
            opacity: heroGlowOpacity,
            pointerEvents: "none",
          }}
        >
          <Flex
            position="relative"
            zIndex={1}
            direction="row"
            justify="space-between"
            align="center"
            gap={{ base: 2.5, md: 5 }}
          >
            <HStack spacing={{ base: 2.5, md: 4 }} align="center" minW={0} flex={1}>
              <Flex
                w={{ base: "36px", md: "46px" }}
                h={{ base: "36px", md: "46px" }}
                flexShrink={0}
                align="center"
                justify="center"
                bg={companyThemeColor}
                borderRadius={{ base: "xl", md: "2xl" }}
                boxShadow={`0 6px 16px ${companyThemeColor}35`}
              >
                <Icon
                  as={isAdmin ? FiBriefcase : FiLayers}
                  boxSize={{ base: 4, md: 5 }}
                  color="white"
                />
              </Flex>

              <Box minW={0}>
                <Heading
                  fontSize={{ base: "md", md: "xl" }}
                  fontWeight="600"
                  color={headingColor}
                  letterSpacing="-0.015em"
                  lineHeight="1.2"
                  noOfLines={1}
                >
                  {dashboardTitle}
                </Heading>

                <Text
                  mt={0.5}
                  maxW="650px"
                  fontSize={{ base: "xs", md: "sm" }}
                  fontWeight="400"
                  lineHeight="1.4"
                  noOfLines={{ base: 1, md: 2 }}
                  color={subTextColor}
                >
                  {isAdmin
                    ? "Monitor learning activity, people engagement and course performance."
                    : `Track learning progress and engagement inside ${
                        scope.companyName || "your company"
                      }.`}
                </Text>
              </Box>
            </HStack>

            <Flex align="center" justify="flex-end" gap={2} flexShrink={0}>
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
                fontWeight="500"
                textTransform="none"
              >
                <HStack spacing={1.5}>
                  <Icon as={FiTarget} boxSize={3} />
                  <Text>{isAdmin ? "Company" : "Department"}</Text>
                </HStack>
              </Badge>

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
            </Flex>
          </Flex>
        </Box>

        {scopedSummaryError ? (
          <Alert
            status="warning"
            variant="subtle"
            borderRadius="xl"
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
          <Tabs variant="soft-rounded" colorScheme="purple" lazyBehavior="unmount">
            <TabList
              bg={heroBg}
              p={{ base: 1, md: 1.5 }}
              borderRadius="xl"
              borderWidth="1px"
              borderColor={heroBorder}
              gap={{ base: 1, md: 2 }}
            >
              <Tab
                flex={{ base: 1, md: "none" }}
                justifyContent="center"
                fontSize="xs"
                fontWeight="500"
                px={{ base: 2.5, md: 4 }}
                py={{ base: 1.5, md: 2 }}
                _selected={{ bg: companyThemeColor, color: "white", boxShadow: "sm" }}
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
                fontWeight="500"
                px={{ base: 2.5, md: 4 }}
                py={{ base: 1.5, md: 2 }}
                _selected={{ bg: companyThemeColor, color: "white", boxShadow: "sm" }}
              >
                <HStack spacing={1.5}>
                  <Icon as={FiDollarSign} boxSize={3.5} />
                  <Text>Revenue & Sales</Text>
                </HStack>
              </Tab>
            </TabList>

            <TabPanels mt={{ base: 2.5, md: 4 }}>
              <TabPanel p={0}>
                <Stack spacing={{ base: 2.5, md: 5 }}>
                  <Box>
                    <SimpleGrid
                      columns={{
                        base: 2,
                        sm: 2,
                        xl: 5,
                      }}
                      spacing={{ base: 2, md: 3 }}
                    >
                      {statCards.map((card, index) => (
                        <Box
                          key={card.label}
                          display={index >= 4 && !showAllStats ? { base: "none", md: "block" } : "block"}
                        >
                          <StatCard {...card} animationDelay={index * 0.035} />
                        </Box>
                      ))}
                    </SimpleGrid>

                    <Flex justify="center" mt={2} display={{ base: "flex", md: "none" }}>
                      <Button
                        size="xs"
                        variant="ghost"
                        color={subTextColor}
                        fontWeight="500"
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
          <Stack spacing={{ base: 2.5, md: 5 }}>
            <Box>
              <SimpleGrid
                columns={{
                  base: 2,
                  sm: 2,
                  xl: 4,
                }}
                spacing={{ base: 2, md: 4 }}
              >
                {statCards.map((card, index) => (
                  <Box
                    key={card.label}
                    display={index >= 4 && !showAllStats ? { base: "none", md: "block" } : "block"}
                  >
                    <StatCard {...card} animationDelay={index * 0.035} />
                  </Box>
                ))}
              </SimpleGrid>

              <Flex justify="center" mt={2} display={{ base: "flex", md: "none" }}>
                <Button
                  size="xs"
                  variant="ghost"
                  color={subTextColor}
                  fontWeight="500"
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
    </Box>
  );
});

export default ScopedDashboard;
