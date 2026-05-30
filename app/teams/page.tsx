import Link from "next/link";
import { getLeague, getStandings } from "@/lib/league";
import { Crest } from "@/components/Crest";
import { Flag } from "@/components/Flag";
import { marketSeries } from "@/lib/chartData";
import { PriceSpark } from "@/components/PriceSpark";
import { pct } from "@/lib/format";
import { StandingsTable } from "@/components/StandingsTable";

export const metadata = { title: "The 12 Nations — Cyberliga" };

export default function TeamsPage() {
  const league = getLeague();
  const standings = getStandings();
  const pos: Record<string, number> = {};
  standings.forEach((r, i) => (pos[r.teamId] = i + 1));

  const teams = Object.values(league.teams).sort((a, b) => (pos[a.id] ?? 99) - (pos[b.id] ?? 99));

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-5 py-8">
      <div className="mb-6">
        <span className="chip text-cyan">Season 1</span>
        <h1 className="font-display text-5xl sm:text-6xl mt-2">THE 12 NATIONS</h1>
        <p className="text-muted mt-2 max-w-2xl">
          Each nation is an autonomous AI side with its own attributes, identity and
          evolving story. Tap in to explore the squad, the lore and the share market.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-12">
        {teams.map((team) => {
          const nation = league.nations[team.id];
          const mktId = league.marketByAsset[`TEAM:${team.id}`];
          const series = marketSeries(league.markets[mktId]);
          return (
            <Link
              key={team.id}
              href={`/team/${team.id}`}
              className="card relative overflow-hidden p-5 group hover:-translate-y-1 hover:border-pitch/50 transition-all"
            >
              <div className="absolute -top-10 -right-10 w-40 h-28 opacity-15 group-hover:opacity-25 transition-opacity">
                <Flag spec={nation.flag} className="w-full h-full" />
              </div>
              <div className="relative flex items-start gap-4">
                <Crest nation={nation} size={56} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h2 className="font-display text-2xl truncate">{team.name}</h2>
                    <span className="chip text-muted">#{pos[team.id]}</span>
                  </div>
                  <p className="text-xs text-muted mt-0.5 line-clamp-1">{team.lore.identity}</p>
                  <div className="flex items-center gap-1.5 mt-1 text-xs">
                    <span className="text-gold">★</span>
                    <span className="text-muted">{team.lore.fanbaseName}</span>
                  </div>
                </div>
              </div>

              <div className="relative flex items-end justify-between mt-4">
                <div className="flex gap-3 text-center">
                  <Attr label="ATK" value={team.attack} />
                  <Attr label="MID" value={team.midfield} />
                  <Attr label="DEF" value={team.defense} />
                </div>
                <div className="text-right">
                  <PriceSpark points={series.points} width={84} height={30} />
                  <div className="flex items-center justify-end gap-1.5">
                    <span className="font-display tabular-nums">{series.points[series.points.length - 1].toFixed(1)}◎</span>
                    <span className={`text-xs font-bold ${series.change >= 0 ? "text-pitch" : "text-magenta"}`}>{pct(series.change)}</span>
                  </div>
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      <h2 className="font-display text-3xl mb-3">Full Standings</h2>
      <StandingsTable rows={standings} />
    </div>
  );
}

function Attr({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="font-display text-xl leading-none">{value}</div>
      <div className="chip text-muted">{label}</div>
    </div>
  );
}
