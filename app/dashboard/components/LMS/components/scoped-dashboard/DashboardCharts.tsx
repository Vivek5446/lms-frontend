"use client";

import {
  Box,
  Grid,
  Heading,
  HStack,
  Text,
  useColorModeValue,
  usePrefersReducedMotion,
} from "@chakra-ui/react";
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
} from "chart.js";
import { Bar, Doughnut, Line } from "react-chartjs-2";
import { dashboardPalette } from "@/app/layouts/dashboardLayout/dashboardPalette";
import { FiBarChart2 } from "react-icons/fi";
import { DashboardChartEntry, ScopedDashboardSummary } from "./types";

ChartJS.register(
  ArcElement,
  BarElement,
  CategoryScale,
  Filler,
  Legend,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip
);

function ChartCard({
  title,
  subtitle,
  entries,
  themeColor = "#6269FF",
  children,
}: {
  title: string;
  subtitle: string;
  entries: DashboardChartEntry[];
  themeColor?: string;
  children: React.ReactNode;
}) {
  const bg = useColorModeValue("white", dashboardPalette.shell);
  const borderColor = useColorModeValue("gray.200", dashboardPalette.border);
  const boxShadow = useColorModeValue(
    "0 1px 3px rgba(15, 23, 42, 0.04), 0 4px 16px rgba(15, 23, 42, 0.04)",
    "0 20px 48px rgba(0, 0, 0, 0.26)"
  );

  return (
    <Box
      bg={bg}
      borderWidth="1px"
      borderColor={borderColor}
      borderRadius={{ base: "20px", md: "24px" }}
      p={{ base: 4, md: 6 }}
      boxShadow={boxShadow}
      minW={0}
    >
      <HStack align="flex-start" mb={{ base: 2.5, md: 4 }}>
        <Box color={themeColor} pt={0.5}>
          <FiBarChart2 size={15} />
        </Box>
        <Box minW={0}>
          <Heading fontSize={{ base: "sm", md: "md" }} fontWeight="600" letterSpacing="-0.01em">
            {title}
          </Heading>
          <Text mt={0.5} fontSize="xs" fontWeight="400" color="gray.500" noOfLines={1}>
            {subtitle}
          </Text>
        </Box>
      </HStack>
      {entries.some((entry) => entry.value > 0) ? (
        <Box h={{ base: "185px", md: "245px" }} minW={0}>
          {children}
        </Box>
      ) : (
        <Box
          h={{ base: "140px", md: "245px" }}
          display="grid"
          placeItems="center"
          borderRadius="lg"
          bg={useColorModeValue("gray.50", "gray.900")}
        >
          <Text fontSize="sm" color="gray.500">
            No data for the selected filters.
          </Text>
        </Box>
      )}
    </Box>
  );
}

function labels(entries: DashboardChartEntry[]) {
  return entries.map((entry) => entry.label);
}

function values(entries: DashboardChartEntry[]) {
  return entries.map((entry) => entry.value);
}

