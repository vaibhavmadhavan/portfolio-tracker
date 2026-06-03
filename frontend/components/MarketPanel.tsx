"use client";
import { useState } from "react";
import { formatCurrency, formatPercent } from "@/lib/formatters";

type Market = {
  exchange: string;
  cost: number;
  value: number;
  gain_loss: number;
  gain_loss_pct: number;
};

export default function MarketPanel({ market, currency }: { market: Market; currency: string }) {
  const [open, setOpen] = useState(false);
  const positive = market.gain_loss >= 0;

  return (
    <div className="rounded-lg border bg-white overflow-hidden">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-4 py-3 hover:bg-gray-50 transition-colors"
      >
        <span className="font-medium text-sm">{market.exchange}</span>
        <div className="flex items-center gap-4 text-sm">
          <span className={positive ? "text-green-600" : "text-red-500"}>
            {formatPercent(market.gain_loss_pct)}
          </span>
          <span className="text-gray-400">{open ? "▲" : "▼"}</span>
        </div>
      </button>

      {open && (
        <div className="border-t grid grid-cols-3 divide-x text-sm">
          <Stat label="Invested" value={formatCurrency(market.cost, currency)} />
          <Stat label="Current Value" value={formatCurrency(market.value, currency)} />
          <Stat
            label="Gain / Loss"
            value={formatCurrency(market.gain_loss, currency)}
            sub={formatPercent(market.gain_loss_pct)}
            positive={positive}
          />
        </div>
      )}
    </div>
  );
}

function Stat({
  label,
  value,
  sub,
  positive,
}: {
  label: string;
  value: string;
  sub?: string;
  positive?: boolean;
}) {
  const color =
    positive === undefined ? "text-gray-900" : positive ? "text-green-600" : "text-red-500";
  return (
    <div className="px-4 py-3">
      <p className="text-gray-500 text-xs">{label}</p>
      <p className={`font-semibold mt-0.5 ${color}`}>{value}</p>
      {sub && <p className={`text-xs mt-0.5 ${color}`}>{sub}</p>}
    </div>
  );
}
