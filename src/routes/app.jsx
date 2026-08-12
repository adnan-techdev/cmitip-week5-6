import { useRef } from "react";
import { createFileRoute, Link, Outlet, useRouterState, Navigate } from "@tanstack/react-router";
import { LineChart, LogOut, PieChart, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { usePortfolio } from "@/lib/portfolio";
import { formatMoney } from "@/lib/assets";
export const Route = createFileRoute("/app")({
  ssr: false,
  component: AppLayout,
});
const nav = [
  { to: "/app/market", label: "Market", icon: LineChart },
  { to: "/app/portfolio", label: "Portfolio", icon: PieChart },
  { to: "/app/leaderboard", label: "Leaderboard", icon: Trophy },
];
function AppLayout() {
  const { user, isAuthenticated, ready, logout } = useAuth();
  const { cashBalance } = usePortfolio();
  const href = useRouterState({ select: (s) => s.location.href });
  // Capture the originally requested URL once; later router updates (including
  // the redirect itself) must not overwrite the redirect-back target.
  const requestedRef = useRef(href);
  const redirectTo = requestedRef.current.startsWith("/app") ? requestedRef.current : "/app/market";
  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-muted-foreground">
        Connecting to the market…
      </div>
    );
  }
  if (!isAuthenticated) {
    return <Navigate to="/login" search={{ redirect: redirectTo }} replace />;
  }
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b border-border bg-surface/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-6 py-3">
          <Link to="/app/market" className="tabular text-sm font-bold tracking-widest text-primary">
            TRADESIM
          </Link>
          <nav className="flex items-center gap-1">
            {nav.map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                className="inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground data-[status=active]:bg-secondary data-[status=active]:text-foreground"
              >
                <Icon className="size-4" />
                {label}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-4">
            <div className="text-right">
              <p className="text-[11px] uppercase tracking-wider text-muted-foreground">Cash</p>
              <p className="tabular text-sm font-semibold">{formatMoney(cashBalance)}</p>
            </div>
            <span className="hidden text-sm text-muted-foreground sm:inline">{user?.name}</span>
            <Button variant="ghost" size="icon" aria-label="Sign out" onClick={logout}>
              <LogOut className="size-4" />
            </Button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-8">
        <Outlet />
      </main>
    </div>
  );
}
