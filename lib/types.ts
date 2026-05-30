// Core domain types for Cyberliga.
// Money is stored as integer "micro-coins": 1 Coin = 1_000_000 micro-coins.
// We never use floats for balances or prices.

export type Position = "GK" | "DF" | "MF" | "FW";

export interface Nation {
  /** Stable id / slug */
  id: string;
  /** Display name, e.g. "Solaria" */
  name: string;
  /** 3-letter code, e.g. "SOL" */
  code: string;
  /** Flag palette, used for crest + kit + UI accents */
  colors: { primary: string; secondary: string; accent: string };
  /** Flag style descriptor for the procedural flag renderer */
  flag: FlagSpec;
}

export type FlagPattern =
  | "vertical"
  | "horizontal"
  | "diagonal"
  | "cross"
  | "sun"
  | "chevron";

export interface FlagSpec {
  pattern: FlagPattern;
  bands: string[]; // 1-3 colors
  emblem?: string; // optional emblem color
}

export interface PlayerLore {
  backstory: string;
  personality: string;
  traits: string[];
  arc: string[];
}

export interface Player {
  id: string;
  teamId: string;
  name: string;
  number: number;
  position: Position;
  rating: number; // 0-100
  form: number; // 0-100, moves match to match
  // season tallies (derived from match events)
  goals: number;
  assists: number;
  apps: number;
  lore: PlayerLore;
}

export interface TeamLore {
  identity: string;
  fanbaseName: string;
  motto: string;
  founded: number;
  history: { season: number; event: string }[];
  rivalries: { teamId: string; intensity: number; origin: string }[];
  openArcs: string[];
}

export interface Team {
  id: string;
  nationId: string;
  name: string; // full club/nation team name
  shortName: string;
  arenaName: string;
  arenaCapacity: number;
  // Sim attributes (0-100)
  attack: number;
  midfield: number;
  defense: number;
  form: number;
  morale: number;
  lore: TeamLore;
  playerIds: string[];
}

export type MatchStatus = "SCHEDULED" | "LIVE" | "FINAL";

export type MatchEventType =
  | "KICKOFF"
  | "GOAL"
  | "YELLOW"
  | "RED"
  | "CHANCE"
  | "SAVE"
  | "HALFTIME"
  | "FULLTIME";

export interface MatchEvent {
  minute: number;
  type: MatchEventType;
  team: "home" | "away" | null;
  playerId?: string;
  detail?: string;
}

export interface Match {
  id: string;
  round: number;
  isPlayoff: boolean;
  stage: string; // "League Stage" | "Quarter-final" | "Semi-final" | "Final"
  homeTeamId: string;
  awayTeamId: string;
  scheduledAt: number; // epoch ms
  status: MatchStatus;
  rngSeed: string;
  homeGoals: number | null;
  awayGoals: number | null;
  lambdaHome?: number;
  lambdaAway?: number;
  events: MatchEvent[];
  recap?: string;
}

export type AssetType = "TEAM" | "PLAYER";

export interface Market {
  id: string;
  assetType: AssetType;
  teamId?: string;
  playerId?: string;
  supply: bigint; // shares minted
  reserve: bigint; // micro-coins backing sells
  p0: bigint; // base price (micro-coins)
  k: bigint; // slope (micro-coins per share)
  /** Synthesised price history across matchdays for charts: micro-coins per share */
  history: { t: number; price: bigint }[];
}

export interface StandingRow {
  teamId: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  gf: number;
  ga: number;
  gd: number;
  points: number;
  formGuide: ("W" | "D" | "L")[]; // last 5
}

export interface League {
  id: string;
  name: string;
  seasonNumber: number;
  nations: Record<string, Nation>;
  teams: Record<string, Team>;
  players: Record<string, Player>;
  matches: Match[];
  markets: Record<string, Market>; // keyed by market id
  marketByAsset: Record<string, string>; // "TEAM:<id>" | "PLAYER:<id>" -> market id
  /** "now" for the simulated season */
  now: number;
}
