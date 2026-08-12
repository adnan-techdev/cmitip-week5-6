import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Activity, BellRing, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Trading Simulator — Live Practice Terminal" },
      {
        name: "description",
        content:
          "Trade simulated stocks and crypto with a live ticker, real-time portfolio P&L, price alerts and a global leaderboard.",
      },
      { property: "og:title", content: "Trading Simulator — Live Practice Terminal" },
      {
        property: "og:description",
        content: "Simulated market terminal: live ticker, portfolio P&L, alerts and leaderboard.",
      },
    ],
  }),
  component: Landing,
});
const features = [
  {
    icon: Activity,
    title: "Live ticker",
    body: "Eight assets tick continuously with green/red flashes.",
  },
  { icon: BellRing, title: "Price alerts", body: "Set thresholds; alerts fire from any page." },
  { icon: Trophy, title: "Leaderboard", body: "Compare your portfolio against rival desks." },
];
function Landing() {
  return (
    <main className="mx-auto flex min-h-screen max-w-4xl flex-col justify-center px-6 py-20">
      <p className="tabular text-sm uppercase tracking-[0.3em] text-primary">Paper trading</p>
      <h1 className="mt-4 text-5xl font-bold leading-tight sm:text-6xl">Trading Simulator</h1>
      <p className="mt-5 max-w-xl text-lg text-muted-foreground">
        A simulated market terminal. Start with{" "}
        <span className="tabular text-foreground">$100,000</span> in paper cash, trade eight assets
        against a live price feed, and watch your P&amp;L move tick by tick.
      </p>
      <div className="mt-8">
        <Button asChild size="lg">
          <Link to="/login" search={{ redirect: undefined }}>
            Enter the terminal <ArrowRight className="ml-2 size-4" />
          </Link>
        </Button>
      </div>

      <div className="mt-16 grid gap-4 sm:grid-cols-3">
        {features.map(({ icon: Icon, title, body }) => (
          <div key={title} className="rounded-lg border border-border bg-card p-5">
            <Icon className="size-5 text-primary" />
            <h2 className="mt-3 font-semibold">{title}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{body}</p>
          </div>
        ))}
      </div>
    </main>
  );
}
