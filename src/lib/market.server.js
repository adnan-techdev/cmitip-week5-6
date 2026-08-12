const RIVALS = [
  { userId: "u-nova", name: "Nova Quant", portfolioValue: 148920.44, cashBalance: 12040.1 },
  { userId: "u-atlas", name: "Atlas Fund", portfolioValue: 131500.9, cashBalance: 44210.5 },
  { userId: "u-mika", name: "Mika Tran", portfolioValue: 112340.18, cashBalance: 8930.75 },
  { userId: "u-orion", name: "Orion Desk", portfolioValue: 98120.6, cashBalance: 51230.0 },
  { userId: "u-kite", name: "Kite Capital", portfolioValue: 87455.32, cashBalance: 2210.9 },
];
const SEED_HISTORY = [
  {
    id: "t1",
    userName: "Nova Quant",
    symbol: "BTC",
    type: "buy",
    quantity: 0.5,
    price: 66120.2,
    timestamp: "2026-08-09T09:12:00.000Z",
  },
  {
    id: "t2",
    userName: "Atlas Fund",
    symbol: "NVDA",
    type: "sell",
    quantity: 120,
    price: 131.4,
    timestamp: "2026-08-09T11:41:00.000Z",
  },
  {
    id: "t3",
    userName: "Mika Tran",
    symbol: "ETH",
    type: "buy",
    quantity: 4,
    price: 3402.8,
    timestamp: "2026-08-09T14:05:00.000Z",
  },
  {
    id: "t4",
    userName: "Orion Desk",
    symbol: "TSLA",
    type: "buy",
    quantity: 60,
    price: 240.15,
    timestamp: "2026-08-10T08:22:00.000Z",
  },
  {
    id: "t5",
    userName: "Kite Capital",
    symbol: "SOL",
    type: "sell",
    quantity: 300,
    price: 176.9,
    timestamp: "2026-08-10T10:03:00.000Z",
  },
];
export async function readLeaderboard() {
  return RIVALS.slice().sort((a, b) => b.portfolioValue - a.portfolioValue);
}
export async function readTradeHistory() {
  return SEED_HISTORY.slice().sort((a, b) => b.timestamp.localeCompare(a.timestamp));
}
