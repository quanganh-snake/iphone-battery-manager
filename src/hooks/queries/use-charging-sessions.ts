import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/constants/query-keys";
import { createChargingSession, deleteChargingSession, getChargingSession, getChargingSessions, updateChargingSession } from "@/services/charging-session.api";
import type { ChargingSessionFilters, CreateChargingSessionInput, UpdateChargingSessionInput } from "@/types/battery";

export function useChargingSessions(filters?: ChargingSessionFilters) {
  return useQuery({
    queryKey: queryKeys.chargingSessions.list(filters),
    queryFn: () => getChargingSessions(filters),
  });
}

export function useChargingSession(id: string) {
  return useQuery({
    queryKey: queryKeys.chargingSessions.detail(id),
    queryFn: () => getChargingSession(id),
    enabled: Boolean(id),
  });
}

export function useCreateChargingSession() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateChargingSessionInput) => createChargingSession(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.chargingSessions.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.monthlyTrackings.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.statistics.all });
    },
  });
}

export function useUpdateChargingSession() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateChargingSessionInput }) => updateChargingSession(id, payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.chargingSessions.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.chargingSessions.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.monthlyTrackings.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.statistics.all });
    },
  });
}

export function useDeleteChargingSession() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteChargingSession(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.chargingSessions.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.monthlyTrackings.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.statistics.all });
    },
  });
}
