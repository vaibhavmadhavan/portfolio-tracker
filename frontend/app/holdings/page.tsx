"use client";
import { useEffect, useState } from "react";
import { addHolding, deleteHolding, getHoldings } from "@/lib/api";
import { formatCurrency, formatPercent } from "@/lib/formatters";

type Holding = {
  id: number;
  ticker: string;
  name: string;
  exchange: string;
  asset_type: string;
  quantity: number;
  avg_buy_price: number;
  buy_currency: string;
};

const EXCHANGES = ["NSE", "BSE", "NYSE", "NASDAQ", "CRYPTO"];

export default function HoldingsPage() {
  const [holdings, setHoldings] = useState<Holding[]>([]);

  useEffect(() => {
    getHoldings().then((data) => setHoldings(data as Holding[]));
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Holdings</h1>
      <AddHoldingForm onAdd={(h) => setHoldings((prev) => [...prev, h as Holding])} />
      <HoldingsTable
        holdings={holdings}
        onDelete={(id) => setHoldings((prev) => prev.filter((h) => h.id !== id))}
      />
    </div>
  );
}

function AddHoldingForm({ onAdd }: { onAdd: (h: unknown) => void }) {
  const [form, setForm] = useState({
    ticker: "",
    exchange: "NSE",
    asset_type: "EQUITY",
    quantity: "",
    price_per_unit: "",
    buy_currency: "INR",
    transaction_date: "",
    notes: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleExchangeChange(exchange: string) {
    const isCrypto = exchange === "CRYPTO";
    const isUS = exchange === "NYSE" || exchange === "NASDAQ";
    setForm({
      ...form,
      exchange,
      asset_type: isCrypto ? "CRYPTO" : "EQUITY",
      buy_currency: isCrypto || isUS ? "USD" : "INR",
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const holding = await addHolding({
        ...form,
        quantity: parseFloat(form.quantity),
        price_per_unit: parseFloat(form.price_per_unit),
        notes: form.notes || null,
      });
      onAdd(holding);
      setForm({ ticker: "", exchange: "NSE", asset_type: "EQUITY", quantity: "", price_per_unit: "", buy_currency: "INR", transaction_date: "", notes: "" });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-lg border bg-white p-4 space-y-4">
      <h2 className="text-sm font-semibold">Add Holding</h2>
      <div className="grid grid-cols-3 gap-3">
        <input
          required
          className="border rounded px-3 py-2 text-sm"
          placeholder="Ticker (e.g. RELIANCE.NS)"
          value={form.ticker}
          onChange={(e) => setForm({ ...form, ticker: e.target.value.toUpperCase() })}
        />
        <select
          className="border rounded px-3 py-2 text-sm"
          value={form.exchange}
          onChange={(e) => handleExchangeChange(e.target.value)}
        >
          {EXCHANGES.map((ex) => <option key={ex} value={ex}>{ex}</option>)}
        </select>
        <input
          required
          type="number"
          step="any"
          min="0"
          className="border rounded px-3 py-2 text-sm"
          placeholder="Quantity"
          value={form.quantity}
          onChange={(e) => setForm({ ...form, quantity: e.target.value })}
        />
        <input
          required
          type="number"
          step="any"
          min="0"
          className="border rounded px-3 py-2 text-sm"
          placeholder={`Buy price (${form.buy_currency})`}
          value={form.price_per_unit}
          onChange={(e) => setForm({ ...form, price_per_unit: e.target.value })}
        />
        <input
          required
          type="date"
          className="border rounded px-3 py-2 text-sm"
          value={form.transaction_date}
          onChange={(e) => setForm({ ...form, transaction_date: e.target.value })}
        />
        <input
          className="border rounded px-3 py-2 text-sm"
          placeholder="Notes (optional)"
          value={form.notes}
          onChange={(e) => setForm({ ...form, notes: e.target.value })}
        />
      </div>
      {error && <p className="text-xs text-red-500">{error}</p>}
      <button
        type="submit"
        disabled={loading}
        className="bg-blue-600 text-white px-4 py-2 rounded text-sm disabled:opacity-50"
      >
        {loading ? "Adding…" : "Add Holding"}
      </button>
    </form>
  );
}

function HoldingsTable({
  holdings,
  onDelete,
}: {
  holdings: Holding[];
  onDelete: (id: number) => void;
}) {
  const [deleting, setDeleting] = useState<number | null>(null);

  async function handleDelete(id: number) {
    setDeleting(id);
    try {
      await deleteHolding(id);
      onDelete(id);
    } finally {
      setDeleting(null);
    }
  }

  if (!holdings.length) {
    return <p className="text-sm text-gray-500">No holdings yet.</p>;
  }

  return (
    <div className="rounded-lg border bg-white overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 text-left text-xs text-gray-500 uppercase">
          <tr>
            {["Ticker", "Name", "Exchange", "Quantity", "Avg Buy Price", ""].map((h) => (
              <th key={h} className="px-4 py-3 font-medium">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y">
          {holdings.map((h) => (
            <tr key={h.id} className="hover:bg-gray-50">
              <td className="px-4 py-3 font-mono font-medium">{h.ticker}</td>
              <td className="px-4 py-3">{h.name}</td>
              <td className="px-4 py-3">{h.exchange}</td>
              <td className="px-4 py-3">{h.quantity}</td>
              <td className="px-4 py-3">{formatCurrency(h.avg_buy_price, h.buy_currency)}</td>
              <td className="px-4 py-3">
                <button
                  onClick={() => handleDelete(h.id)}
                  disabled={deleting === h.id}
                  className="text-red-500 hover:text-red-700 text-xs disabled:opacity-50"
                >
                  {deleting === h.id ? "Removing…" : "Remove"}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
