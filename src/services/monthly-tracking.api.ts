import { apiClient } from "@/lib/axios";
import type { ApiResponse, CreateMonthlyTrackingInput, MonthlyTracking, MonthlyTrackingFilters, UpdateMonthlyTrackingInput } from "@/types/battery";

export async function getMonthlyTrackings(filters?: MonthlyTrackingFilters) {
  const response = await apiClient.get<ApiResponse<MonthlyTracking[]>>("/monthly-trackings", {
    params: filters,
  });
  return response.data.data;
}

export async function getMonthlyTracking(id: string) {
  const response = await apiClient.get<ApiResponse<MonthlyTracking>>(`/monthly-trackings/${id}`);
  return response.data.data;
}

export async function createMonthlyTracking(payload: CreateMonthlyTrackingInput) {
  const response = await apiClient.post<ApiResponse<MonthlyTracking>>("/monthly-trackings", payload);
  return response.data.data;
}

export async function updateMonthlyTracking(id: string, payload: UpdateMonthlyTrackingInput) {
  const response = await apiClient.patch<ApiResponse<MonthlyTracking>>(`/monthly-trackings/${id}`, payload);
  return response.data.data;
}

export async function deleteMonthlyTracking(id: string) {
  const response = await apiClient.delete<ApiResponse<MonthlyTracking>>(`/monthly-trackings/${id}`);
  return response.data.data;
}
