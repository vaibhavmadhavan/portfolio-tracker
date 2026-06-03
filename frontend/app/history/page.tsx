"use client";
import { useState } from "react";
import { getPriceHistory } from "@/lib/api";
import PriceLineChart from "@/components/charts/PriceLineChart";

const PERIODS = ["1m", "3m", "6m", "1y"] as const;
type Period = (typeof PERIODS)[number];

export default function HistoryPage() {
  const [ticker, setTicker] = useState("");
  const [period, setPeriod] = useState<Period>("1m");
  const [history, setHistory] = useState<{ date: string; close: number }[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    if (!ticker) return;
    setError("");
    setLoading(true);
    try {
      const data = await getPriceHistory(ticker, period);
      setHistory(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Price History</h1>
      <div className="flex gap-3 items-center">
        <input
          className="border rounded px-3 py-2 text-sm"
          placeholder="Ticker (e.g. RELIANCE.NS, bitcoin)"
          value={ticker}
          onChange={(e) => setTicker(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && load()}
        />
        <select
          className="border rounded px-3 py-2 text-sm"
          value={period}
          onChange={(e) => setPeriod(e.target.value as Period)}
        >
          {PERIODS.map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
        <button
          onClick={load}
          disabled={loading || !ticker}
          className="bg-blue-600 text-white px-4 py-2 rounded text-sm disabled:opacity-50"
        >
          {loading ? "Loading…" : "Load"}
        </button>
      </div>
      {error && <p className="text-xs text-red-500">{error}</p>}
      {history.length > 0 && <PriceLineChart data={history} ticker={ticker} />}
    </div>
  );
}
