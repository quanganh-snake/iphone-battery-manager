import { apiClient } from "@/lib/axios";
import type { ApiResponse, ChargingSession, ChargingSessionFilters, CreateChargingSessionInput, UpdateChargingSessionInput } from "@/types/battery";

export async function getChargingSessions(filters?: ChargingSessionFilters) {
  const response = await apiClient.get<ApiResponse<ChargingSession[]>>("/charging-sessions", {
    params: filters,
  });
  return response.data.data;
}

export async function getChargingSession(id: string) {
  const response = await apiClient.get<ApiResponse<ChargingSession>>(`/charging-sessions/${id}`);
  return response.data.data;
}

export async function createChargingSession(payload: CreateChargingSessionInput) {
  const response = await apiClient.post<ApiResponse<ChargingSession>>("/charging-sessions", payload);
  return response.data.data;
}

export async function updateChargingSession(id: string, payload: UpdateChargingSessionInput) {
  const response = await apiClient.patch<ApiResponse<ChargingSession>>(`/charging-sessions/${id}`, payload);
  return response.data.data;
}

export async function deleteChargingSession(id: string) {
  const response = await apiClient.delete<ApiResponse<ChargingSession>>(`/charging-sessions/${id}`);
  return response.data.data;
}
