import Link from "next/link";
import { getLeague } from "@/lib/league";
import { Crest } from "@/components/Crest";
import { fmtDateTime } from "@/lib/format";
import type { Match } from "@/lib/types";

export function MatchCard({ match }: { match: Match }) {
  const league = getLeague();
  const home = league.teams[match.homeTeamId];
  const away = league.teams[match.awayTeamId];
  const homeNation = league.nations[match.homeTeamId];
  const awayNation = league.nations[match.awayTeamId];
  const isLive = match.status === "LIVE";
  const isFinal = match.status === "FINAL";
  const homeWin = (match.homeGoals ?? 0) > (match.awayGoals ?? 0);
  const awayWin = (match.awayGoals ?? 0) > (match.homeGoals ?? 0);

  return (
    <Link
      href={`/match/${match.id}`}
      className="card p-3.5 hover:border-pitch/50 transition-all hover:-translate-y-0.5 block group"
    >
      <div className="flex items-center justify-between mb-2.5">
        <span className="chip text-muted">{match.stage}</span>
        {isLive ? (
          <span className="chip text-magenta flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-magenta live-dot" /> LIVE
          </span>
        ) : isFinal ? (
          <span className="chip text-pitch">FT</span>
        ) : (
          <span className="chip text-cyan">{fmtDateTime(match.scheduledAt)}</span>
        )}
      </div>

      <div className="space-y-1.5">
        <TeamRow nationId={home.id} name={home.name} goals={match.homeGoals} win={isFinal && homeWin} crestNation={homeNation} />
        <TeamRow nationId={away.id} name={away.name} goals={match.awayGoals} win={isFinal && awayWin} crestNation={awayNation} />
      </div>
    </Link>
  );
}

function TeamRow({
  name,
  goals,
  win,
  crestNation,
}: {
  nationId: string;
  name: string;
  goals: number | null;
  win: boolean;
  crestNation: import("@/lib/types").Nation;
}) {
  return (
    <div className="flex items-center gap-2.5">
      <Crest nation={crestNation} size={24} />
      <span className={`flex-1 font-semibold truncate ${win ? "text-fg" : "text-muted"}`}>{name}</span>
      <span className={`font-display text-xl tabular-nums ${win ? "text-pitch" : "text-muted"}`}>
        {goals ?? "·"}
      </span>
    </div>
  );
}
