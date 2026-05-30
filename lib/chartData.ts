import { microToCoins } from "./market";
import { fmtDate } from "./format";
import type { Market } from "./types";

export function marketSeries(market: Market): { points: number[]; labels: string[]; change: number } {
  const points = market.history.map((h) => microToCoins(h.price));
  const labels = market.history.map((h) => fmtDate(h.t));
  const first = points[0] ?? 1;
  const last = points[points.length - 1] ?? first;
  const change = first ? ((last - first) / first) * 100 : 0;
  return { points, labels, change };
}
