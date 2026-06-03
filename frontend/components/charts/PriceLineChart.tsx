"use client";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatDate } from "@/lib/formatters";

type Props = { data: { date: string; close: number }[]; ticker: string };

export default function PriceLineChart({ data, ticker }: Props) {
  return (
    <div className="rounded-lg border bg-white p-4">
      <h2 className="text-sm font-semibold mb-4">{ticker} — Price History</h2>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="date" tickFormatter={formatDate} tick={{ fontSize: 11 }} />
          <YAxis tick={{ fontSize: 11 }} />
          <Tooltip labelFormatter={formatDate} />
          <Line type="monotone" dataKey="close" stroke="#6366f1" dot={false} strokeWidth={2} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
