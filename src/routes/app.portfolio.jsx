import { memo, useCallback, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ASSET_BY_ID, formatMoney } from "@/lib/assets";
import { usePriceFeed } from "@/lib/price-feed";
import { usePortfolio, STARTING_CASH } from "@/lib/portfolio";
export const Route = createFileRoute("/app/portfolio")({
  head: () => ({
    meta: [
      { title: "Portfolio — Trading Simulator" },
      {
        name: "description",
        content: "Holdings, live profit and loss, total value and sell orders.",
      },
      { property: "og:title", content: "Portfolio — Trading Simulator" },
      { property: "og:description", content: "Holdings with live P&L and sell orders." },
    ],
  }),
  component: PortfolioPage,
});
const HoldingRow = memo(function HoldingRow({ holding, price, onSell }) {
  const [quantity, setQuantity] = useState(String(holding.quantity));
  const marketValue = holding.quantity * price;
  const pnl = marketValue - holding.quantity * holding.avgCost;
  const asset = ASSET_BY_ID[holding.assetId];
  return (
    <tr className="border-b border-border">
      <td className="px-4 py-3">
        <Link
          to="/app/asset/$id"
          params={{ id: holding.assetId }}
          className="font-semibold hover:text-primary"
        >
          {asset?.symbol ?? holding.assetId}
        </Link>
        <p className="text-xs text-muted-foreground">{asset?.name}</p>
      </td>
      <td className="tabular px-4 py-3 text-right">{holding.quantity}</td>
      <td className="tabular px-4 py-3 text-right text-muted-foreground">
        {formatMoney(holding.avgCost)}
      </td>
      <td className="tabular px-4 py-3 text-right">{formatMoney(price)}</td>
      <td
        className={`tabular px-4 py-3 text-right font-medium ${pnl >= 0 ? "text-gain" : "text-loss"}`}
      >
        {pnl >= 0 ? "+" : ""}
        {formatMoney(pnl)}
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center justify-end gap-2">
          <Input
            aria-label={`Sell quantity for ${asset?.symbol ?? holding.assetId}`}
            className="tabular h-9 w-20 text-right"
            value={quantity}
            inputMode="decimal"
            onChange={(e) => setQuantity(e.target.value)}
          />
          <Button
            size="sm"
            variant="secondary"
            onClick={() => onSell(holding.assetId, Number(quantity), price)}
          >
            Sell
          </Button>
        </div>
      </td>
    </tr>
  );
});
function PortfolioPage() {
  const { prices } = usePriceFeed();
  const { holdings, cashBalance, sell, trades } = usePortfolio();
  const holdingList = useMemo(() => Object.values(holdings), [holdings]);
  // Recomputed every tick across all holdings — memoized so unrelated
  // re-renders (input typing, sell forms) don't repeat the work.
  const holdingsValue = useMemo(
    () =>
      holdingList.reduce(
        (sum, h) => sum + h.quantity * (prices[h.assetId] ?? ASSET_BY_ID[h.assetId]?.price ?? 0),
        0,
      ),
    [holdingList, prices],
  );
  const totalValue = holdingsValue + cashBalance;
  const totalPnl = totalValue - STARTING_CASH;
  const handleSell = useCallback(
    (assetId, quantity, price) => {
      if (!Number.isFinite(quantity)) {
        toast.error("Enter a valid quantity.");
        return;
      }
      const result = sell(assetId, quantity, price);
      if (result.ok)
        toast.success(`Sold ${quantity} ${assetId.toUpperCase()} at ${formatMoney(price)}`);
      else toast.error(result.error);
    },
    [sell],
  );
  return (
    <section>
      <h1 className="text-2xl font-bold">Portfolio</h1>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {[
          { label: "Total value", value: formatMoney(totalValue) },
          { label: "Cash", value: formatMoney(cashBalance) },
          { label: "Holdings value", value: formatMoney(holdingsValue) },
        ].map((stat) => (
          <div key={stat.label} className="rounded-xl border border-border bg-card p-5">
            <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
              {stat.label}
            </p>
            <p className="tabular mt-1 text-2xl font-semibold">{stat.value}</p>
          </div>
        ))}
      </div>

      <p className={`tabular mt-4 text-sm ${totalPnl >= 0 ? "text-gain" : "text-loss"}`}>
        Session P&amp;L: {totalPnl >= 0 ? "+" : ""}
        {formatMoney(totalPnl)}
      </p>

      <div className="mt-6 overflow-hidden rounded-xl border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-surface text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-4 py-3 text-left font-medium">Asset</th>
              <th className="px-4 py-3 text-right font-medium">Qty</th>
              <th className="px-4 py-3 text-right font-medium">Avg cost</th>
              <th className="px-4 py-3 text-right font-medium">Live price</th>
              <th className="px-4 py-3 text-right font-medium">P&amp;L</th>
              <th className="px-4 py-3 text-right font-medium">Order</th>
            </tr>
          </thead>
          <tbody>
            {holdingList.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-muted-foreground">
                  No holdings yet — buy something on the{" "}
                  <Link to="/app/market" className="text-primary hover:underline">
                    market
                  </Link>
                  .
                </td>
              </tr>
            ) : (
              holdingList.map((holding) => (
                <HoldingRow
                  key={holding.assetId}
                  holding={holding}
                  price={prices[holding.assetId] ?? 0}
                  onSell={handleSell}
                />
              ))
            )}
          </tbody>
        </table>
      </div>

      <h2 className="mt-10 text-lg font-semibold">Your trades this session</h2>
      <ul className="mt-3 space-y-2">
        {trades.length === 0 && <li className="text-sm text-muted-foreground">No trades yet.</li>}
        {trades.slice(0, 12).map((trade) => (
          <li
            key={trade.id}
            className="tabular flex items-center justify-between rounded-lg border border-border bg-card px-4 py-2 text-sm"
          >
            <span className={trade.type === "buy" ? "text-gain" : "text-loss"}>
              {trade.type.toUpperCase()}
            </span>
            <span>
              {trade.quantity} {ASSET_BY_ID[trade.assetId]?.symbol ?? trade.assetId}
            </span>
            <span>{formatMoney(trade.price)}</span>
            <span className="text-muted-foreground">
              {new Date(trade.timestamp).toLocaleTimeString()}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
