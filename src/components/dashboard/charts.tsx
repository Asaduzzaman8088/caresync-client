"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { RevenueMonthPoint, StatusCount } from "@/types";
import { formatCurrency, humanizeStatus } from "@/lib/utils";

const STATUS_COLORS: Record<string, string> = {
  Pending: "#f59e0b",
  Confirmed: "#0284c7",
  "In-Progress": "#0f766e",
  Completed: "#10b981",
  Cancelled: "#ef4444",
};

function formatMonthLabel(month: string) {
  const [year, monthNumber] = month.split("-");
  const date = new Date(Date.UTC(Number(year), Number(monthNumber) - 1, 1));
  if (Number.isNaN(date.getTime())) return month;
  return new Intl.DateTimeFormat("en-US", { month: "short", year: "2-digit", timeZone: "UTC" }).format(date);
}

export function RevenueTrendChart({
  data,
  description,
}: {
  data: RevenueMonthPoint[];
  description?: string;
}) {
  const chartData = data.map((point) => ({
    label: formatMonthLabel(point.month),
    revenue: point.revenue,
    appointments: point.appointments,
    paidTransactions: point.paidTransactions,
  }));

  return (
    <div className="rounded-2xl border border-navy-100 bg-white p-4 shadow-[0_10px_35px_-28px_rgba(7,36,56,0.3)] sm:p-5">
      <div className="mb-3">
        <h3 className="text-sm font-bold text-navy-900">Revenue trend (last 12 months)</h3>
        {description && <p className="mt-0.5 text-xs text-slate-500">{description}</p>}
      </div>
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0f766e" stopOpacity={0.35} />
                <stop offset="100%" stopColor="#0f766e" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
            <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#64748b" }} tickLine={false} axisLine={false} />
            <YAxis
              tick={{ fontSize: 11, fill: "#64748b" }}
              tickLine={false}
              axisLine={false}
              width={56}
              tickFormatter={(value) => `$${Math.round(Number(value) / 100)}`}
            />
            <Tooltip
              formatter={(value, name) => {
                const numeric = Number(value ?? 0);
                if (String(name) === "Revenue") return [formatCurrency(numeric), "Revenue"];
                if (String(name) === "Appointments") return [numeric, "Appointments"];
                return [numeric, String(name)];
              }}
              labelStyle={{ color: "#0f172a", fontWeight: 600 }}
              contentStyle={{ borderRadius: 12, borderColor: "#e2e8f0", fontSize: 12 }}
            />
            <Area
              type="monotone"
              dataKey="revenue"
              name="Revenue"
              stroke="#0f766e"
              strokeWidth={2.5}
              fill="url(#revenueFill)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="text-slate-500">
              <th className="py-1.5 pr-3 font-medium">Month</th>
              <th className="py-1.5 pr-3 font-medium">Revenue</th>
              <th className="py-1.5 pr-3 font-medium">Paid transactions</th>
              <th className="py-1.5 font-medium">Appointments</th>
            </tr>
          </thead>
          <tbody>
            {chartData.slice(-6).map((row) => (
              <tr key={row.label} className="border-t border-navy-50 text-navy-800">
                <td className="py-1.5 pr-3 font-medium">{row.label}</td>
                <td className="py-1.5 pr-3">{formatCurrency(row.revenue)}</td>
                <td className="py-1.5 pr-3">{row.paidTransactions}</td>
                <td className="py-1.5">{row.appointments}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AppointmentStatusChart({ data }: { data: StatusCount[] }) {
  const chartData = data.map((item) => ({
    label: humanizeStatus(item.status),
    count: item.count,
    status: item.status,
  }));

  return (
    <div className="rounded-2xl border border-navy-100 bg-white p-4 shadow-[0_10px_35px_-28px_rgba(7,36,56,0.3)] sm:p-5">
      <div className="mb-3">
        <h3 className="text-sm font-bold text-navy-900">Appointments by status</h3>
        <p className="mt-0.5 text-xs text-slate-500">All-time distribution of appointment states.</p>
      </div>
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
            <XAxis dataKey="label" tick={{ fontSize: 10, fill: "#64748b" }} tickLine={false} axisLine={false} interval={0} />
            <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#64748b" }} tickLine={false} axisLine={false} width={32} />
            <Tooltip
              formatter={(value) => [Number(value ?? 0), "Appointments"]}
              contentStyle={{ borderRadius: 12, borderColor: "#e2e8f0", fontSize: 12 }}
            />
            <Bar dataKey="count" name="Appointments" radius={[8, 8, 0, 0]} maxBarSize={46}>
              {chartData.map((entry) => (
                <Cell key={entry.status} fill={STATUS_COLORS[entry.status] ?? "#0f766e"} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
