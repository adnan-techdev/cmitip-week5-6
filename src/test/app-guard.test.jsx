import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
const navigateSpy = vi.fn();
vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (options) => ({ options }),
  Link: ({ children }) => <a href="#">{children}</a>,
  Outlet: () => <div>protected content</div>,
  useRouterState: () => "/app/portfolio",
  Navigate: (props) => {
    navigateSpy(props);
    return <div>redirecting</div>;
  },
}));
const authState = {
  user: { id: "u-ada", name: "Ada" },
  isAuthenticated: false,
  ready: true,
  login: vi.fn(),
  logout: vi.fn(),
};
vi.mock("@/lib/auth", () => ({ useAuth: () => authState }));
vi.mock("@/lib/portfolio", () => ({ usePortfolio: () => ({ cashBalance: 100000 }) }));
const { Route } = await import("../routes/app");
const AppLayout = Route.options.component;
describe("protected /app routes", () => {
  beforeEach(() => {
    navigateSpy.mockClear();
  });
  it("redirects to /login with the requested URL when logged out", () => {
    authState.isAuthenticated = false;
    render(<AppLayout />);
    expect(screen.getByText("redirecting")).toBeInTheDocument();
    expect(navigateSpy).toHaveBeenCalledWith(
      expect.objectContaining({ to: "/login", search: { redirect: "/app/portfolio" } }),
    );
  });
  it("renders the protected outlet once authenticated", () => {
    authState.isAuthenticated = true;
    render(<AppLayout />);
    expect(screen.getByText("protected content")).toBeInTheDocument();
    expect(navigateSpy).not.toHaveBeenCalled();
  });
});
