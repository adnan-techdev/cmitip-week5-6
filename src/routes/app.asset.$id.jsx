import { useState } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Line, LineChart, ResponsiveContainer, Tooltip, YAxis } from "recharts";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ASSET_BY_ID, formatMoney } from "@/lib/assets";
import { usePriceFeed } from "@/lib/price-feed";
import { useAlerts } from "@/lib/alerts";
export const Route = createFileRoute("/app/asset/$id")({
  loader: ({ params }) => {
    const asset = ASSET_BY_ID[params.id];
    if (!asset) throw notFound();
    return { symbol: asset.symbol, name: asset.name };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [
          { title: "Asset unavailable — Trading Simulator" },
          { name: "robots", content: "noindex" },
        ],
      };
    }
    const title = `${loaderData.symbol} — ${loaderData.name} | Trading Simulator`;
    const description = `Session price history and price alerts for ${loaderData.name} (${loaderData.symbol}).`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
      ],
    };
  },
  notFoundComponent: AssetNotFound,
  component: AssetDetail,
});
function AssetNotFound() {
  return (
    <div className="py-20 text-center">
      <h1 className="text-xl font-semibold">Unknown asset</h1>
      <Link to="/app/market" className="mt-3 inline-block text-sm text-primary hover:underline">
        Back to market
      </Link>
    </div>
  );
}
function AssetDetail() {
  const { id } = Route.useParams();
  const { prices, history } = usePriceFeed();
  const { alerts, addAlert, removeAlert } = useAlerts();
  const [threshold, setThreshold] = useState("");
  const [direction, setDirection] = useState("above");
  const asset = ASSET_BY_ID[id];
  const price = prices[id] ?? asset.price;
  const series = (history[id] ?? []).map((value, index) => ({ index, value }));
  const assetAlerts = alerts.filter((a) => a.assetId === id);
  const submitAlert = () => {
    const value = Number(threshold);
    if (!Number.isFinite(value) || value <= 0) {
      toast.error("Enter a valid threshold price.");
      return;
    }
    addAlert(id, value, direction);
    setThreshold("");
    toast.success(`Alert set: ${asset.symbol} ${direction} ${formatMoney(value)}`);
  };
  return (
    <section>
      <Link to="/app/market" className="text-sm text-muted-foreground hover:text-foreground">
        ← Market
      </Link>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">{asset.symbol}</h1>
          <p className="text-sm text-muted-foreground">{asset.name}</p>
        </div>
        <p className="tabular text-3xl font-semibold">{formatMoney(price)}</p>
      </div>

      <div className="mt-6 h-64 rounded-xl border border-border bg-card p-4">
        <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
          Session price history
        </p>
        <ResponsiveContainer width="100%" height="88%">
          <LineChart data={series}>
            <YAxis domain={["auto", "auto"]} hide />
            <Tooltip
              contentStyle={{
                background: "var(--card)",
                border: "1px solid var(--border)",
                borderRadius: 8,
                color: "var(--foreground)",
              }}
              formatter={(value) => formatMoney(value)}
              labelFormatter={() => ""}
            />
            <Line
              type="monotone"
              dataKey="value"
              stroke="var(--primary)"
              strokeWidth={2}
              dot={false}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-5">
          <h2 className="font-semibold">Set a price alert</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Alerts keep watching the feed while you browse other pages.
          </p>
          <div className="mt-4 space-y-3">
            <div className="space-y-2">
              <Label htmlFor="threshold">Threshold</Label>
              <Input
                id="threshold"
                className="tabular"
                inputMode="decimal"
                placeholder={price.toFixed(2)}
                value={threshold}
                onChange={(e) => setThreshold(e.target.value)}
              />
            </div>
            <div className="flex gap-2">
              {["above", "below"].map((dir) => (
                <Button
                  key={dir}
                  type="button"
                  variant={direction === dir ? "default" : "secondary"}
                  size="sm"
                  onClick={() => setDirection(dir)}
                >
                  {dir}
                </Button>
              ))}
            </div>
            <Button onClick={submitAlert} className="w-full">
              Create alert
            </Button>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-5">
          <h2 className="font-semibold">Active alerts</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {assetAlerts.length === 0 && (
              <li className="text-muted-foreground">No alerts for {asset.symbol} yet.</li>
            )}
            {assetAlerts.map((alert) => (
              <li
                key={alert.id}
                className="tabular flex items-center justify-between rounded-lg border border-border px-3 py-2"
              >
                <span>
                  {alert.direction} {formatMoney(alert.threshold)}
                </span>
                <span className={alert.triggered ? "text-gain" : "text-muted-foreground"}>
                  {alert.triggered ? "triggered" : "watching"}
                </span>
                <Button variant="ghost" size="sm" onClick={() => removeAlert(alert.id)}>
                  Remove
                </Button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
