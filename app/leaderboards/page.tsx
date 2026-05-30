import Link from "next/link";
import { getLeague } from "@/lib/league";
import { buildMovers } from "@/components/MarketMovers";
import { Crest } from "@/components/Crest";
import { microToCoins } from "@/lib/market";
import { pct } from "@/lib/format";
import type { Player } from "@/lib/types";

export const metadata = { title: "Leaderboards — Cyberliga" };

export default function LeaderboardsPage() {
  const league = getLeague();
  const players = Object.values(league.players);
  const scorers = [...players].sort((a, b) => b.goals - a.goals || b.assists - a.assists).slice(0, 10);
  const assists = [...players].sort((a, b) => b.assists - a.assists || b.goals - a.goals).slice(0, 10);
  const rated = [...players].sort((a, b) => b.rating - a.rating).slice(0, 10);

  const movers = buildMovers();
  const hottest = [...movers].sort((a, b) => b.change - a.change).slice(0, 10);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-5 py-8">
      <span className="chip text-cyan">Season 1 honours</span>
      <h1 className="font-display text-5xl sm:text-6xl mt-2">LEADERBOARDS</h1>
      <p className="text-muted mt-2 max-w-2xl">Who&apos;s writing history this season — on the pitch and on the market.</p>

      <div className="grid lg:grid-cols-2 gap-6 mt-8">
        <Board title="⚽ Golden Boot" unit="goals">
          {scorers.map((p, i) => <PlayerRank key={p.id} i={i} p={p} stat={p.goals} nations={league.nations} />)}
        </Board>
        <Board title="🎯 Playmaker" unit="assists">
          {assists.map((p, i) => <PlayerRank key={p.id} i={i} p={p} stat={p.assists} nations={league.nations} />)}
        </Board>
        <Board title="⭐ Highest Rated" unit="OVR">
          {rated.map((p, i) => <PlayerRank key={p.id} i={i} p={p} stat={p.rating} nations={league.nations} />)}
        </Board>
        <Board title="📈 Hottest Stock" unit="change">
          {hottest.map((m, i) => (
            <Link key={m.href} href={m.href} className="flex items-center gap-3 px-4 py-2.5 hover:bg-white/[0.03] transition-colors">
              <Rank i={i} />
              <Crest nation={league.nations[m.nationId]} size={28} />
              <span className="flex-1 truncate font-semibold">{m.label}</span>
              <span className="text-pitch font-bold">{pct(m.change)}</span>
            </Link>
          ))}
        </Board>
      </div>
    </div>
  );
}

function Board({ title, unit, children }: { title: string; unit: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="flex items-end justify-between mb-3">
        <h2 className="font-display text-2xl">{title}</h2>
        <span className="chip text-muted">{unit}</span>
      </div>
      <div className="card divide-y divide-line/50">{children}</div>
    </div>
  );
}

function Rank({ i }: { i: number }) {
  const medal = i === 0 ? "text-gold" : i === 1 ? "text-fg/70" : i === 2 ? "text-[#cd7f32]" : "text-muted";
  return <span className={`font-display text-xl w-6 text-center ${medal}`}>{i + 1}</span>;
}

function PlayerRank({ i, p, stat, nations }: { i: number; p: Player; stat: number; nations: ReturnType<typeof getLeague>["nations"] }) {
  const league = getLeague();
  void microToCoins;
  return (
    <Link href={`/player/${p.id}`} className="flex items-center gap-3 px-4 py-2.5 hover:bg-white/[0.03] transition-colors">
      <Rank i={i} />
      <Crest nation={nations[p.teamId]} size={28} />
      <div className="flex-1 min-w-0">
        <div className="font-semibold truncate">{p.name}</div>
        <div className="text-[11px] text-muted truncate">{league.teams[p.teamId].name}</div>
      </div>
      <span className="font-display text-2xl">{stat}</span>
    </Link>
  );
}
