"use client";

import { useMemo, useState } from "react";
import {
  BatteryCharging,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  TrendingDown,
} from "lucide-react";
import { BatteryLineChart } from "@/components/battery-charts";
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { useStatisticsSummary } from "@/hooks/queries/use-statistics";
import type { StatisticsFilters } from "@/types/battery";

type Period = "month" | "year" | "all";

const currentDate = new Date();

function formatNumber(value: number, maximumFractionDigits = 1) {
  return new Intl.NumberFormat("vi-VN", {
    maximumFractionDigits,
  }).format(value);
}

function formatPercentChange(value: number) {
  const sign = value > 0 ? "+" : "";
  return `${sign}${formatNumber(value)}%`;
}

function formatMonthLabel(month: number) {
  return `T${month}`;
}

function formatMonthYearLabel(month: number, year: number) {
  return `T${month}/${year}`;
}

export default function StatisticsPage() {
  const [period, setPeriod] = useState<Period>("year");
  const [selectedYear, setSelectedYear] = useState(currentDate.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(
    currentDate.getMonth() + 1,
  );

  const filters = useMemo<StatisticsFilters | undefined>(() => {
    if (period === "all") return undefined;

    if (period === "month") {
      return {
        year: selectedYear,
        month: selectedMonth,
      };
    }

    return {
      year: selectedYear,
    };
  }, [period, selectedMonth, selectedYear]);

  const {
    data: summary,
    isLoading,
    isError,
    error,
  } = useStatisticsSummary(filters);

  const chartData = useMemo(
    () =>
      summary?.monthlySeries.map((item) => ({
        month:
          period === "all"
            ? formatMonthYearLabel(item.month, item.year)
            : formatMonthLabel(item.month),
        cycles: item.cycles,
        health: item.health,
      })) ?? [],
    [period, summary?.monthlySeries],
  );

  const periodLabel =
    period === "all"
      ? "Tất cả"
      : period === "month"
        ? `Tháng ${selectedMonth}/${selectedYear}`
        : String(selectedYear);

  function handlePreviousPeriod() {
    if (period === "month") {
      setSelectedMonth((month) => {
        if (month > 1) return month - 1;
        setSelectedYear((year) => year - 1);
        return 12;
      });
      return;
    }

    if (period === "year") {
      setSelectedYear((year) => year - 1);
    }
  }

  function handleNextPeriod() {
    if (period === "month") {
      setSelectedMonth((month) => {
        if (month < 12) return month + 1;
        setSelectedYear((year) => year + 1);
        return 1;
      });
      return;
    }

    if (period === "year") {
      setSelectedYear((year) => year + 1);
    }
  }

  const hasData = Boolean(summary && summary.monthlySeries.length > 0);

  return (
    <>
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
        <PageHeader
          title="Thống kê"
          description="Theo dõi chu kỳ sạc, sức khỏe pin và xu hướng thay đổi theo dữ liệu đã ghi nhận."
        />
        <div className="flex flex-wrap gap-3">
          <div className="flex rounded-xl bg-slate-100 p-1">
            <Button
              variant={period === "month" ? "default" : "ghost"}
              onClick={() => setPeriod("month")}
            >
              Tháng
            </Button>
            <Button
              variant={period === "year" ? "default" : "ghost"}
              onClick={() => setPeriod("year")}
            >
              Năm
            </Button>
            <Button
              variant={period === "all" ? "default" : "ghost"}
              onClick={() => setPeriod("all")}
            >
              Tất cả
            </Button>
          </div>
          <div className="flex items-center rounded-xl border border-slate-200 bg-white p-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={handlePreviousPeriod}
              disabled={period === "all"}
              aria-label="Kỳ trước"
            >
              <ChevronLeft size={18} />
            </Button>
            <span className="min-w-28 text-center text-sm font-semibold">
              {periodLabel}
            </span>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleNextPeriod}
              disabled={period === "all"}
              aria-label="Kỳ sau"
            >
              <ChevronRight size={18} />
            </Button>
          </div>
        </div>
      </div>

      {isError ? (
        <Card className="border-red-100 bg-red-50">
          <CardContent className="pt-5 text-sm text-red-600">
            {error instanceof Error
              ? error.message
              : "Không thể tải dữ liệu thống kê."}
          </CardContent>
        </Card>
      ) : null}

      {isLoading ? (
        <Card>
          <CardContent className="pt-5 text-sm text-slate-500">
            Đang tải dữ liệu thống kê...
          </CardContent>
        </Card>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Tổng chu kỳ"
          value={summary ? formatNumber(summary.totalCycles, 0) : "0"}
          suffix="lần"
          icon={RefreshCw}
        />
        <StatCard
          label="% pin hiện tại"
          value={
            summary ? `${formatNumber(summary.currentBatteryHealth, 0)}%` : "0%"
          }
          icon={BatteryCharging}
          tone="green"
        />
        <StatCard
          label={
            period === "year" ? "Thay đổi trong năm" : "Thay đổi sức khỏe pin"
          }
          value={
            summary ? formatPercentChange(summary.yearlyHealthChange) : "0%"
          }
          icon={TrendingDown}
          tone="orange"
        />
        <StatCard
          label="TB chu kỳ / tháng"
          value={summary ? formatNumber(summary.averageCyclesPerMonth) : "0"}
          suffix="lần"
          icon={CalendarDays}
          tone="violet"
        />
      </div>

      {!isLoading && !hasData ? (
        <Card className="mt-6">
          <CardContent className="pt-5 text-sm text-slate-500">
            Chưa có dữ liệu theo dõi tháng cho bộ lọc hiện tại. Hãy thêm dữ liệu
            tại trang “Theo dõi hàng tháng” để xem thống kê.
          </CardContent>
        </Card>
      ) : null}

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Chu kỳ sạc theo tháng</CardTitle>
          </CardHeader>
          <CardContent>
            <BatteryLineChart
              data={chartData}
              dataKey="cycles"
              color="#1268f3"
            />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>% pin theo tháng</CardTitle>
          </CardHeader>
          <CardContent>
            <BatteryLineChart
              data={chartData}
              dataKey="health"
              color="#16a34a"
              percent
            />
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Tổng kết {periodLabel}</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-5 text-center sm:grid-cols-3">
          <div className="rounded-xl bg-orange-50 p-5">
            <p className="text-sm text-slate-500">Thấp nhất</p>
            <strong className="mt-2 block text-2xl text-orange-600">
              {summary?.minBatteryHealth
                ? `${formatNumber(summary.minBatteryHealth.value, 0)}%`
                : "—"}
              {summary?.minBatteryHealth ? (
                <small>
                  {" "}
                  ({formatMonthLabel(summary.minBatteryHealth.month)}
                  {period === "all" ? `/${summary.minBatteryHealth.year}` : ""})
                </small>
              ) : null}
            </strong>
          </div>
          <div className="rounded-xl bg-emerald-50 p-5">
            <p className="text-sm text-slate-500">Cao nhất</p>
            <strong className="mt-2 block text-2xl text-emerald-600">
              {summary?.maxBatteryHealth
                ? `${formatNumber(summary.maxBatteryHealth.value, 0)}%`
                : "—"}
              {summary?.maxBatteryHealth ? (
                <small>
                  {" "}
                  ({formatMonthLabel(summary.maxBatteryHealth.month)}
                  {period === "all" ? `/${summary.maxBatteryHealth.year}` : ""})
                </small>
              ) : null}
            </strong>
          </div>
          <div className="rounded-xl bg-red-50 p-5">
            <p className="text-sm text-slate-500">Giảm trung bình</p>
            <strong className="mt-2 block text-2xl text-red-600">
              {summary
                ? formatPercentChange(summary.averageHealthDropPerMonth)
                : "0%"}{" "}
              <small>/ tháng</small>
            </strong>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
