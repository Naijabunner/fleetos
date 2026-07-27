import { apiClient, API_ENDPOINTS } from "@/services";
import type { AttentionItem, DashboardDateRange, DashboardSummary, DashboardTrendPoint } from "../types";

export async function getDashboardSummary(range: DashboardDateRange): Promise<DashboardSummary> {
  const { data } = await apiClient.get<DashboardSummary>(API_ENDPOINTS.DASHBOARD.SUMMARY, {
    params: range,
  });
  return data;
}

export async function getDashboardTrend(range: DashboardDateRange): Promise<DashboardTrendPoint[]> {
  const { data } = await apiClient.get<DashboardTrendPoint[]>(API_ENDPOINTS.DASHBOARD.TREND, {
    params: range,
  });
  return data;
}

export async function getAttentionList(): Promise<AttentionItem[]> {
  const { data } = await apiClient.get<AttentionItem[]>(API_ENDPOINTS.DASHBOARD.ATTENTION);
  return data;
}
