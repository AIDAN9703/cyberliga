import { makeRng, type RNG } from "./rng";
import type { MatchEvent, Player } from "./types";

export interface TeamSimStats {
  attack: number;
  midfield: number;
  defense: number;
  form: number;
}

const LEAGUE_AVG_GOALS = 1.35;
const HOME_ADVANTAGE = 1.15;

export function expectedGoals(
  attacker: TeamSimStats,
  defender: TeamSimStats,
  isHome: boolean
): number {
  const atk = attacker.attack / 50;
  const mid = attacker.midfield / 50;
  const def = defender.defense / 50;
  const form = 0.85 + (attacker.form / 100) * 0.3; // 0.85–1.15
  let lambda = LEAGUE_AVG_GOALS * ((atk * 0.6 + mid * 0.4) / def) * form;
  if (isHome) lambda *= HOME_ADVANTAGE;
  return Math.max(0.1, lambda);
}

/** Knuth's algorithm, driven by the seeded RNG. */
export function samplePoisson(lambda: number, rng: RNG): number {
  const L = Math.exp(-lambda);
  let k = 0;
  let p = 1;
  do {
    k++;
    p *= rng();
  } while (p > L);
  return k - 1;
}

export interface SimResult {
  homeGoals: number;
  awayGoals: number;
  lambdaHome: number;
  lambdaAway: number;
  events: MatchEvent[];
  seed: string;
}

/** Position weights for who scores a goal. */
const SCORE_WEIGHT: Record<string, number> = { FW: 6, MF: 3, DF: 1, GK: 0.02 };
const ASSIST_WEIGHT: Record<string, number> = { FW: 3, MF: 5, DF: 1.5, GK: 0.1 };

function weightedPlayer(
  rng: RNG,
  players: Player[],
  weights: Record<string, number>
): Player {
  const total = players.reduce(
    (s, p) => s + (weights[p.position] ?? 1) * (0.6 + p.rating / 100),
    0
  );
  let r = rng() * total;
  for (const p of players) {
    r -= (weights[p.position] ?? 1) * (0.6 + p.rating / 100);
    if (r <= 0) return p;
  }
  return players[players.length - 1];
}

/**
 * Deterministic match simulation. Given the same seed + stats it always
 * reproduces the same score and event timeline — this is the audit guarantee.
 */
export function simulateMatch(
  home: TeamSimStats,
  away: TeamSimStats,
  homePlayers: Player[],
  awayPlayers: Player[],
  seed: string
): SimResult {
  const rng = makeRng(seed);
  const lambdaHome = expectedGoals(home, away, true);
  const lambdaAway = expectedGoals(away, home, false);
  const homeGoals = samplePoisson(lambdaHome, rng);
  const awayGoals = samplePoisson(lambdaAway, rng);

  const events: MatchEvent[] = [{ minute: 0, type: "KICKOFF", team: null }];

  type Pending = { minute: number; side: "home" | "away" };
  const goalEvents: Pending[] = [];
  const usedMinutes = new Set<number>();
  const minuteFor = (): number => {
    for (let i = 0; i < 40; i++) {
      const m = 1 + Math.floor(rng() * 90);
      if (!usedMinutes.has(m)) {
        usedMinutes.add(m);
        return m;
      }
    }
    return 1 + Math.floor(rng() * 90);
  };

  for (let i = 0; i < homeGoals; i++) goalEvents.push({ minute: minuteFor(), side: "home" });
  for (let i = 0; i < awayGoals; i++) goalEvents.push({ minute: minuteFor(), side: "away" });

  // A few non-goal beats for colour (cards, big chances, saves).
  const extra = 2 + Math.floor(rng() * 5);
  const colourEvents: { minute: number; side: "home" | "away"; type: MatchEvent["type"] }[] = [];
  for (let i = 0; i < extra; i++) {
    const side = rng() < 0.5 ? "home" : "away";
    const roll = rng();
    const type: MatchEvent["type"] =
      roll < 0.45 ? "CHANCE" : roll < 0.8 ? "SAVE" : roll < 0.95 ? "YELLOW" : "RED";
    colourEvents.push({ minute: minuteFor(), side, type });
  }

  const all = [
    ...goalEvents.map((g) => ({ ...g, type: "GOAL" as const })),
    ...colourEvents,
  ].sort((a, b) => a.minute - b.minute);

  let injectedHalftime = false;
  for (const e of all) {
    if (!injectedHalftime && e.minute > 45) {
      events.push({ minute: 45, type: "HALFTIME", team: null });
      injectedHalftime = true;
    }
    const roster = e.side === "home" ? homePlayers : awayPlayers;
    if (e.type === "GOAL") {
      const scorer = weightedPlayer(rng, roster, SCORE_WEIGHT);
      const assister = weightedPlayer(rng, roster, ASSIST_WEIGHT);
      events.push({
        minute: e.minute,
        type: "GOAL",
        team: e.side,
        playerId: scorer.id,
        detail: assister.id !== scorer.id ? assister.id : undefined,
      });
    } else {
      const involved =
        e.type === "SAVE"
          ? roster.find((p) => p.position === "GK") ?? roster[0]
          : weightedPlayer(rng, roster, SCORE_WEIGHT);
      events.push({ minute: e.minute, type: e.type, team: e.side, playerId: involved.id });
    }
  }
  if (!injectedHalftime) events.push({ minute: 45, type: "HALFTIME", team: null });
  events.push({ minute: 90, type: "FULLTIME", team: null });
  events.sort((a, b) => a.minute - b.minute || rankType(a.type) - rankType(b.type));

  return { homeGoals, awayGoals, lambdaHome, lambdaAway, events, seed };
}

function rankType(t: MatchEvent["type"]): number {
  const order: Record<string, number> = {
    KICKOFF: 0,
    HALFTIME: 5,
    FULLTIME: 9,
  };
  return order[t] ?? 3;
}
