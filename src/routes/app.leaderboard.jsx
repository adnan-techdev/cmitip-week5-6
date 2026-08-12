import { useMemo } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getLeaderboard, getTradeHistory } from "@/lib/market.functions";
import { ASSET_BY_ID, formatMoney } from "@/lib/assets";
import { usePriceFeed } from "@/lib/price-feed";
import { usePortfolio } from "@/lib/portfolio";
import { useAuth } from "@/lib/auth";
export const Route = createFileRoute("/app/leaderboard")({
  head: () => ({
    meta: [
      { title: "Leaderboard — Trading Simulator" },
      { name: "description", content: "Top simulated portfolio values across trading desks." },
      { property: "og:title", content: "Leaderboard — Trading Simulator" },
      { property: "og:description", content: "Top simulated portfolio values across desks." },
    ],
  }),
  component: LeaderboardPage,
});
function LeaderboardPage() {
  const fetchLeaderboard = useServerFn(getLeaderboard);
  const fetchTrades = useServerFn(getTradeHistory);
  const { user } = useAuth();
  const { prices } = usePriceFeed();
  const { holdings, cashBalance } = usePortfolio();
  const leaderboard = useQuery({ queryKey: ["leaderboard"], queryFn: () => fetchLeaderboard() });
  const history = useQuery({ queryKey: ["trade-history"], queryFn: () => fetchTrades() });
  const myValue = useMemo(
    () =>
      Object.values(holdings).reduce(
        (sum, h) => sum + h.quantity * (prices[h.assetId] ?? 0),
        cashBalance,
      ),
    [holdings, prices, cashBalance],
  );
  const rows = useMemo(() => {
    const rivals = leaderboard.data ?? [];
    return [
      ...rivals,
      {
        userId: user?.id ?? "me",
        name: `${user?.name ?? "You"} (you)`,
        portfolioValue: myValue,
        cashBalance,
      },
    ].sort((a, b) => b.portfolioValue - a.portfolioValue);
  }, [leaderboard.data, user, myValue, cashBalance]);
  return (
    <section>
      <h1 className="text-2xl font-bold">Leaderboard</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Rival desks are fetched from the server; your row updates with every tick.
      </p>

      <div className="mt-6 overflow-hidden rounded-xl border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-surface text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-4 py-3 text-left font-medium">#</th>
              <th className="px-4 py-3 text-left font-medium">Trader</th>
              <th className="px-4 py-3 text-right font-medium">Portfolio value</th>
              <th className="px-4 py-3 text-right font-medium">Cash</th>
            </tr>
          </thead>
          <tbody>
            {leaderboard.isPending && (
              <tr>
                <td colSpan={4} className="px-4 py-10 text-center text-muted-foreground">
                  Loading desks…
                </td>
              </tr>
            )}
            {rows.map((row, index) => (
              <tr key={row.userId} className="border-b border-border">
                <td className="tabular px-4 py-3 text-muted-foreground">{index + 1}</td>
                <td className="px-4 py-3 font-medium">{row.name}</td>
                <td className="tabular px-4 py-3 text-right">{formatMoney(row.portfolioValue)}</td>
                <td className="tabular px-4 py-3 text-right text-muted-foreground">
                  {formatMoney(row.cashBalance)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="mt-10 text-lg font-semibold">Recent market trades</h2>
      <ul className="mt-3 space-y-2">
        {history.isPending && <li className="text-sm text-muted-foreground">Loading history…</li>}
        {(history.data ?? []).map((trade) => (
          <li
            key={trade.id}
            className="tabular flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-card px-4 py-2 text-sm"
          >
            <span className="font-medium">{trade.userName}</span>
            <span className={trade.type === "buy" ? "text-gain" : "text-loss"}>
              {trade.type.toUpperCase()}
            </span>
            <span>
              {trade.quantity} {ASSET_BY_ID[trade.symbol.toLowerCase()]?.symbol ?? trade.symbol}
            </span>
            <span>{formatMoney(trade.price)}</span>
            <span className="text-muted-foreground">
              {new Date(trade.timestamp).toLocaleString()}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
