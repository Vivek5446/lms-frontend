"use client";

import { useRouter } from "next/navigation";
import { IconType } from "react-icons";
import DashboardMetricCard from "@/app/dashboard/components/common/DashboardCard/DashboardMetricCard";
import { dashboardFadeUp } from "@/app/dashboard/components/common/lmsDashboardUI";

export type StatCardProps = {
  label: string;
  value: string | number;
  helper?: string;
  icon: IconType | React.ElementType;
  colorScheme?: string;
  href?: string;
  animationDelay?: number;
  variant?: "panel" | "compact";
  isLoading?: boolean;
};

export default function StatCard({
  label,
  value,
  helper,
  icon,
  colorScheme = "blue",
  href,
  animationDelay = 0,
  variant = "panel",
  isLoading = false,
}: StatCardProps) {
  const router = useRouter();
  const formattedValue =
    typeof value === "number" ? value.toLocaleString() : value;

  return (
    <DashboardMetricCard
      label={label}
      value={formattedValue}
      helper={helper}
      icon={icon}
      color={colorScheme}
      variant={variant}
      isLoading={isLoading}
      animation={dashboardFadeUp(Math.round(animationDelay * 1000))}
      onClick={href ? () => router.push(href) : undefined}
    />
  );
}
