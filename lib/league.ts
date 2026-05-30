import { generateLeague } from "./generate";
import { computeStandings } from "./generate";
import type { League, Match, Player, Team } from "./types";

// The league is fully deterministic, so generating it on both the server and
// the client yields identical data — no bigint serialization across the wire.
let _league: League | null = null;

export function getLeague(): League {
  if (!_league) _league = generateLeague();
  return _league;
}

export function getStandings() {
  const l = getLeague();
  return computeStandings(l.matches, Object.keys(l.teams));
}

export function getTeam(id: string): Team | undefined {
  return getLeague().teams[id];
}

export function getPlayer(id: string): Player | undefined {
  return getLeague().players[id];
}

export function getMatch(id: string): Match | undefined {
  return getLeague().matches.find((m) => m.id === id);
}

export function teamPlayers(teamId: string): Player[] {
  const l = getLeague();
  return (l.teams[teamId]?.playerIds ?? []).map((id) => l.players[id]);
}

export function marketForTeam(teamId: string) {
  const l = getLeague();
  return l.markets[l.marketByAsset[`TEAM:${teamId}`]];
}

export function marketForPlayer(playerId: string) {
  const l = getLeague();
  return l.markets[l.marketByAsset[`PLAYER:${playerId}`]];
}
