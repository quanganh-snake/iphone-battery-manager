import { NextResponse, type NextRequest } from "next/server";
import { connectMongoDB } from "@/lib/mongodb";
import { ChargingSessionModel } from "@/models/charging-session.model";
import { MonthlyTrackingModel } from "@/models/monthly-tracking.model";
import type { StatisticsSummary } from "@/types/battery";

type MonthlySeriesItem = StatisticsSummary["monthlySeries"][number];

function getDateRange(year?: number, month?: number) {
  if (!year) return undefined;

  const start = new Date(Date.UTC(year, month ? month - 1 : 0, 1));
  const end = month
    ? new Date(Date.UTC(year, month, 1))
    : new Date(Date.UTC(year + 1, 0, 1));

  return { start, end };
}

function getMonthKey(year: number, month: number) {
  return `${year}-${String(month).padStart(2, "0")}`;
}

export async function GET(request: NextRequest) {
  try {
    await connectMongoDB();

    const params = request.nextUrl.searchParams;
    const profileId = params.get("profileId") ?? undefined;
    const year = params.get("year") ? Number(params.get("year")) : undefined;
    const month = params.get("month") ? Number(params.get("month")) : undefined;

    const monthlyTrackingFilter: Record<string, unknown> = {};
    const chargingSessionFilter: Record<string, unknown> = {};

    if (profileId) {
      monthlyTrackingFilter.profileId = profileId;
      chargingSessionFilter.profileId = profileId;
    }

    if (year) monthlyTrackingFilter.year = year;
    if (month) monthlyTrackingFilter.month = month;

    const dateRange = getDateRange(year, month);

    if (dateRange) {
      chargingSessionFilter.date = {
        $gte: dateRange.start,
        $lt: dateRange.end,
      };
    }

    const [monthlyTrackings, chargingSessions] = await Promise.all([
      MonthlyTrackingModel.find(monthlyTrackingFilter)
        .sort({ year: 1, month: 1 })
        .lean(),
      ChargingSessionModel.find(chargingSessionFilter).sort({ date: 1 }).lean(),
    ]);

    const cyclesByMonth = chargingSessions.reduce((result, session) => {
      const sessionDate = new Date(session.date);
      const sessionYear = sessionDate.getUTCFullYear();
      const sessionMonth = sessionDate.getUTCMonth() + 1;
      const key = getMonthKey(sessionYear, sessionMonth);

      result.set(key, {
        year: sessionYear,
        month: sessionMonth,
        cycles: (result.get(key)?.cycles ?? 0) + session.cycleCount,
      });

      return result;
    }, new Map<string, Omit<MonthlySeriesItem, "health">>());

    const healthByMonth = new Map(
      monthlyTrackings.map((item) => [
        getMonthKey(item.year, item.month),
        item.batteryHealth,
      ]),
    );

    const seriesKeys = Array.from(
      new Set([
        ...monthlyTrackings.map((item) => getMonthKey(item.year, item.month)),
        ...cyclesByMonth.keys(),
      ]),
    ).sort();

    const monthlySeries: MonthlySeriesItem[] = seriesKeys.map((key) => {
      const cyclesItem = cyclesByMonth.get(key);
      const [seriesYear, seriesMonth] = key.split("-").map(Number);

      return {
        year: cyclesItem?.year ?? seriesYear,
        month: cyclesItem?.month ?? seriesMonth,
        cycles: cyclesItem?.cycles ?? 0,
        health: healthByMonth.get(key) ?? 0,
      };
    });

    const totalCycles = chargingSessions.reduce(
      (sum, item) => sum + item.cycleCount,
      0,
    );
    const latest = monthlyTrackings.at(-1);
    const first = monthlyTrackings.at(0);
    const currentBatteryHealth = latest?.batteryHealth ?? 0;
    const yearlyHealthChange =
      latest && first ? latest.batteryHealth - first.batteryHealth : 0;
    const monthsWithCycles = monthlySeries.filter((item) => item.cycles > 0);
    const averageCyclesPerMonth = monthsWithCycles.length
      ? totalCycles / monthsWithCycles.length
      : 0;
    const min = monthlyTrackings.reduce<typeof latest>(
      (result, item) =>
        !result || item.batteryHealth < result.batteryHealth ? item : result,
      undefined,
    );
    const max = monthlyTrackings.reduce<typeof latest>(
      (result, item) =>
        !result || item.batteryHealth > result.batteryHealth ? item : result,
      undefined,
    );

    const data: StatisticsSummary = {
      totalCycles,
      currentBatteryHealth,
      yearlyHealthChange,
      averageCyclesPerMonth,
      minBatteryHealth: min
        ? { value: min.batteryHealth, month: min.month, year: min.year }
        : undefined,
      maxBatteryHealth: max
        ? { value: max.batteryHealth, month: max.month, year: max.year }
        : undefined,
      averageHealthDropPerMonth:
        monthlyTrackings.length > 1
          ? yearlyHealthChange / (monthlyTrackings.length - 1)
          : 0,
      monthlySeries,
    };

    return NextResponse.json({ data });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to fetch statistics.",
      },
      { status: 500 },
    );
  }
}
