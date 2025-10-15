"use client";

import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from "recharts";

type Slice = { ticker: string; name: string; value: number };

export default function AllocationPie({
  data,
  title = "Allocation pie",
}: {
  data: Slice[];
  title?: string;
}) {
  const safe: Slice[] = Array.isArray(data) ? data : [];
  const rows: Slice[] = safe.filter((d) => (d?.value ?? 0) > 0.0005);

  // Palette (stable, readable on dark)
  const palette = ["#3b82f6", "#22c55e", "#f59e0b", "#a78bfa", "#ef4444", "#14b8a6"];
  const pct = (v: number) => `${(v * 100).toFixed(1)}%`;

  const Swatch = ({ color }: { color: string }) => (
    <svg width="10" height="10" className="mr-2 flex-shrink-0" aria-hidden>
      <rect width="10" height="10" rx="2" fill={color} />
    </svg>
  );

  return (
    <div className="rounded-xl border border-slate-700 bg-slate-800 p-4">
      <h3 className="font-medium mb-3">{title}</h3>

      <div className="flex flex-col md:flex-row gap-4 md:items-center">
        {/* Pie */}
        <div className="h-60 w-full md:w-1/2">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={rows}
                dataKey="value"
                nameKey="name"
                innerRadius={56}
                outerRadius={78} // a touch smaller for breathing room
                paddingAngle={1.5}
                stroke="#0b1220"
                strokeWidth={1}
              >
                {rows.map((s, i) => (
                  <Cell key={`${s.ticker}-${i}`} fill={palette[i % palette.length]} />
                ))}
              </Pie>

              <Tooltip
                formatter={(val, _name, ctx) => {
                  const num = typeof val === "number" ? val : Number(val ?? 0);
                  const p = (ctx as { payload?: { ticker?: string; name?: string } }).payload;
                  return [pct(num), `${p?.ticker ?? ""} · ${p?.name ?? ""}`];
                }}
                labelFormatter={() => ""}
                contentStyle={{
                  backgroundColor: "#0f172a", // slate-900
                  border: "1px solid #334155", // slate-700
                  borderRadius: 8,
                  color: "#e2e8f0", // slate-200
                  fontSize: 12,
                }}
                itemStyle={{ color: "#e2e8f0" }}
                wrapperStyle={{ outline: "none" }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Legend (compact, two columns, single line per item) */}
        <div className="md:w-1/2 w-full">
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1">
            {rows.map((s, i) => (
              <li key={`legend-${s.ticker}-${i}`} className="flex items-center justify-between gap-2">
                <div className="flex items-center min-w-0">
                  <Swatch color={palette[i % palette.length]} />
                  <span className="font-medium mr-1">{s.ticker}</span>
                  <span className="text-slate-500 mr-1">·</span>
                  <span className="text-slate-300 truncate">{s.name}</span>
                </div>
                <span className="text-slate-400 flex-shrink-0">{pct(s.value)}</span>
              </li>
            ))}
            {rows.length === 0 && (
              <li className="text-slate-400">No allocations selected.</li>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}