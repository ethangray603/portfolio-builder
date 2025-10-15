"use client";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

type Point = { month: number; value: number };

export default function ProjectionChart({
  data,
  title = "Projection",
  xUnit,
}: {
  data: Point[];
  title?: string;
  xUnit: "years" | "months";
}) {
  const fmtCurrency = (n: number): string => `$${Math.round(n).toLocaleString()}`;

  // Build whole-year tick positions when using "years"
  const maxMonth = data.length ? data[data.length - 1].month : 0;
  const yearTicks =
    xUnit === "years"
      ? Array.from({ length: Math.floor(maxMonth / 12) + 1 }, (_, i) => i * 12)
      : undefined;

  const xTickFormatter = (val: number): string => {
    if (xUnit === "months") return String(Math.floor(val)); // 0,1,2,...
    // years: convert months -> whole years (no decimals)
    const years = Math.round(val / 12);
    return String(years);
  };

  const xLabelFormatter = (val: number | string): string => {
    const num = Number(val ?? 0);
    if (xUnit === "months") return `Month ${Math.floor(num)}`;
    return `Year ${Math.round(num / 12)}`;
  };

  return (
    <div
      className="rounded-xl border border-slate-700 bg-slate-800 p-4"
      role="img"
      aria-label="Projected portfolio value over time"
    >
      <h3 className="font-medium mb-3">{title}</h3>
      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid stroke="#334155" strokeDasharray="3 3" />
            <XAxis
              dataKey="month"
              ticks={yearTicks}             // only whole years when xUnit === "years"
              allowDecimals={false}
              tick={{ fill: "#94a3b8" }}
              tickFormatter={xTickFormatter}
              interval="preserveStartEnd"
            />
            <YAxis
              tick={{ fill: "#94a3b8" }}
              tickFormatter={(v: number) => fmtCurrency(v)}
              width={80}
            />
            <Tooltip
              formatter={(value) => fmtCurrency(value as number)}
              labelFormatter={xLabelFormatter}
              contentStyle={{
                backgroundColor: "#0f172a",
                border: "1px solid #334155",
                borderRadius: "8px",
                color: "#e2e8f0",
              }}
            />
            <Line
              type="monotone"
              dataKey="value"
              stroke="#3b82f6"
              strokeWidth={2}
              dot={false}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}