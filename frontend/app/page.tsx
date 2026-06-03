import { getSummary } from "@/lib/api";
import { formatCurrency, formatPercent } from "@/lib/formatters";
import AllocationPieChart from "@/components/charts/AllocationPieChart";
import HoldingsBarChart from "@/components/charts/HoldingsBarChart";
import MarketPanel from "@/components/MarketPanel";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const summary = await getSummary();
  const currency = summary.currency ?? "USD";

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold">Dashboard</h1>

      {/* KPI Cards */}
      <div className="grid grid-cols-3 gap-4">
        <KpiCard
          label="Total Invested"
          value={formatCurrency(summary.total_cost, currency)}
        />
        <KpiCard
          label="Portfolio Value"
          value={formatCurrency(summary.total_value, currency)}
        />
        <KpiCard
          label="Overall Return"
          value={formatPercent(summary.gain_loss_pct)}
          sub={formatCurrency(summary.total_gain_loss, currency)}
          positive={summary.total_gain_loss >= 0}
        />
      </div>

      {/* Market Breakdown */}
      {summary.markets?.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">
            By Market
          </h2>
          {summary.markets.map((market: any) => (
            <MarketPanel key={market.exchange} market={market} currency={currency} />
          ))}
        </div>
      )}

      {/* Charts */}
      {summary.holdings?.length > 0 && (
        <div className="grid grid-cols-2 gap-6">
          <AllocationPieChart data={summary.holdings} />
          <HoldingsBarChart data={summary.holdings} />
        </div>
      )}

      {summary.holdings?.length === 0 && (
        <p className="text-sm text-gray-500">
          No holdings yet. Add some on the Holdings page.
        </p>
      )}
    </div>
  );
}

function KpiCard({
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
  const valueColor =
    positive === undefined
      ? "text-gray-900"
      : positive
      ? "text-green-600"
      : "text-red-500";

  return (
    <div className="rounded-lg border bg-white p-4">
      <p className="text-sm text-gray-500">{label}</p>
      <p className={`text-2xl font-semibold mt-1 ${valueColor}`}>{value}</p>
      {sub && <p className={`text-sm mt-0.5 ${valueColor}`}>{sub}</p>}
    </div>
  );
}
