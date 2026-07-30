import { apiClient } from "@/lib/axios";
import type { ApiResponse, StatisticsFilters, StatisticsSummary } from "@/types/battery";

export async function getStatisticsSummary(filters?: StatisticsFilters) {
  const response = await apiClient.get<ApiResponse<StatisticsSummary>>("/statistics", {
    params: filters,
  });
  return response.data.data;
}
