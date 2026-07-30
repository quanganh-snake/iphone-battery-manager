import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/constants/query-keys";
import { createMonthlyTracking, deleteMonthlyTracking, getMonthlyTracking, getMonthlyTrackings, updateMonthlyTracking } from "@/services/monthly-tracking.api";
import type { CreateMonthlyTrackingInput, MonthlyTrackingFilters, UpdateMonthlyTrackingInput } from "@/types/battery";

export function useMonthlyTrackings(filters?: MonthlyTrackingFilters) {
  return useQuery({
    queryKey: queryKeys.monthlyTrackings.list(filters),
    queryFn: () => getMonthlyTrackings(filters),
  });
}

export function useMonthlyTracking(id: string) {
  return useQuery({
    queryKey: queryKeys.monthlyTrackings.detail(id),
    queryFn: () => getMonthlyTracking(id),
    enabled: Boolean(id),
  });
}

export function useCreateMonthlyTracking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateMonthlyTrackingInput) => createMonthlyTracking(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.monthlyTrackings.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.statistics.all });
    },
  });
}

export function useUpdateMonthlyTracking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateMonthlyTrackingInput }) => updateMonthlyTracking(id, payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.monthlyTrackings.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.monthlyTrackings.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.statistics.all });
    },
  });
}

export function useDeleteMonthlyTracking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteMonthlyTracking(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.monthlyTrackings.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.statistics.all });
    },
  });
}
