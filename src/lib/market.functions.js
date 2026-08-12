import { createServerFn } from "@tanstack/react-start";
import { readLeaderboard, readTradeHistory } from "./market.server";
export const getLeaderboard = createServerFn({ method: "GET" }).handler(async () => {
  return readLeaderboard();
});
export const getTradeHistory = createServerFn({ method: "GET" }).handler(async () => {
  return readTradeHistory();
});
