import { useQuery } from "@tanstack/react-query";
import { getDashboardTrend } from "../services";
import { DASHBOARD_QUERY_KEYS } from "../constants";
import type { DashboardDateRange } from "../types";

export function useDashboardTrend(range: DashboardDateRange) {
  return useQuery({
    queryKey: DASHBOARD_QUERY_KEYS.TREND(range),
    queryFn: () => getDashboardTrend(range),
  });
}
