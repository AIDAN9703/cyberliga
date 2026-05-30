"use client";

import dynamic from "next/dynamic";
import { getLeague } from "@/lib/league";

const MatchViewer = dynamic(() => import("./MatchViewer").then((m) => m.MatchViewer), {
  ssr: false,
  loading: () => (
    <div className="card h-[420px] sm:h-[560px] grid place-items-center bg-[#05070f]">
      <div className="text-center">
        <div className="font-pixel text-pitch text-sm animate-pulse">LOADING STADIUM…</div>
        <div className="text-muted text-xs mt-2">warming up the floodlights</div>
      </div>
    </div>
  ),
});

export function MatchStage({ matchId }: { matchId: string }) {
  const league = getLeague();
  const match = league.matches.find((m) => m.id === matchId);
  if (!match) return null;
  const homeNation = league.nations[match.homeTeamId];
  const awayNation = league.nations[match.awayTeamId];
  const homePlayers = league.teams[match.homeTeamId].playerIds.map((id) => league.players[id]);
  const awayPlayers = league.teams[match.awayTeamId].playerIds.map((id) => league.players[id]);

  return (
    <MatchViewer
      match={match}
      homeNation={homeNation}
      awayNation={awayNation}
      homePlayers={homePlayers}
      awayPlayers={awayPlayers}
    />
  );
}
