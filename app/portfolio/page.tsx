"use client";

import Link from "next/link";
import { getLeague } from "@/lib/league";
import { useMarket } from "@/components/market/MarketProvider";
import { Crest } from "@/components/Crest";
import { formatCoins, microToCoins, MICRO } from "@/lib/market";
import { fmtDateTime } from "@/lib/format";

const START = 25_000n * MICRO;

export default function PortfolioPage() {
  const league = getLeague();
  const mkt = useMarket();

  const assetOf = (marketId: string) => {
    const m = league.markets[marketId];
    if (!m) return null;
    if (m.assetType === "TEAM" && m.teamId) {
      const t = league.teams[m.teamId];
      return { name: t.name, sub: t.lore.fanbaseName, href: `/team/${t.id}`, nationId: t.id, label: t.shortName };
    }
    if (m.assetType === "PLAYER" && m.playerId) {
      const p = league.players[m.playerId];
      return { name: p.name, sub: `${p.position} · ${league.teams[p.teamId].name}`, href: `/player/${p.id}`, nationId: p.teamId, label: p.name.split(" ")[0] };
    }
    return null;
  };

  const holdingIds = Object.keys(mkt.holdings).filter((id) => mkt.holdings[id].qty > 0n);
  const total = mkt.portfolioValue();
  const totalPnl = total - START;
  const totalPnlPct = (Number(totalPnl) / Number(START)) * 100;

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-5 py-8">
      <div className="flex items-end justify-between flex-wrap gap-4 mb-6">
        <div>
          <span className="chip text-cyan">Your locker</span>
          <h1 className="font-display text-5xl sm:text-6xl mt-2">PORTFOLIO</h1>
        </div>
        <div className="flex gap-2">
          <button onClick={() => mkt.claimDaily()} className="btn btn-primary">🎁 Claim daily +1,000◎</button>
          <button onClick={() => { if (confirm("Reset your wallet to the starting 25,000◎?")) mkt.reset(); }} className="btn btn-ghost">Reset</button>
        </div>
      </div>

      {/* summary */}
      <div className="grid sm:grid-cols-3 gap-4 mb-8">
        <Summary label="Total value" value={`${formatCoins(total)} ◎`} accent />
        <Summary label="Cash balance" value={`${formatCoins(mkt.balance)} ◎`} />
        <Summary
          label="All-time P/L"
          value={`${totalPnl >= 0n ? "+" : ""}${formatCoins(totalPnl)} ◎`}
          sub={`${totalPnlPct >= 0 ? "+" : ""}${totalPnlPct.toFixed(2)}%`}
          good={totalPnl >= 0n}
        />
      </div>

      {/* holdings */}
      <h2 className="font-display text-3xl mb-3">Holdings</h2>
      {!mkt.ready ? (
        <div className="card p-10 text-center text-muted">Loading wallet…</div>
      ) : holdingIds.length === 0 ? (
        <div className="card p-10 text-center">
          <p className="text-muted mb-4">You haven&apos;t backed anyone yet. The market is waiting.</p>
          <Link href="/market" className="btn btn-primary">Explore the market →</Link>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-muted chip border-b border-line">
                <th className="py-3 px-4">Asset</th>
                <th className="py-3 px-2 text-right">Shares</th>
                <th className="py-3 px-2 text-right hidden sm:table-cell">Avg cost</th>
                <th className="py-3 px-2 text-right">Value</th>
                <th className="py-3 px-4 text-right">P/L</th>
              </tr>
            </thead>
            <tbody>
              {holdingIds.map((id) => {
                const a = assetOf(id);
                if (!a) return null;
                const h = mkt.holdings[id];
                const value = mkt.positionValue(id);
                const pnl = value - h.avgCost;
                const pct = h.avgCost > 0n ? (Number(pnl) / Number(h.avgCost)) * 100 : 0;
                return (
                  <tr key={id} className="border-b border-line/50 hover:bg-white/[0.03]">
                    <td className="py-3 px-4">
                      <Link href={a.href} className="flex items-center gap-2.5 group">
                        <Crest nation={league.nations[a.nationId]} size={28} />
                        <div>
                          <div className="font-semibold group-hover:text-pitch transition-colors">{a.name}</div>
                          <div className="text-[11px] text-muted">{a.sub}</div>
                        </div>
                      </Link>
                    </td>
                    <td className="py-3 px-2 text-right tabular-nums">{h.qty.toString()}</td>
                    <td className="py-3 px-2 text-right tabular-nums text-muted hidden sm:table-cell">
                      {microToCoins(h.avgCost / (h.qty || 1n)).toFixed(2)}◎
                    </td>
                    <td className="py-3 px-2 text-right tabular-nums font-semibold">{formatCoins(value)}◎</td>
                    <td className="py-3 px-4 text-right">
                      <div className={`font-bold ${pnl >= 0n ? "text-pitch" : "text-magenta"}`}>
                        {pnl >= 0n ? "+" : ""}{formatCoins(pnl)}◎
                      </div>
                      <div className={`text-[11px] ${pnl >= 0n ? "text-pitch" : "text-magenta"}`}>
                        {pct >= 0 ? "+" : ""}{pct.toFixed(1)}%
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* history */}
      {mkt.trades.length > 0 && (
        <>
          <h2 className="font-display text-3xl mt-10 mb-3">Trade History</h2>
          <div className="card divide-y divide-line/50">
            {mkt.trades.slice(0, 40).map((t) => {
              const a = assetOf(t.marketId);
              return (
                <div key={t.id} className="flex items-center gap-3 px-4 py-2.5 text-sm">
                  <span className={`chip ${t.side === "BUY" ? "text-pitch" : "text-magenta"}`}>{t.side}</span>
                  <span className="flex-1 truncate">{t.qty.toString()} × {a?.name ?? "asset"}</span>
                  <span className="text-muted text-xs hidden sm:inline">{fmtDateTime(t.at)}</span>
                  <span className="font-display tabular-nums w-24 text-right">{formatCoins(t.value)}◎</span>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

function Summary({ label, value, sub, accent, good }: { label: string; value: string; sub?: string; accent?: boolean; good?: boolean }) {
  return (
    <div className="card p-5">
      <div className="chip text-muted">{label}</div>
      <div className={`font-display text-4xl mt-1 leading-none ${accent ? "gold-text" : good === undefined ? "" : good ? "text-pitch" : "text-magenta"}`}>
        {value}
      </div>
      {sub && <div className={`text-sm font-bold mt-1 ${good ? "text-pitch" : "text-magenta"}`}>{sub}</div>}
    </div>
  );
}
