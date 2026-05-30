"use client";

import Link from "next/link";
import { getLeague } from "@/lib/league";

export function ResultTicker() {
  const league = getLeague();
  const recent = league.matches
    .filter((m) => m.status === "FINAL")
    .sort((a, b) => b.scheduledAt - a.scheduledAt)
    .slice(0, 18);

  const live = league.matches.filter((m) => m.status === "LIVE");

  const items = [...live, ...recent];

  const Row = () => (
    <>
      {items.map((m, i) => {
        const home = league.teams[m.homeTeamId];
        const away = league.teams[m.awayTeamId];
        const isLive = m.status === "LIVE";
        return (
          <Link
            href={`/match/${m.id}`}
            key={`${m.id}-${i}`}
            className="inline-flex items-center gap-2 px-4 py-1.5 border-r border-line/60 hover:bg-white/5 transition-colors"
          >
            {isLive && (
              <span className="chip text-magenta flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-magenta live-dot" />
                LIVE
              </span>
            )}
            <span className="text-muted text-xs">{home.shortName}</span>
            <span className="font-display text-sm tabular-nums">
              {m.homeGoals}
              <span className="text-muted mx-0.5">-</span>
              {m.awayGoals}
            </span>
            <span className="text-muted text-xs">{away.shortName}</span>
          </Link>
        );
      })}
    </>
  );

  return (
    <div className="relative z-20 bg-ink-2/80 border-b border-line overflow-hidden">
      <div className="marquee-track py-0.5">
        <Row />
        <Row />
      </div>
    </div>
  );
}
