"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { getLeague } from "@/lib/league";
import { buyCost, sellProceeds, spotPrice, MICRO } from "@/lib/market";

const STARTING_GRANT = 25_000n * MICRO;
const DAILY_EARN = 1_000n * MICRO;
const MAX_TRADE = 5_000n; // shares per trade

interface Holding {
  qty: bigint;
  avgCost: bigint; // total micro-coins spent on current position
}

export interface UserTrade {
  id: string;
  marketId: string;
  side: "BUY" | "SELL";
  qty: bigint;
  value: bigint;
  pricePer: bigint;
  at: number;
}

interface MarketState {
  ready: boolean;
  balance: bigint;
  holdings: Record<string, Holding>;
  trades: UserTrade[];
  follows: Record<string, true>;
  lastClaim: number;
}

interface MarketApi extends MarketState {
  supplyOf: (marketId: string) => bigint;
  spotOf: (marketId: string) => bigint;
  quoteBuy: (marketId: string, qty: bigint) => bigint;
  quoteSell: (marketId: string, qty: bigint) => bigint;
  buy: (marketId: string, qty: bigint) => { ok: boolean; msg?: string };
  sell: (marketId: string, qty: bigint) => { ok: boolean; msg?: string };
  positionValue: (marketId: string) => bigint;
  portfolioValue: () => bigint;
  toggleFollow: (key: string) => void;
  claimDaily: () => boolean;
  reset: () => void;
  maxTrade: bigint;
}

const Ctx = createContext<MarketApi | null>(null);
const KEY = "cyberliga.wallet.v1";

function reviver(_k: string, v: unknown) {
  if (typeof v === "string" && /^\d+n$/.test(v)) return BigInt(v.slice(0, -1));
  return v;
}
function replacer(_k: string, v: unknown) {
  return typeof v === "bigint" ? v.toString() + "n" : v;
}

const initial: MarketState = {
  ready: false,
  balance: STARTING_GRANT,
  holdings: {},
  trades: [],
  follows: {},
  lastClaim: 0,
};

