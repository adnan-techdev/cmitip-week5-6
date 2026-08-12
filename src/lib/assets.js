/** Seed prices — the feed simulates movement from here (see usePriceFeed). */
export const SEED_ASSETS = [
  { id: "btc", symbol: "BTC", name: "Bitcoin", price: 67420.5, volatility: 260 },
  { id: "eth", symbol: "ETH", name: "Ethereum", price: 3480.25, volatility: 22 },
  { id: "sol", symbol: "SOL", name: "Solana", price: 172.4, volatility: 2.4 },
  { id: "aapl", symbol: "AAPL", name: "Apple Inc.", price: 214.8, volatility: 1.1 },
  { id: "nvda", symbol: "NVDA", name: "NVIDIA Corp.", price: 128.6, volatility: 1.8 },
  { id: "tsla", symbol: "TSLA", name: "Tesla Inc.", price: 246.15, volatility: 2.9 },
  { id: "msft", symbol: "MSFT", name: "Microsoft", price: 438.9, volatility: 1.6 },
  { id: "amzn", symbol: "AMZN", name: "Amazon", price: 186.3, volatility: 1.3 },
];
export const ASSET_BY_ID = Object.fromEntries(SEED_ASSETS.map((a) => [a.id, a]));
export const formatMoney = (value) =>
  value.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
