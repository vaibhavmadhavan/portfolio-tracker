"use client";
import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

type Props = { data: { ticker: string; gain_loss_pct: number }[] };

export default function HoldingsBarChart({ data }: Props) {
  return (
    <div className="rounded-lg border bg-white p-4">
      <h2 className="text-sm font-semibold mb-4">Gain / Loss per Holding</h2>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data}>
          <XAxis dataKey="ticker" tick={{ fontSize: 12 }} />
          <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `${v}%`} />
          <Tooltip formatter={(v: number) => [`${v.toFixed(2)}%`, "Gain/Loss"]} />
          <Bar dataKey="gain_loss_pct" name="Gain/Loss %">
            {data.map((entry, i) => (
              <Cell key={i} fill={entry.gain_loss_pct >= 0 ? "#22c55e" : "#ef4444"} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
