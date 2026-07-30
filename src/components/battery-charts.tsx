"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export type BatteryChartPoint = {
  month: string;
  cycles: number;
  health: number;
};

export function BatteryLineChart({
  data,
  dataKey,
  color,
  percent = false,
}: {
  data: BatteryChartPoint[];
  dataKey: "cycles" | "health";
  color: string;
  percent?: boolean;
}) {
  const isEmpty = data.length === 0;

  return (
    <div className="h-72 w-full">
      {isEmpty ? (
        <div className="grid h-full place-items-center rounded-xl border border-dashed border-slate-200 bg-slate-50 text-sm text-slate-500">
          Chưa có dữ liệu để hiển thị biểu đồ.
        </div>
      ) : (
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={data}
            margin={{ top: 16, right: 16, left: -18, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="month"
              tickLine={false}
              axisLine={false}
              fontSize={12}
            />
            <YAxis
              domain={
                percent ? ["dataMin - 2", "dataMax + 2"] : [0, "dataMax + 5"]
              }
              tickFormatter={(value) => (percent ? `${value}%` : String(value))}
              tickLine={false}
              axisLine={false}
              fontSize={12}
              allowDecimals={!percent}
            />
            <Tooltip formatter={(value) => (percent ? `${value}%` : value)} />
            <Line
              type="monotone"
              dataKey={dataKey}
              stroke={color}
              strokeWidth={3}
              dot={{ r: 4 }}
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
