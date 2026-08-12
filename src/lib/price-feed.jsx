import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { SEED_ASSETS } from "./assets";
const PriceFeedContext = createContext(null);
const TICK_MS = 1200;
const seedPrices = Object.fromEntries(SEED_ASSETS.map((a) => [a.id, a.price]));
/**
 * usePriceFeedProvider owns the single simulated tick loop for the whole app.
 * The interval is created once and cleaned up on unmount — a leaked interval
 * would compound tick rates and send prices haywire.
 */
function usePriceFeedProvider() {
  const [prices, setPrices] = useState(seedPrices);
  const [tick, setTick] = useState(0);
  const historyRef = useRef(Object.fromEntries(SEED_ASSETS.map((a) => [a.id, [a.price]])));
  useEffect(() => {
    const id = setInterval(() => {
      setPrices((prev) => {
        const next = {};
        for (const asset of SEED_ASSETS) {
          const current = prev[asset.id] ?? asset.price;
          const drift = (Math.random() - 0.5) * asset.volatility;
          const value = Math.max(0.01, Number((current + drift).toFixed(2)));
          next[asset.id] = value;
          const series = historyRef.current[asset.id] ?? [];
          historyRef.current[asset.id] = [...series, value].slice(-60);
        }
        return next;
      });
      setTick((t) => t + 1);
    }, TICK_MS);
    return () => clearInterval(id);
  }, []);
  return useMemo(() => ({ prices, tick, history: historyRef.current }), [prices, tick]);
}
export function PriceFeedProvider({ children }) {
  const value = usePriceFeedProvider();
  return <PriceFeedContext.Provider value={value}>{children}</PriceFeedContext.Provider>;
}
export function usePriceFeed() {
  const ctx = useContext(PriceFeedContext);
  if (!ctx) throw new Error("usePriceFeed must be used inside <PriceFeedProvider>");
  return ctx;
}
/** Flash direction for one asset, tracked with a ref so it costs no extra render. */
export function usePriceDirection(assetId) {
  const { prices } = usePriceFeed();
  const price = prices[assetId] ?? 0;
  const prevRef = useRef(price);
  const directionRef = useRef("flat");
  if (prevRef.current !== price) {
    directionRef.current = price > prevRef.current ? "up" : "down";
    prevRef.current = price;
  }
  return { price, direction: directionRef.current };
}
