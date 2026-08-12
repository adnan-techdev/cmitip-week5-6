import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { toast } from "sonner";
import { ASSET_BY_ID, formatMoney } from "./assets";
import { usePriceFeed } from "./price-feed";
const AlertsContext = createContext(null);
/**
 * Alerts live above the router so they keep watching the feed while the user
 * is on any page.
 */
export function AlertsProvider({ children }) {
  const [alerts, setAlerts] = useState([]);
  const { prices } = usePriceFeed();
  const firedRef = useRef(new Set());
  useEffect(() => {
    setAlerts((prev) => {
      let changed = false;
      const next = prev.map((alert) => {
        if (alert.triggered) return alert;
        const price = prices[alert.assetId];
        if (price === undefined) return alert;
        const crossed =
          alert.direction === "above" ? price >= alert.threshold : price <= alert.threshold;
        if (!crossed) return alert;
        if (!firedRef.current.has(alert.id)) {
          firedRef.current.add(alert.id);
          toast.success(`${ASSET_BY_ID[alert.assetId]?.symbol ?? alert.assetId} alert`, {
            description: `Price ${alert.direction} ${formatMoney(alert.threshold)} — now ${formatMoney(price)}`,
          });
        }
        changed = true;
        return { ...alert, triggered: true };
      });
      return changed ? next : prev;
    });
  }, [prices]);
  const addAlert = useCallback((assetId, threshold, direction) => {
    setAlerts((prev) => [
      {
        id: `${assetId}-${threshold}-${direction}-${Date.now()}`,
        assetId,
        threshold,
        direction,
        triggered: false,
      },
      ...prev,
    ]);
  }, []);
  const removeAlert = useCallback((id) => {
    setAlerts((prev) => prev.filter((a) => a.id !== id));
  }, []);
  const value = useMemo(() => ({ alerts, addAlert, removeAlert }), [alerts, addAlert, removeAlert]);
  return <AlertsContext.Provider value={value}>{children}</AlertsContext.Provider>;
}
export function useAlerts() {
  const ctx = useContext(AlertsContext);
  if (!ctx) throw new Error("useAlerts must be used inside <AlertsProvider>");
  return ctx;
}
/** Watches a single threshold for one asset and reports whether it has crossed. */
export function usePriceAlert(assetId, threshold) {
  const { prices } = usePriceFeed();
  const price = prices[assetId];
  return threshold === null || price === undefined
    ? { crossed: false, price }
    : { crossed: price >= threshold, price };
}
