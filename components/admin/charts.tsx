"use client";

import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatPKR } from "@/lib/utils";

const ACCENT = "#8b5a2b";
const INK = "#6b6560";
const GRID = "#ece7e0";

function label(d: string) {
  // "2026-12-01" -> "1 Dec", "2026-12" -> "Dec 26"
  const parts = d.split("-");
  const date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2] ?? 1));
  return parts.length === 2
    ? date.toLocaleDateString("en-PK", { month: "short", year: "2-digit" })
    : date.toLocaleDateString("en-PK", { day: "numeric", month: "short" });
}

const compact = (n: number) => (n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1)}M` : n >= 1000 ? `${Math.round(n / 1000)}k` : String(n));

function TooltipBox({ active, payload, valueFmt }: { active?: boolean; payload?: { payload: { date: string }; value: number }[]; valueFmt(n: number): string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-md border bg-white px-3 py-2 text-xs shadow-md">
      <p className="text-muted-foreground">{label(payload[0].payload.date)}</p>
      <p className="mt-0.5 font-semibold tabular-nums text-foreground">{valueFmt(payload[0].value)}</p>
    </div>
  );
}

export function RevenueChart({ data }: { data: { date: string; revenue: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
        <defs>
          <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={ACCENT} stopOpacity={0.22} />
            <stop offset="100%" stopColor={ACCENT} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke={GRID} />
        <XAxis dataKey="date" tickFormatter={label} tick={{ fontSize: 11, fill: INK }} tickLine={false} axisLine={false} minTickGap={24} />
        <YAxis tickFormatter={compact} tick={{ fontSize: 11, fill: INK }} tickLine={false} axisLine={false} width={44} />
        <Tooltip content={<TooltipBox valueFmt={formatPKR} />} cursor={{ stroke: INK, strokeDasharray: "3 3" }} />
        <Area type="monotone" dataKey="revenue" stroke={ACCENT} strokeWidth={2} fill="url(#rev)" activeDot={{ r: 4, strokeWidth: 2, stroke: "#fff" }} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function OrdersChart({ data }: { data: { date: string; orders: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={180}>
      <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }} barCategoryGap={2}>
        <CartesianGrid vertical={false} stroke={GRID} />
        <XAxis dataKey="date" tickFormatter={label} tick={{ fontSize: 11, fill: INK }} tickLine={false} axisLine={false} minTickGap={24} />
        <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: INK }} tickLine={false} axisLine={false} width={44} />
        <Tooltip content={<TooltipBox valueFmt={(n) => `${n} order${n === 1 ? "" : "s"}`} />} cursor={{ fill: "rgba(0,0,0,0.04)" }} />
        <Bar dataKey="orders" fill="#3f3a36" radius={[4, 4, 0, 0]} maxBarSize={28} />
      </BarChart>
    </ResponsiveContainer>
  );
}
