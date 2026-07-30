import { apiClient } from "@/lib/axios";
import type { ApiResponse, BatteryProfile, CreateBatteryProfileInput, UpdateBatteryProfileInput } from "@/types/battery";

export async function getBatteryProfiles(status?: string) {
  const response = await apiClient.get<ApiResponse<BatteryProfile[]>>("/battery-profiles", {
    params: status ? { status } : undefined,
  });
  return response.data.data;
}

export async function getBatteryProfile(id: string) {
  const response = await apiClient.get<ApiResponse<BatteryProfile>>(`/battery-profiles/${id}`);
  return response.data.data;
}

export async function createBatteryProfile(payload: CreateBatteryProfileInput) {
  const response = await apiClient.post<ApiResponse<BatteryProfile>>("/battery-profiles", payload);
  return response.data.data;
}

export async function updateBatteryProfile(id: string, payload: UpdateBatteryProfileInput) {
  const response = await apiClient.patch<ApiResponse<BatteryProfile>>(`/battery-profiles/${id}`, payload);
  return response.data.data;
}

export async function deleteBatteryProfile(id: string) {
  const response = await apiClient.delete<ApiResponse<BatteryProfile>>(`/battery-profiles/${id}`);
  return response.data.data;
}
