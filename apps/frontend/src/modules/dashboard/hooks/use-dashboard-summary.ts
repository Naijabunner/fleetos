import { useQuery } from "@tanstack/react-query";
import { getDashboardSummary } from "../services";
import { DASHBOARD_QUERY_KEYS } from "../constants";
import type { DashboardDateRange } from "../types";

export function useDashboardSummary(range: DashboardDateRange) {
  return useQuery({
    queryKey: DASHBOARD_QUERY_KEYS.SUMMARY(range),
    queryFn: () => getDashboardSummary(range),
  });
}