export function MarketProvider({ children }: { children: React.ReactNode }) {
  const league = getLeague();
  const [state, setState] = useState<MarketState>(initial);

  // hydrate from localStorage after mount (avoids SSR mismatch)
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw, reviver) as MarketState;
        setState({ ...parsed, ready: true });
        return;
      }
    } catch {
      /* ignore */
    }
    setState((s) => ({ ...s, ready: true }));
  }, []);

  // persist
  useEffect(() => {
    if (!state.ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(state, replacer));
    } catch {
      /* ignore */
    }
  }, [state]);

  const baseSupply = useCallback(
    (marketId: string) => league.markets[marketId]?.supply ?? 0n,
    [league]
  );

  const supplyOf = useCallback(
    (marketId: string) => {
      const held = state.holdings[marketId]?.qty ?? 0n;
      return baseSupply(marketId) + held;
    },
    [state.holdings, baseSupply]
  );

  const curve = useCallback(
    (marketId: string) => {
      const m = league.markets[marketId];
      return { p0: m.p0, k: m.k };
    },
    [league]
  );

  const spotOf = useCallback(
    (marketId: string) => {
      const { p0, k } = curve(marketId);
      return spotPrice(supplyOf(marketId), p0, k);
    },
    [curve, supplyOf]
  );

  const quoteBuy = useCallback(
    (marketId: string, qty: bigint) => {
      const { p0, k } = curve(marketId);
      return buyCost(supplyOf(marketId), qty, p0, k);
    },
    [curve, supplyOf]
  );

  const quoteSell = useCallback(
    (marketId: string, qty: bigint) => {
      const { p0, k } = curve(marketId);
      return sellProceeds(supplyOf(marketId), qty, p0, k);
    },
    [curve, supplyOf]
  );

  const buy = useCallback(
    (marketId: string, qty: bigint) => {
      if (qty <= 0n) return { ok: false, msg: "Quantity must be positive" };
      if (qty > MAX_TRADE) return { ok: false, msg: `Max ${MAX_TRADE} shares per trade` };
      let result = { ok: true } as { ok: boolean; msg?: string };
      setState((s) => {
        const { p0, k } = curve(marketId);
        const supply = baseSupply(marketId) + (s.holdings[marketId]?.qty ?? 0n);
        const cost = buyCost(supply, qty, p0, k);
        if (cost > s.balance) {
          result = { ok: false, msg: "Not enough Coins" };
          return s;
        }
        const prev = s.holdings[marketId] ?? { qty: 0n, avgCost: 0n };
        const holdings = {
          ...s.holdings,
          [marketId]: { qty: prev.qty + qty, avgCost: prev.avgCost + cost },
        };
        const trade: UserTrade = {
          id: `t${s.trades.length}-${Date.now()}`,
          marketId,
          side: "BUY",
          qty,
          value: cost,
          pricePer: cost / qty,
          at: Date.now(),
        };
        return { ...s, balance: s.balance - cost, holdings, trades: [trade, ...s.trades] };
      });
      return result;
    },
    [curve, baseSupply]
  );

  const sell = useCallback(
    (marketId: string, qty: bigint) => {
      if (qty <= 0n) return { ok: false, msg: "Quantity must be positive" };
      let result = { ok: true } as { ok: boolean; msg?: string };
      setState((s) => {
        const prev = s.holdings[marketId];
        if (!prev || prev.qty < qty) {
          result = { ok: false, msg: "You don't hold that many" };
          return s;
        }
        const { p0, k } = curve(marketId);
        const supply = baseSupply(marketId) + prev.qty;
        const proceeds = sellProceeds(supply, qty, p0, k);
        // reduce avgCost proportionally
        const costShare = (prev.avgCost * qty) / prev.qty;
        const newQty = prev.qty - qty;
        const holdings = { ...s.holdings };
        if (newQty === 0n) delete holdings[marketId];
        else holdings[marketId] = { qty: newQty, avgCost: prev.avgCost - costShare };
        const trade: UserTrade = {
          id: `t${s.trades.length}-${Date.now()}`,
          marketId,
          side: "SELL",
          qty,
          value: proceeds,
          pricePer: proceeds / qty,
          at: Date.now(),
        };
        return { ...s, balance: s.balance + proceeds, holdings, trades: [trade, ...s.trades] };
      });
      return result;
    },
    [curve, baseSupply]
  );

  const positionValue = useCallback(
    (marketId: string) => {
      const h = state.holdings[marketId];
      if (!h || h.qty === 0n) return 0n;
      const { p0, k } = curve(marketId);
      const supply = baseSupply(marketId) + h.qty;
      return sellProceeds(supply, h.qty, p0, k);
    },
    [state.holdings, curve, baseSupply]
  );

  const portfolioValue = useCallback(() => {
    let total = state.balance;
    for (const id of Object.keys(state.holdings)) total += positionValue(id);
    return total;
  }, [state.balance, state.holdings, positionValue]);

  const toggleFollow = useCallback((key: string) => {
    setState((s) => {
      const follows = { ...s.follows };
      if (follows[key]) delete follows[key];
      else follows[key] = true;
      return { ...s, follows };
    });
  }, []);

  const claimDaily = useCallback(() => {
    let ok = false;
    setState((s) => {
      if (Date.now() - s.lastClaim < 60_000) return s; // demo: 60s cooldown
      ok = true;
      return { ...s, balance: s.balance + DAILY_EARN, lastClaim: Date.now() };
    });
    return ok;
  }, []);

  const reset = useCallback(() => setState({ ...initial, ready: true }), []);

  const api = useMemo<MarketApi>(
    () => ({
      ...state,
      supplyOf,
      spotOf,
      quoteBuy,
      quoteSell,
      buy,
      sell,
      positionValue,
      portfolioValue,
      toggleFollow,
      claimDaily,
      reset,
      maxTrade: MAX_TRADE,
    }),
    [state, supplyOf, spotOf, quoteBuy, quoteSell, buy, sell, positionValue, portfolioValue, toggleFollow, claimDaily, reset]
  );

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useMarket(): MarketApi {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useMarket must be used within MarketProvider");
  return ctx;
}
