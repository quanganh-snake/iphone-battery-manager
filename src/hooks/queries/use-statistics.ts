import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/constants/query-keys";
import { getStatisticsSummary } from "@/services/statistics.api";
import type { StatisticsFilters } from "@/types/battery";

export function useStatisticsSummary(filters?: StatisticsFilters) {
  return useQuery({
    queryKey: queryKeys.statistics.summary(filters),
    queryFn: () => getStatisticsSummary(filters),
  });
}
