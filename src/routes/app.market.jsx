import { memo, useCallback, useEffect, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Line, LineChart, ResponsiveContainer, YAxis } from "recharts";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SEED_ASSETS, formatMoney } from "@/lib/assets";
import { usePriceFeed } from "@/lib/price-feed";
import { usePortfolio } from "@/lib/portfolio";
export const Route = createFileRoute("/app/market")({
  head: () => ({
    meta: [
      { title: "Market — Trading Simulator" },
      {
        name: "description",
        content: "Live simulated prices for eight assets with instant buy orders.",
      },
      { property: "og:title", content: "Market — Trading Simulator" },
      { property: "og:description", content: "Live simulated prices with instant buy orders." },
    ],
  }),
  component: MarketPage,
});
/** Tiny inline trend chart; memoized so unchanged series skip a re-render. */
const Sparkline = memo(function Sparkline({ series, direction }) {
  const data = series.slice(-30).map((value, index) => ({ index, value }));
  const stroke =
    direction === "up" ? "var(--gain)" : direction === "down" ? "var(--loss)" : "var(--primary)";
  return (
    <div className="h-9 w-24">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <YAxis domain={["auto", "auto"]} hide />
          <Line
            type="monotone"
            dataKey="value"
            stroke={stroke}
            strokeWidth={1.5}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
});
/**
 * Memoized so a tick only re-renders rows whose price actually changed.
 * The previous price lives in a ref — tracking it must not cost a render.
 */
const AssetRow = memo(function AssetRow({ asset, price, series, held, onBuy }) {
  const [quantity, setQuantity] = useState("1");
  const prevPriceRef = useRef(price);
  const [flash, setFlash] = useState({
    dir: "flat",
    n: 0,
  });
  useEffect(() => {
    if (prevPriceRef.current === price) return;
    const dir = price > prevPriceRef.current ? "up" : "down";
    prevPriceRef.current = price;
    setFlash((f) => ({ dir, n: f.n + 1 }));
  }, [price]);
  return (
    <tr className="border-b border-border">
      <td className="px-4 py-3">
        <Link
          to="/app/asset/$id"
          params={{ id: asset.id }}
          className="font-semibold hover:text-primary"
        >
          {asset.symbol}
        </Link>
        <p className="text-xs text-muted-foreground">{asset.name}</p>
      </td>
      <td className="px-4 py-3 text-right">
        <span
          key={flash.n}
          className={`tabular inline-block rounded px-2 py-1 font-medium ${
            flash.dir === "up"
              ? "flash-up text-gain"
              : flash.dir === "down"
                ? "flash-down text-loss"
                : ""
          }`}
        >
          {formatMoney(price)}
        </span>
      </td>
      <td className="px-4 py-3">
        <div className="flex justify-end">
          <Sparkline series={series} direction={flash.dir} />
        </div>
      </td>
      <td className="tabular px-4 py-3 text-right text-muted-foreground">{held || "—"}</td>

      <td className="px-4 py-3">
        <div className="flex items-center justify-end gap-2">
          <Input
            aria-label={`Quantity for ${asset.symbol}`}
            className="tabular h-9 w-20 text-right"
            value={quantity}
            inputMode="decimal"
            onChange={(e) => setQuantity(e.target.value)}
          />
          <Button size="sm" onClick={() => onBuy(asset.id, Number(quantity), price)}>
            Buy
          </Button>
        </div>
      </td>
    </tr>
  );
});
function MarketPage() {
  const { prices, history } = usePriceFeed();
  const { buy, holdings } = usePortfolio();
  // Stable handler so memoized rows don't re-render on every tick.
  const handleBuy = useCallback(
    (assetId, quantity, price) => {
      if (!Number.isFinite(quantity)) {
        toast.error("Enter a valid quantity.");
        return;
      }
      const result = buy(assetId, quantity, price);
      if (result.ok) {
        toast.success(`Bought ${quantity} ${assetId.toUpperCase()} at ${formatMoney(price)}`);
      } else {
        toast.error(result.error);
      }
    },
    [buy],
  );
  return (
    <section>
      <h1 className="text-2xl font-bold">Market</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Prices tick every 1.2s. Green and red flashes show the last move.
      </p>

      <div className="mt-6 overflow-hidden rounded-xl border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-surface text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-4 py-3 text-left font-medium">Asset</th>
              <th className="px-4 py-3 text-right font-medium">Price</th>
              <th className="px-4 py-3 text-right font-medium">Trend</th>
              <th className="px-4 py-3 text-right font-medium">Held</th>
              <th className="px-4 py-3 text-right font-medium">Order</th>
            </tr>
          </thead>
          <tbody>
            {SEED_ASSETS.map((asset) => (
              <AssetRow
                key={asset.id}
                asset={asset}
                price={prices[asset.id] ?? asset.price}
                series={history[asset.id] ?? [asset.price]}
                held={holdings[asset.id]?.quantity ?? 0}
                onBuy={handleBuy}
              />
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
