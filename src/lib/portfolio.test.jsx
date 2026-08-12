import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import {
  PortfolioProvider,
  portfolioReducer,
  initialPortfolio,
  usePortfolio,
} from "@/lib/portfolio";
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
describe("portfolioReducer", () => {
  it("rejects buys beyond the cash balance", () => {
    const next = portfolioReducer(initialPortfolio, {
      type: "buy",
      assetId: "btc",
      quantity: 100,
      price: 60000,
    });
    expect(next).toBe(initialPortfolio);
  });
  it("rejects sells beyond the held quantity", () => {
    const bought = portfolioReducer(initialPortfolio, {
      type: "buy",
      assetId: "eth",
      quantity: 2,
      price: 1000,
    });
    const next = portfolioReducer(bought, {
      type: "sell",
      assetId: "eth",
      quantity: 5,
      price: 1000,
    });
    expect(next).toBe(bought);
  });
  it("updates cash and holdings on a valid round trip", () => {
    const bought = portfolioReducer(initialPortfolio, {
      type: "buy",
      assetId: "sol",
      quantity: 10,
      price: 100,
    });
    expect(bought.cashBalance).toBe(99_000);
    expect(bought.holdings["sol"]?.quantity).toBe(10);
    const sold = portfolioReducer(bought, {
      type: "sell",
      assetId: "sol",
      quantity: 10,
      price: 120,
    });
    expect(sold.cashBalance).toBe(100_200);
    expect(sold.holdings["sol"]).toBeUndefined();
    expect(sold.trades).toHaveLength(2);
  });
});
function TradeForm() {
  const { buy, sell, cashBalance, holdings } = usePortfolio();
  const [quantity, setQuantity] = useState("1");
  const [error, setError] = useState("");
  const submit = (kind) => {
    const action = kind === "buy" ? buy : sell;
    const result = action("btc", Number(quantity), 50_000);
    setError(result.ok ? "" : result.error);
  };
  return (
    <div>
      <input aria-label="quantity" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
      <button onClick={() => submit("buy")}>Buy</button>
      <button onClick={() => submit("sell")}>Sell</button>
      <p data-testid="cash">{cashBalance}</p>
      <p data-testid="held">{holdings["btc"]?.quantity ?? 0}</p>
      <p role="alert">{error}</p>
    </div>
  );
}
describe("buy/sell form", () => {
  it("blocks orders above the cash balance", async () => {
    const user = userEvent.setup();
    render(
      <PortfolioProvider>
        <TradeForm />
      </PortfolioProvider>,
    );
    await user.clear(screen.getByLabelText("quantity"));
    await user.type(screen.getByLabelText("quantity"), "5");
    await user.click(screen.getByRole("button", { name: "Buy" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Not enough cash");
    expect(screen.getByTestId("cash")).toHaveTextContent("100000");
  });
  it("blocks sells beyond the held quantity and settles valid orders", async () => {
    const user = userEvent.setup();
    render(
      <PortfolioProvider>
        <TradeForm />
      </PortfolioProvider>,
    );
    await user.click(screen.getByRole("button", { name: "Sell" }));
    expect(screen.getByRole("alert")).toHaveTextContent("You only hold 0 units.");
    await user.click(screen.getByRole("button", { name: "Buy" }));
    expect(screen.getByTestId("held")).toHaveTextContent("1");
    expect(screen.getByTestId("cash")).toHaveTextContent("50000");
    await user.click(screen.getByRole("button", { name: "Sell" }));
    expect(screen.getByTestId("held")).toHaveTextContent("0");
  });
});
