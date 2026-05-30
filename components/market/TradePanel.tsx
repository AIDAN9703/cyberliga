"use client";

import { useState } from "react";
import { useMarket } from "./MarketProvider";
import { formatCoins, microToCoins } from "@/lib/market";

export function TradePanel({ marketId, assetLabel }: { marketId: string; assetLabel: string }) {
  const mkt = useMarket();
  const [qty, setQty] = useState(10);
  const [side, setSide] = useState<"BUY" | "SELL">("BUY");
  const [flash, setFlash] = useState<{ ok: boolean; msg: string } | null>(null);

  const q = BigInt(Math.max(0, Math.floor(qty)));
  const spot = mkt.spotOf(marketId);
  const holding = mkt.holdings[marketId];
  const held = holding?.qty ?? 0n;
  const cost = side === "BUY" ? mkt.quoteBuy(marketId, q) : mkt.quoteSell(marketId, q);
  const posValue = mkt.positionValue(marketId);
  const pnl = holding ? posValue - holding.avgCost : 0n;
  const pnlPct = holding && holding.avgCost > 0n ? (Number(pnl) / Number(holding.avgCost)) * 100 : 0;

  const submit = () => {
    const res = side === "BUY" ? mkt.buy(marketId, q) : mkt.sell(marketId, q);
    setFlash({ ok: res.ok, msg: res.ok ? `${side === "BUY" ? "Bought" : "Sold"} ${qty} shares` : res.msg ?? "Error" });
    setTimeout(() => setFlash(null), 2200);
  };

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="chip text-muted">Share price</div>
          <div className="font-display text-4xl gold-text tabular-nums leading-none mt-1">
            {microToCoins(spot).toFixed(2)} <span className="text-xl">◎</span>
          </div>
        </div>
        {held > 0n && (
          <div className="text-right">
            <div className="chip text-muted">You hold</div>
            <div className="font-display text-2xl">{held.toString()}</div>
            <div className={`text-xs font-bold ${pnl >= 0n ? "text-pitch" : "text-magenta"}`}>
              {pnl >= 0n ? "+" : ""}{formatCoins(pnl)}◎ ({pnlPct >= 0 ? "+" : ""}{pnlPct.toFixed(1)}%)
            </div>
          </div>
        )}
      </div>

      {/* side toggle */}
      <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-ink-2 mb-4">
        <button
          onClick={() => setSide("BUY")}
          className={`py-2 rounded-lg font-bold text-sm transition-colors ${side === "BUY" ? "bg-pitch text-[#04130b]" : "text-muted"}`}
        >
          Buy
        </button>
        <button
          onClick={() => setSide("SELL")}
          className={`py-2 rounded-lg font-bold text-sm transition-colors ${side === "SELL" ? "bg-magenta text-white" : "text-muted"}`}
        >
          Sell
        </button>
      </div>

      {/* qty */}
      <div className="flex items-center gap-2 mb-3">
        <button className="btn btn-ghost w-10 px-0" onClick={() => setQty((x) => Math.max(1, x - 1))}>−</button>
        <input
          type="number"
          value={qty}
          min={1}
          onChange={(e) => setQty(Math.max(1, Math.floor(Number(e.target.value) || 1)))}
          className="flex-1 bg-ink-2 border border-line rounded-lg px-3 py-2 text-center font-display text-2xl tabular-nums outline-none focus:border-pitch"
        />
        <button className="btn btn-ghost w-10 px-0" onClick={() => setQty((x) => x + 1)}>+</button>
      </div>
      <div className="flex gap-1.5 mb-4">
        {[1, 10, 50, 100].map((n) => (
          <button key={n} onClick={() => setQty(n)} className="flex-1 py-1.5 rounded-lg bg-ink-2 border border-line text-xs font-semibold hover:border-pitch/50 transition-colors">
            {n}
          </button>
        ))}
        {side === "SELL" && held > 0n && (
          <button onClick={() => setQty(Number(held))} className="flex-1 py-1.5 rounded-lg bg-ink-2 border border-line text-xs font-semibold hover:border-magenta/50">
            All
          </button>
        )}
      </div>

      <div className="flex items-center justify-between text-sm mb-3 px-1">
        <span className="text-muted">{side === "BUY" ? "Total cost" : "You receive"}</span>
        <span className="font-display text-xl tabular-nums">{formatCoins(cost)} ◎</span>
      </div>

      <button
        onClick={submit}
        disabled={!mkt.ready || q <= 0n}
        className={`btn w-full justify-center text-base ${side === "BUY" ? "btn-primary" : "bg-magenta text-white"}`}
      >
        {side === "BUY" ? `Buy ${qty} × ${assetLabel}` : `Sell ${qty} shares`}
      </button>

      <div className="flex items-center justify-between text-xs text-muted mt-3 px-1">
        <span>Balance</span>
        <span className="tabular-nums">{formatCoins(mkt.balance)} ◎</span>
      </div>

      {flash && (
        <div className={`mt-3 text-center text-sm rounded-lg py-2 ${flash.ok ? "bg-pitch/15 text-pitch" : "bg-magenta/15 text-magenta"}`}>
          {flash.msg}
        </div>
      )}
    </div>
  );
}
