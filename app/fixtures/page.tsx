"use client";

import { useState } from "react";
import Link from "next/link";
import { getLeague } from "@/lib/league";
import { MatchCard } from "@/components/MatchCard";

export default function FixturesPage() {
  const league = getLeague();
  const leagueMatches = league.matches.filter((m) => !m.isPlayoff);
  const rounds = Array.from(new Set(leagueMatches.map((m) => m.round))).sort((a, b) => a - b);
  const lastFinal = Math.max(...leagueMatches.filter((m) => m.status === "FINAL").map((m) => m.round), 1);
  const [round, setRound] = useState(lastFinal);

  const matches = leagueMatches
    .filter((m) => m.round === round)
    .sort((a, b) => a.homeTeamId.localeCompare(b.homeTeamId));

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-5 py-8">
      <div className="flex items-end justify-between flex-wrap gap-4 mb-5">
        <div>
          <span className="chip text-cyan">Season 1 · {rounds.length} matchdays</span>
          <h1 className="font-display text-5xl sm:text-6xl mt-2">FIXTURES</h1>
        </div>
        <Link href="/playoffs" className="btn btn-primary">🏆 View the Playoffs →</Link>
      </div>

      {/* matchday selector */}
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-2 mb-6">
        {rounds.map((r) => (
          <button
            key={r}
            onClick={() => setRound(r)}
            className={`shrink-0 w-11 h-11 rounded-xl font-display text-lg transition-all ${
              r === round
                ? "bg-pitch text-[#04130b] scale-105"
                : "bg-ink-2 border border-line text-muted hover:text-fg hover:border-pitch/40"
            }`}
          >
            {r}
          </button>
        ))}
      </div>

      <div className="flex items-center justify-between mb-3">
        <h2 className="font-display text-3xl">Matchday {round}</h2>
        <div className="flex gap-2">
          <button
            onClick={() => setRound((r) => Math.max(rounds[0], r - 1))}
            className="btn btn-ghost px-3 py-1.5 text-sm"
            disabled={round === rounds[0]}
          >
            ← Prev
          </button>
          <button
            onClick={() => setRound((r) => Math.min(rounds[rounds.length - 1], r + 1))}
            className="btn btn-ghost px-3 py-1.5 text-sm"
            disabled={round === rounds[rounds.length - 1]}
          >
            Next →
          </button>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {matches.map((m) => (
          <MatchCard key={m.id} match={m} />
        ))}
      </div>
    </div>
  );
}
