import Link from "next/link";
import { notFound } from "next/navigation";
import { getLeague, getStandings } from "@/lib/league";
import { Crest } from "@/components/Crest";
import { Flag } from "@/components/Flag";
import { FormGuide } from "@/components/FormGuide";
import { MatchCard } from "@/components/MatchCard";
import { PriceChart } from "@/components/PriceChart";
import { TradePanel } from "@/components/market/TradePanel";
import { FollowButton } from "@/components/FollowButton";
import { marketSeries } from "@/lib/chartData";
import { microToCoins, marketCap } from "@/lib/market";
import { ordinal, pct } from "@/lib/format";
import type { Player, Position } from "@/lib/types";

const POS_ORDER: Position[] = ["GK", "DF", "MF", "FW"];
const POS_LABEL: Record<Position, string> = { GK: "Goalkeeper", DF: "Defence", MF: "Midfield", FW: "Attack" };

export default async function TeamPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const league = getLeague();
  const team = league.teams[id];
  if (!team) notFound();
  const nation = league.nations[id];
  const standings = getStandings();
  const rank = standings.findIndex((r) => r.teamId === id) + 1;
  const row = standings.find((r) => r.teamId === id)!;
  const players = team.playerIds.map((p) => league.players[p]);
  const mktId = league.marketByAsset[`TEAM:${id}`];
  const market = league.markets[mktId];
  const series = marketSeries(market);
  const cap = microToCoins(marketCap(market.supply, market.p0, market.k));

  const results = league.matches
    .filter((m) => (m.homeTeamId === id || m.awayTeamId === id) && m.status !== "SCHEDULED")
    .sort((a, b) => b.scheduledAt - a.scheduledAt)
    .slice(0, 6);

  return (
    <div>
      {/* hero */}
      <div className="relative overflow-hidden border-b border-line">
        <div className="absolute inset-0 opacity-30" style={{
          background: `linear-gradient(120deg, ${nation.colors.primary}, ${nation.colors.secondary} 70%)`,
        }} />
        <div className="absolute -top-16 right-0 w-[420px] h-[300px] opacity-20">
          <Flag spec={nation.flag} className="w-full h-full" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 sm:px-5 py-10">
          <Link href="/teams" className="text-sm text-fg/70 hover:text-fg">← All nations</Link>
          <div className="flex flex-col sm:flex-row items-start sm:items-end gap-6 mt-4">
            <Crest nation={nation} size={120} className="animate-float" />
            <div className="flex-1">
              <div className="flex items-center gap-3 flex-wrap">
                <span className="chip text-fg/80">{ordinal(rank)} place</span>
                <span className="chip text-fg/80">Est. {team.lore.founded}</span>
              </div>
              <h1 className="font-display text-6xl sm:text-7xl leading-none mt-1">{team.name}</h1>
              <p className="text-lg text-fg/85 mt-2 italic">&ldquo;{team.lore.motto}&rdquo;</p>
              <p className="text-fg/70 mt-1">{team.lore.identity}</p>
            </div>
            <div className="flex flex-col items-start gap-2">
              <FollowButton followKey={`TEAM:${id}`} label={`Join ${team.lore.fanbaseName}`} />
              <FormGuide guide={row.formGuide} />
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-5 py-8">
        {/* stat strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 mb-8">
          <StatBox label="Attack" value={team.attack} bar />
          <StatBox label="Midfield" value={team.midfield} bar />
          <StatBox label="Defence" value={team.defense} bar />
          <StatBox label="Form" value={team.form} bar />
          <StatBox label="Points" value={row.points} />
          <StatBox label="Goals For" value={row.gf} />
          <StatBox label="Goal Diff" value={row.gd} signed />
        </div>

        <div className="grid lg:grid-cols-[1.5fr_1fr] gap-8">
          <div>
            {/* market chart */}
            <div className="card p-5 mb-8">
              <div className="flex items-center justify-between mb-1">
                <h2 className="font-display text-2xl">Share Price</h2>
                <span className={`font-bold ${series.change >= 0 ? "text-pitch" : "text-magenta"}`}>{pct(series.change)} all-time</span>
              </div>
              <p className="text-xs text-muted mb-3">
                Market cap {cap.toLocaleString(undefined, { maximumFractionDigits: 0 })} ◎ · {market.supply.toString()} shares
              </p>
              <PriceChart points={series.points} labels={series.labels} />
            </div>

            {/* rivalries + arcs */}
            <div className="grid sm:grid-cols-2 gap-4 mb-8">
              <div className="card p-5">
                <h3 className="font-display text-xl mb-3">⚔️ Rivalries</h3>
                {team.lore.rivalries.map((r) => (
                  <Link key={r.teamId} href={`/team/${r.teamId}`} className="flex items-center gap-2 py-1.5 hover:text-pitch transition-colors">
                    <Crest nation={league.nations[r.teamId]} size={26} />
                    <span className="flex-1 font-semibold">{league.teams[r.teamId].name}</span>
                    <span className="chip text-magenta">intensity {r.intensity}</span>
                  </Link>
                ))}
              </div>
              <div className="card p-5">
                <h3 className="font-display text-xl mb-3">📖 Storylines</h3>
                <ul className="space-y-2">
                  {team.lore.openArcs.map((a, i) => (
                    <li key={i} className="text-sm text-fg/80 flex gap-2">
                      <span className="text-gold">›</span> {a}
                    </li>
                  ))}
                </ul>
                <p className="chip text-muted mt-4">Fanbase · {team.lore.fanbaseName}</p>
                <p className="chip text-muted mt-1">{team.arenaName} · {team.arenaCapacity.toLocaleString()} cap</p>
              </div>
            </div>

            {/* roster */}
            <h2 className="font-display text-3xl mb-3">The Squad</h2>
            {POS_ORDER.map((pos) => {
              const group = players.filter((p) => p.position === pos);
              if (!group.length) return null;
              return (
                <div key={pos} className="mb-5">
                  <div className="chip text-cyan mb-2">{POS_LABEL[pos]}</div>
                  <div className="grid sm:grid-cols-2 gap-2">
                    {group.map((p) => (
                      <PlayerRow key={p.id} player={p} nationId={id} />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* sticky trade + results */}
          <div>
            <div className="lg:sticky lg:top-24 space-y-6">
              <TradePanel marketId={mktId} assetLabel={team.shortName} />
              <div>
                <h3 className="font-display text-2xl mb-3">Recent Form</h3>
                <div className="space-y-3">
                  {results.map((m) => (
                    <MatchCard key={m.id} match={m} />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatBox({ label, value, bar, signed }: { label: string; value: number; bar?: boolean; signed?: boolean }) {
  return (
    <div className="card p-3">
      <div className="chip text-muted">{label}</div>
      <div className="font-display text-3xl leading-none mt-1">
        {signed && value > 0 ? "+" : ""}{value}
      </div>
      {bar && (
        <div className="h-1.5 rounded-full bg-ink-2 mt-2 overflow-hidden">
          <div className="h-full rounded-full bg-gradient-to-r from-pitch to-cyan" style={{ width: `${value}%` }} />
        </div>
      )}
    </div>
  );
}

function PlayerRow({ player, nationId }: { player: Player; nationId: string }) {
  const league = getLeague();
  const mkt = league.markets[league.marketByAsset[`PLAYER:${player.id}`]];
  const price = microToCoins(mkt.history[mkt.history.length - 1].price);
  void nationId;
  return (
    <Link href={`/player/${player.id}`} className="card p-3 flex items-center gap-3 hover:border-pitch/50 transition-colors">
      <span className="font-pixel text-[10px] text-muted w-6 text-center">{player.number}</span>
      <div className="flex-1 min-w-0">
        <div className="font-semibold truncate">{player.name}</div>
        <div className="text-[11px] text-muted truncate">{player.lore.traits.slice(0, 2).join(" · ")}</div>
      </div>
      <div className="text-right">
        <div className="font-display text-lg leading-none">{player.rating}</div>
        <div className="text-[11px] text-gold">{price.toFixed(1)}◎</div>
      </div>
    </Link>
  );
}
