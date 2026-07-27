import type { DashboardDateRange } from "../types";

export const DASHBOARD_QUERY_KEYS = {
  SUMMARY: (range: DashboardDateRange) => ["dashboard", "summary", range] as const,
  TREND: (range: DashboardDateRange) => ["dashboard", "trend", range] as const,
  ATTENTION: ["dashboard", "attention"] as const,
};
