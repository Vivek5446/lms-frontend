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
  ClipboardCheck,
  GraduationCap,
  RefreshCw,
  Sparkles,
  Users,
} from "lucide-react";
import { useState } from "react";
import StatCard from "../../../../../component/common/StatCard/StatCard";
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
  const panelBg = useColorModeValue("white", "gray.800");
  const borderColor = useColorModeValue("gray.200", "gray.700");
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
      <Box minH="100vh" p={{ base: 1, md: 4 }}>
        <Alert status="error" borderRadius="2xl">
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
      </Box>
    );
  }

  return (
    <Box minH="100vh" p={0} bg="transparent">
      <Stack spacing={{ base: 2.5, md: 4 }}>
        <Box bg={panelBg} borderWidth="1px" borderColor={borderColor} rounded={{ base: "xl", md: "2xl" }} px={{ base: 3, md: 6 }} py={{ base: 3, md: 5 }} shadow="sm">
          <Flex direction={{ base: "column", md: "row" }} justify="space-between" align={{ base: "stretch", md: "center" }} gap={{ base: 2.5, md: 4 }}>
            <HStack spacing={{ base: 2.5, md: 4 }} align="center">
              <Box display={{ base: "none", md: "flex" }} p={{ base: 2.5, md: 3 }} bgGradient="linear(to-br, #6269FF, #8A2BE2)" rounded="full" alignItems="center" justifyContent="center" boxShadow="0 4px 15px rgba(98,105,255,0.4)" border="1px solid" borderColor="rgba(255,255,255,0.2)">
                <Icon as={Sparkles} boxSize={{ base: 4, md: 5 }} color="white" />
              </Box>
              <Box minW={0}>
                <Heading size={{ base: "sm", md: "lg" }} fontWeight="900" letterSpacing="tight" lineHeight="1.2" textTransform="uppercase" noOfLines={1}>
                  <Box as="span" color={useColorModeValue("gray.900", "white")}>
                    LMS{" "}
                  </Box>
                  <Box as="span" bgGradient={useColorModeValue("linear(to-r, purple.500, purple.700)", "linear(to-r, purple.300, purple.500)")} bgClip="text">
                    INTELLIGENCE CENTER
                  </Box>
                </Heading>
                <Text mt={0.5} fontSize={{ base: "11px", md: "xs" }} fontWeight="600" color={useColorModeValue("gray.500", "gray.400")} letterSpacing={{ base: "0.02em", md: "0.1em" }} textTransform="uppercase" noOfLines={1}>
                  Portal health, learning performance, engagement risks, and operational work.
                </Text>
              </Box>
            </HStack>

            <HStack spacing={2} w={{ base: "100%", md: "auto" }} justify={{ base: "space-between", md: "flex-end" }}>
              <Badge bg={useColorModeValue("blue.50", "rgba(98,105,255,0.15)")} color="#6269FF" borderRadius="full" px={{ base: 2.5, md: 4 }} h={{ base: "32px", md: "36px" }} display="inline-flex" alignItems="center" fontSize="10px" fontWeight="800">
                <Flex align="center" gap={1.5}>
                  <Icon as={Sparkles} boxSize={3} />
                  PLATFORM SCOPE
                </Flex>
              </Badge>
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
                  h={{ base: "32px", md: "36px" }}
                  variant="outline"
                  color={useColorModeValue("gray.700", "gray.200")}
                  borderColor={useColorModeValue("gray.300", "gray.600")}
                  _hover={{ bg: useColorModeValue("gray.50", "whiteAlpha.100") }}
                  leftIcon={<RefreshCw size={14} />}
                  isLoading={isLoading}
                  onClick={applyFilters}
                  borderRadius="full"
                  px={{ base: 2.5, md: 4 }}
                  fontSize="xs"
                >
                  Refresh
                </Button>
              </HStack>
            </HStack>
          </Flex>
        </Box>

        {error ? (
          <Alert status="warning" borderRadius="xl">
            <AlertIcon />
            <AlertDescription>
              The last refresh failed. Showing the most recently loaded dashboard data.
            </AlertDescription>
          </Alert>
        ) : null}

        <SimpleGrid columns={{ base: 2, sm: 2, lg: 4 }} spacing={{ base: 2, md: 4 }}>
          {statDefinitions.map((definition, index) => {
            const value = asNumber(stats[definition.key]);
            const detailValue = asNumber(stats[definition.detailKey]);
            return (
              <Skeleton isLoaded={!isLoading} key={definition.key} borderRadius={{ base: "xl", md: "2xl" }}>
                <StatCard
                  label={definition.label}
                  value={value === null ? "N/A" : `${value.toLocaleString()}${"suffix" in definition ? definition.suffix : ""}`}
                  helper={`${detailValue === null ? "N/A" : detailValue.toLocaleString()} ${definition.detail}`}
                  icon={definition.icon}
                  colorScheme={definition.color}
                  href={definition.href}
                  animationDelay={index * 0.035}
                />
              </Skeleton>
            );
          })}
        </SimpleGrid>

        <Grid templateColumns={{ base: "1fr", lg: "1.25fr 0.75fr" }} gap={{ base: 2.5, md: 4 }}>
          <Box
            bg={panelBg}
            borderWidth="1px"
            borderColor={borderColor}
            borderRadius={{ base: "xl", md: "2xl" }}
            p={{ base: 3, md: 6 }}
            boxShadow="sm"
            transition="all 0.2s"
            _hover={{ boxShadow: "md" }}
          >
            <Flex justify="space-between" align="center" mb={{ base: 3, md: 6 }}>
              <HStack spacing={{ base: 2.5, md: 3 }}>
                <Flex p={{ base: 2, md: 2.5 }} bg={useColorModeValue("teal.50", "teal.900")} color={useColorModeValue("teal.600", "teal.300")} borderRadius="xl">
                  <Icon as={Activity} boxSize={{ base: 4, md: 5 }} />
                </Flex>
                <Box>
                  <Heading size="sm" fontWeight="900" letterSpacing="tight" textTransform="uppercase">
                    <Box as="span" color={useColorModeValue("gray.900", "white")}>LEARNER </Box>
                    <Box as="span" bgGradient={useColorModeValue("linear(to-r, purple.500, purple.700)", "linear(to-r, purple.300, purple.500)")} bgClip="text">
                      PROGRESS
                    </Box>
                  </Heading>
                  <Text fontSize="10px" fontWeight="700" color="gray.500" mt={0.5} letterSpacing="wider" textTransform="uppercase" noOfLines={1}>
                    Measured from enrollment and course progress records
                  </Text>
                </Box>
              </HStack>
            </Flex>
            <Grid templateColumns={{ base: "repeat(2, 1fr)", md: "repeat(3, 1fr)" }} gap={{ base: 2, md: 4 }}>
              <Box p={{ base: 3, md: 4 }} bg={useColorModeValue("gray.50", "whiteAlpha.50")} borderRadius="xl" borderWidth="1px" borderColor={useColorModeValue("gray.100", "whiteAlpha.100")}>
                <Text fontSize="10px" fontWeight="700" color="gray.500" textTransform="uppercase" letterSpacing="wider">Average progress</Text>
                <Text fontSize={{ base: "xl", md: "3xl" }} fontWeight="900" mt={1}>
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
              <Box p={{ base: 3, md: 4 }} bg={useColorModeValue("gray.50", "whiteAlpha.50")} borderRadius="xl" borderWidth="1px" borderColor={useColorModeValue("gray.100", "whiteAlpha.100")}>
                <Text fontSize="10px" fontWeight="700" color="gray.500" textTransform="uppercase" letterSpacing="wider">Completion</Text>
                <Text fontSize={{ base: "xl", md: "3xl" }} fontWeight="900" mt={1}>
                  {asNumber(stats.completionRate) === null ? "N/A" : `${stats.completionRate}%`}
                </Text>
                <Text fontSize={{ base: "10px", md: "xs" }} fontWeight="600" color="gray.500" mt={{ base: 1, md: 2 }}>
                  {asNumber(stats.completedEnrollments) || 0} of {asNumber(stats.totalEnrollments) || 0} completed
                </Text>
              </Box>
              <Box gridColumn={{ base: "span 2", md: "auto" }} p={{ base: 3, md: 4 }} bg={useColorModeValue("orange.50", "rgba(221, 107, 32, 0.1)")} borderRadius="xl" borderWidth="1px" borderColor={useColorModeValue("orange.100", "rgba(221, 107, 32, 0.2)")}>
                <Text fontSize="10px" fontWeight="700" color={useColorModeValue("orange.600", "orange.300")} textTransform="uppercase" letterSpacing="wider">Low engagement</Text>
                <Text fontSize={{ base: "xl", md: "3xl" }} fontWeight="900" color={useColorModeValue("orange.500", "orange.400")} mt={1}>
                  {asNumber(stats.lowEngagementUsers) || 0}
                </Text>
                <Text fontSize={{ base: "10px", md: "xs" }} fontWeight="600" color={useColorModeValue("orange.600", "orange.300")} mt={{ base: 1, md: 2 }} lineHeight="1.4">
                  Enrolled learners without progress activity in 30 days
                </Text>
              </Box>
            </Grid>
          </Box>

          <Box
            bg={panelBg}
            borderWidth="1px"
            borderColor={borderColor}
            borderRadius={{ base: "xl", md: "2xl" }}
            p={{ base: 3, md: 6 }}
            boxShadow="sm"
            transition="all 0.2s"
            _hover={{ boxShadow: "md" }}
          >
            <Flex justify="space-between" align="center" mb={{ base: 3, md: 6 }}>
              <HStack spacing={{ base: 2.5, md: 3 }}>
                <Flex p={{ base: 2, md: 2.5 }} bg={useColorModeValue("orange.50", "orange.900")} color={useColorModeValue("orange.500", "orange.300")} borderRadius="xl">
                  <Icon as={AlertCircle} boxSize={{ base: 4, md: 5 }} />
                </Flex>
                <Box>
                  <Heading size="sm" fontWeight="900" letterSpacing="tight" textTransform="uppercase">
                    <Box as="span" color={useColorModeValue("gray.900", "white")}>OPERATIONAL </Box>
                    <Box as="span" bgGradient={useColorModeValue("linear(to-r, purple.500, purple.700)", "linear(to-r, purple.300, purple.500)")} bgClip="text">
                      ATTENTION
                    </Box>
                  </Heading>
                  <Text fontSize="10px" fontWeight="700" color="gray.500" mt={0.5} letterSpacing="wider" textTransform="uppercase" noOfLines={1}>
                    Items that may need Superadmin follow-up
                  </Text>
                </Box>
              </HStack>
            </Flex>
            <Stack spacing={{ base: 2, md: 3 }}>
              <Flex justify="space-between" align="center" p={{ base: 2.5, md: 3 }} px={{ base: 3, md: 4 }} bg={useColorModeValue("gray.50", "whiteAlpha.50")} borderRadius="xl" borderWidth="1px" borderColor={useColorModeValue("gray.100", "whiteAlpha.100")}>
                <Text fontSize={{ base: "xs", md: "sm" }} fontWeight="700" color={useColorModeValue("gray.700", "gray.200")}>Pending assessment reviews</Text>
                <Badge variant="subtle" colorScheme={stats.pendingReviews ? "orange" : "gray"} borderRadius="md" px={2} py={0.5}>
                  {asNumber(stats.pendingReviews) ?? "N/A"}
                </Badge>
              </Flex>
              <Flex justify="space-between" align="center" p={{ base: 2.5, md: 3 }} px={{ base: 3, md: 4 }} bg={useColorModeValue("gray.50", "whiteAlpha.50")} borderRadius="xl" borderWidth="1px" borderColor={useColorModeValue("gray.100", "whiteAlpha.100")}>
                <Text fontSize={{ base: "xs", md: "sm" }} fontWeight="700" color={useColorModeValue("gray.700", "gray.200")}>Expiring within 30 days</Text>
                <Badge variant="subtle" colorScheme={stats.expiringItems ? "yellow" : "gray"} borderRadius="md" px={2} py={0.5}>
                  {asNumber(stats.expiringItems) || 0}
                </Badge>
              </Flex>
              <Flex justify="space-between" align="center" p={{ base: 2.5, md: 3 }} px={{ base: 3, md: 4 }} bg={useColorModeValue("gray.50", "whiteAlpha.50")} borderRadius="xl" borderWidth="1px" borderColor={useColorModeValue("gray.100", "whiteAlpha.100")}>
                <Text fontSize={{ base: "xs", md: "sm" }} fontWeight="700" color={useColorModeValue("gray.700", "gray.200")}>Inactive companies</Text>
                <Badge variant="subtle" colorScheme={stats.inactiveCompanies ? "purple" : "gray"} borderRadius="md" px={2} py={0.5}>
                  {asNumber(stats.inactiveCompanies) || 0}
                </Badge>
              </Flex>
            </Stack>
          </Box>
        </Grid>

        <AnalyticsCharts charts={charts} availability={availability} />
        <DashboardInsights highlights={highlights} />
      </Stack>
    </Box>
  );
}
