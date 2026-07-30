import type { BatteryType } from "@/constants/battery-profile";

export type MongoId = string;

export type BatteryProfileStatus = "active" | "archived";

export interface BatteryProfile {
  _id: MongoId;
  deviceName: string;
  batteryType: BatteryType;
  startDate: string;
  initialCycleCount: number;
  initialBatteryHealth: number;
  status: BatteryProfileStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateBatteryProfileInput {
  deviceName: string;
  batteryType: BatteryType;
  startDate: string;
  initialCycleCount: number;
  initialBatteryHealth: number;
  notes?: string;
}

export interface UpdateBatteryProfileInput extends Partial<CreateBatteryProfileInput> {
  status?: BatteryProfileStatus;
}

export interface ChargingSession {
  _id: MongoId;
  profileId?: MongoId;
  date: string;
  startTime: string;
  startBatteryPercent: number;
  endTime: string;
  endBatteryPercent: number;
  cycleCount: number;
  note?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateChargingSessionInput {
  profileId?: MongoId;
  date: string;
  startTime: string;
  startBatteryPercent: number;
  endTime: string;
  endBatteryPercent: number;
  cycleCount: number;
  note?: string;
}

export type UpdateChargingSessionInput = Partial<CreateChargingSessionInput>;

export interface ChargingSessionFilters {
  profileId?: MongoId;
  date?: string;
  fromDate?: string;
  toDate?: string;
}

export interface MonthlyTracking {
  _id: MongoId;
  profileId?: MongoId;
  year: number;
  month: number;
  cycleCount: number;
  batteryHealth: number;
  chargedDays: number;
  summary?: string;
  note?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateMonthlyTrackingInput {
  profileId?: MongoId;
  year: number;
  month: number;
  cycleCount: number;
  batteryHealth: number;
  chargedDays: number;
  summary?: string;
  note?: string;
}

export type UpdateMonthlyTrackingInput = Partial<CreateMonthlyTrackingInput>;

export interface MonthlyTrackingFilters {
  profileId?: MongoId;
  year?: number;
  month?: number;
}

export interface StatisticsFilters {
  profileId?: MongoId;
  year?: number;
  month?: number;
}

export interface StatisticsSummary {
  totalCycles: number;
  currentBatteryHealth: number;
  yearlyHealthChange: number;
  averageCyclesPerMonth: number;
  minBatteryHealth?: {
    value: number;
    month: number;
    year: number;
  };
  maxBatteryHealth?: {
    value: number;
    month: number;
    year: number;
  };
  averageHealthDropPerMonth: number;
  monthlySeries: Array<{
    year: number;
    month: number;
    cycles: number;
    health: number;
  }>;
}

export interface ApiResponse<T> {
  data: T;
}

export interface ApiErrorResponse {
  error: string;
}
