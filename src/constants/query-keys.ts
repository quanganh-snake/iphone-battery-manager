import type { ChargingSessionFilters, MonthlyTrackingFilters, StatisticsFilters } from "@/types/battery";

export const queryKeys = {
  batteryProfiles: {
    all: ["battery-profiles"] as const,
    list: (status?: string) => ["battery-profiles", "list", status ?? "all"] as const,
    detail: (id: string) => ["battery-profiles", "detail", id] as const,
  },
  chargingSessions: {
    all: ["charging-sessions"] as const,
    list: (filters?: ChargingSessionFilters) => ["charging-sessions", "list", filters ?? {}] as const,
    detail: (id: string) => ["charging-sessions", "detail", id] as const,
  },
  monthlyTrackings: {
    all: ["monthly-trackings"] as const,
    list: (filters?: MonthlyTrackingFilters) => ["monthly-trackings", "list", filters ?? {}] as const,
    detail: (id: string) => ["monthly-trackings", "detail", id] as const,
  },
  statistics: {
    all: ["statistics"] as const,
    summary: (filters?: StatisticsFilters) => ["statistics", "summary", filters ?? {}] as const,
  },
};
