import { makeRng } from "./rng";
import type { Match, MatchEvent, Player } from "./types";

// Pitch dimensions in scene units. Home defends -X, attacks +X.
export const PITCH = { halfX: 30, halfZ: 20 };

export interface PlayerSpot {
  id: string;
  base: [number, number]; // [x, z]
  roleChase: number; // 0..1 how strongly they follow the ball
  speed: number; // running animation speed
}

// 4-3-3 base positions for the HOME side (defending -X).
const HOME_LAYOUT: { x: number; z: number; chase: number }[] = [
  { x: -27, z: 0, chase: 0.05 }, // GK
  { x: -18, z: -13, chase: 0.35 },
  { x: -19, z: -4.5, chase: 0.3 },
  { x: -19, z: 4.5, chase: 0.3 },
  { x: -18, z: 13, chase: 0.35 },
  { x: -7, z: -11, chase: 0.6 },
  { x: -8, z: 0, chase: 0.7 },
  { x: -7, z: 11, chase: 0.6 },
  { x: 6, z: -10, chase: 0.85 },
  { x: 8, z: 0, chase: 0.9 },
  { x: 6, z: 10, chase: 0.85 },
];

export function buildSpots(players: Player[], side: "home" | "away"): PlayerSpot[] {
  return players.slice(0, 11).map((p, i) => {
    const l = HOME_LAYOUT[i] ?? HOME_LAYOUT[10];
    const x = side === "home" ? l.x : -l.x;
    return {
      id: p.id,
      base: [x, l.z],
      roleChase: l.chase,
      speed: 0.85 + (p.rating / 100) * 0.5,
    };
  });
}

export interface BallKey {
  t: number; // minute
  x: number;
  z: number;
  goalSide?: "home" | "away";
}

/**
 * Build a ball path across 0..90 minutes. The ball wanders around midfield,
 * surges into the attacking third before each goal, hits the net on the goal
 * minute, then resets to the centre spot for kick-off.
 */
export function buildBallPath(match: Match, seed: string): BallKey[] {
  const rng = makeRng(seed + "|ball");
  const goals = match.events
    .filter((e) => e.type === "GOAL")
    .map((e) => ({ minute: e.minute, side: e.team as "home" | "away" }))
    .sort((a, b) => a.minute - b.minute);

  const keys: BallKey[] = [{ t: 0, x: 0, z: 0 }];
  let last = 0;

  const wander = (until: number) => {
    let t = last + 2 + rng() * 3;
    while (t < until - 1) {
      keys.push({
        t,
        x: (rng() - 0.5) * PITCH.halfX * 1.4,
        z: (rng() - 0.5) * PITCH.halfZ * 1.4,
      });
      t += 2 + rng() * 3.5;
    }
  };

  for (const g of goals) {
    wander(g.minute);
    const attackX = g.side === "home" ? PITCH.halfX - 8 : -(PITCH.halfX - 8);
    // build-up into the box
    keys.push({ t: g.minute - 0.8, x: attackX, z: (rng() - 0.5) * 12 });
    // ball in the net
    const goalX = g.side === "home" ? PITCH.halfX : -PITCH.halfX;
    keys.push({ t: g.minute, x: goalX, z: (rng() - 0.5) * 5, goalSide: g.side });
    // restart from centre
    keys.push({ t: g.minute + 0.6, x: 0, z: 0 });
    last = g.minute + 0.6;
  }
  wander(90);
  keys.push({ t: 90, x: 0, z: 0 });
  return keys.sort((a, b) => a.t - b.t);
}

export function sampleBall(keys: BallKey[], minute: number): { x: number; z: number; goalSide?: "home" | "away" } {
  if (minute <= keys[0].t) return keys[0];
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (minute >= a.t && minute <= b.t) {
      const span = b.t - a.t || 1;
      const f = (minute - a.t) / span;
      // ease toward the goal key so it "snaps" into the net
      const ef = b.goalSide ? f * f : f;
      return {
        x: a.x + (b.x - a.x) * ef,
        z: a.z + (b.z - a.z) * ef,
        goalSide: minute > b.t - 0.05 ? b.goalSide : undefined,
      };
    }
  }
  return keys[keys.length - 1];
}
