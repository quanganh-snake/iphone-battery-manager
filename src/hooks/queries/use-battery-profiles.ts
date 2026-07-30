import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/constants/query-keys";
import { createBatteryProfile, deleteBatteryProfile, getBatteryProfile, getBatteryProfiles, updateBatteryProfile } from "@/services/battery-profile.api";
import type { CreateBatteryProfileInput, UpdateBatteryProfileInput } from "@/types/battery";

export function useBatteryProfiles(status?: string) {
  return useQuery({
    queryKey: queryKeys.batteryProfiles.list(status),
    queryFn: () => getBatteryProfiles(status),
  });
}

export function useBatteryProfile(id: string) {
  return useQuery({
    queryKey: queryKeys.batteryProfiles.detail(id),
    queryFn: () => getBatteryProfile(id),
    enabled: Boolean(id),
  });
}

export function useCreateBatteryProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateBatteryProfileInput) => createBatteryProfile(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.batteryProfiles.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.statistics.all });
    },
  });
}

export function useUpdateBatteryProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateBatteryProfileInput }) => updateBatteryProfile(id, payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.batteryProfiles.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.batteryProfiles.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.statistics.all });
    },
  });
}

export function useDeleteBatteryProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteBatteryProfile(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.batteryProfiles.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.statistics.all });
    },
  });
}
