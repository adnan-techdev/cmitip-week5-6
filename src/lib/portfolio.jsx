import { createContext, useCallback, useContext, useMemo, useReducer } from "react";
export const STARTING_CASH = 100_000;
export const initialPortfolio = {
  cashBalance: STARTING_CASH,
  holdings: {},
  trades: [],
};
function makeTrade(a) {
  return {
    id: `${a.type}-${a.assetId}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    assetId: a.assetId,
    type: a.type,
    quantity: a.quantity,
    price: a.price,
    timestamp: new Date().toISOString(),
  };
}
export function portfolioReducer(state, action) {
  switch (action.type) {
    case "buy": {
      const cost = action.quantity * action.price;
      if (action.quantity <= 0 || cost > state.cashBalance) return state;
      const existing = state.holdings[action.assetId];
      const quantity = (existing?.quantity ?? 0) + action.quantity;
      const avgCost = existing
        ? (existing.avgCost * existing.quantity + cost) / quantity
        : action.price;
      return {
        cashBalance: state.cashBalance - cost,
        holdings: {
          ...state.holdings,
          [action.assetId]: { assetId: action.assetId, quantity, avgCost },
        },
        trades: [makeTrade(action), ...state.trades],
      };
    }
    case "sell": {
      const existing = state.holdings[action.assetId];
      if (action.quantity <= 0 || !existing || action.quantity > existing.quantity) return state;
      const holdings = { ...state.holdings };
      const remaining = existing.quantity - action.quantity;
      if (remaining <= 0) delete holdings[action.assetId];
      else holdings[action.assetId] = { ...existing, quantity: remaining };
      return {
        cashBalance: state.cashBalance + action.quantity * action.price,
        holdings,
        trades: [makeTrade(action), ...state.trades],
      };
    }
    case "reset":
      return initialPortfolio;
    default:
      return state;
  }
}
const PortfolioContext = createContext(null);
export function PortfolioProvider({ children }) {
  const [state, dispatch] = useReducer(portfolioReducer, initialPortfolio);
  const buy = useCallback(
    (assetId, quantity, price) => {
      if (quantity <= 0) return { ok: false, error: "Quantity must be greater than zero." };
      if (quantity * price > state.cashBalance)
        return { ok: false, error: "Not enough cash for this order." };
      dispatch({ type: "buy", assetId, quantity, price });
      return { ok: true };
    },
    [state.cashBalance],
  );
  const sell = useCallback(
    (assetId, quantity, price) => {
      const held = state.holdings[assetId]?.quantity ?? 0;
      if (quantity <= 0) return { ok: false, error: "Quantity must be greater than zero." };
      if (quantity > held) return { ok: false, error: `You only hold ${held} units.` };
      dispatch({ type: "sell", assetId, quantity, price });
      return { ok: true };
    },
    [state.holdings],
  );
  const reset = useCallback(() => dispatch({ type: "reset" }), []);
  const value = useMemo(() => ({ ...state, buy, sell, reset }), [state, buy, sell, reset]);
  return <PortfolioContext.Provider value={value}>{children}</PortfolioContext.Provider>;
}
export function usePortfolio() {
  const ctx = useContext(PortfolioContext);
  if (!ctx) throw new Error("usePortfolio must be used inside <PortfolioProvider>");
  return ctx;
}