export function DashboardCharts({
  role,
  charts,
  primaryThemeColor,
}: {
  role: "admin" | "departmenthead";
  charts: ScopedDashboardSummary["charts"];
  primaryThemeColor?: string | null;
}) {
  const themeColor = primaryThemeColor || "#6269FF";
  const colors = [themeColor, "#2563EB", "#0D9488", "#EA580C", "#DB2777", "#64748B"];

  const textColor = useColorModeValue("#475569", "#CBD5E1");
  const gridColor = useColorModeValue("rgba(148,163,184,.16)", "rgba(148,163,184,.12)");
  const prefersReducedMotion = usePrefersReducedMotion();
  const completion = charts?.enrollmentsByStatus || [];
  const progress = charts?.progressDistribution || [];
  const completionTrend = charts?.completionTrend || [];
  const roleOrDepartment =
    role === "admin" && charts?.departmentProgress?.length
      ? charts.departmentProgress
      : charts?.usersByRole || [];
  const quiz = charts?.quizPerformance || [];

  const baseOptions = {
    responsive: true,
    maintainAspectRatio: false,
    animation: prefersReducedMotion ? false : { duration: 500 },
    plugins: {
      legend: {
        position: "bottom" as const,
        labels: { color: textColor, usePointStyle: true, boxWidth: 8, padding: 14 },
      },
    },
  };

  const axisOptions = {
    ...baseOptions,
    plugins: { ...baseOptions.plugins, legend: { display: false } },
    scales: {
      x: { grid: { display: false }, ticks: { color: textColor } },
      y: {
        beginAtZero: true,
        grid: { color: gridColor },
        ticks: { color: textColor, precision: 0 },
      },
    },
  };

  return (
    <Grid templateColumns={{ base: "1fr", xl: "repeat(2, minmax(0, 1fr))" }} gap={{ base: 4, md: 6 }}>
      <ChartCard
        title="Course completion"
        subtitle="Completed, in-progress, and not-started enrollments"
        entries={completion}
        themeColor={themeColor}
      >
        <Doughnut
          data={{
            labels: labels(completion),
            datasets: [
              {
                data: values(completion),
                backgroundColor: ["#0D9488", themeColor, "#CBD5E1"],
                borderWidth: 0,
                hoverOffset: 6,
              },
            ],
          }}
          options={{ ...baseOptions, cutout: "68%" } as any}
        />
      </ChartCard>

      <ChartCard
        title="Learner progress"
        subtitle="Distribution of progress across assigned learning"
        entries={progress}
        themeColor={themeColor}
      >
        <Bar
          data={{
            labels: labels(progress),
            datasets: [
              {
                data: values(progress),
                backgroundColor: (context) => {
                  const chart = context.chart;
                  const { ctx, chartArea } = chart;
                  if (!chartArea) return themeColor;
                  const gradient = ctx.createLinearGradient(
                    0,
                    chartArea.bottom,
                    0,
                    chartArea.top
                  );
                  gradient.addColorStop(0, `${themeColor}55`);
                  gradient.addColorStop(1, themeColor);
                  return gradient;
                },
                borderColor: themeColor,
                borderWidth: 1,
                borderRadius: 8,
                maxBarThickness: 42,
              },
            ],
          }}
          options={axisOptions as any}
        />
      </ChartCard>

      <ChartCard
        title="Completion trend"
        subtitle="Course completions recorded over the last six months"
        entries={completionTrend}
        themeColor={themeColor}
      >
        <Line
          data={{
            labels: labels(completionTrend),
            datasets: [
              {
                data: values(completionTrend),
                borderColor: themeColor,
                backgroundColor: `${themeColor}22`,
                fill: true,
                tension: 0.35,
                pointRadius: 4,
                pointBackgroundColor: themeColor,
              },
            ],
          }}
          options={axisOptions as any}
        />
      </ChartCard>

      <ChartCard
        title={role === "admin" && charts?.departmentProgress?.length ? "Department progress" : "User roles"}
        subtitle={
          role === "admin" && charts?.departmentProgress?.length
            ? "Average learning progress by department"
            : "People distribution within the current scope"
        }
        entries={roleOrDepartment}
        themeColor={themeColor}
      >
        <Bar
          data={{
            labels: labels(roleOrDepartment),
            datasets: [
              {
                data: values(roleOrDepartment),
                backgroundColor: roleOrDepartment.map(
                  (_, index) => colors[index % colors.length]
                ),
                borderRadius: 8,
                maxBarThickness: 42,
              },
            ],
          }}
          options={{
            ...axisOptions,
            indexAxis: "y",
            scales: {
              x: {
                beginAtZero: true,
                grid: { color: gridColor },
                ticks: { color: textColor, precision: 0 },
              },
              y: { grid: { display: false }, ticks: { color: textColor } },
            },
          } as any}
        />
      </ChartCard>

      {quiz.some((entry) => entry.value > 0) ? (
        <ChartCard
          title="Assessment performance"
          subtitle="Quiz submissions measured against each course pass threshold"
          entries={quiz}
          themeColor={themeColor}
        >
          <Bar
            data={{
              labels: labels(quiz),
              datasets: [
                {
                  data: values(quiz),
                  backgroundColor: ["#0D9488", "#EA580C", "#DC2626"],
                  borderRadius: 8,
                  maxBarThickness: 56,
                },
              ],
            }}
            options={axisOptions as any}
          />
        </ChartCard>
      ) : null}
    </Grid>
  );
}
