import { NATIONS, type NationSeed } from "./nations";
import {
  ARC_BEATS,
  BACKSTORY_TEMPLATES,
  PERSONALITIES,
  TEAM_ARCS,
  TRAITS,
  makeName,
} from "./names";
import { makeRng, pick, randInt, shuffle, gauss, type RNG } from "./rng";
import { simulateMatch } from "./matchEngine";
import { buyCost, MICRO, spotPrice } from "./market";
import type {
  League,
  Market,
  Match,
  Player,
  Position,
  StandingRow,
  Team,
} from "./types";

const MASTER_SEED = "cyberliga-season-1-v1";
const SEASON_START = Date.UTC(2026, 4, 4, 18, 0, 0); // 4 May 2026
const ROUND_GAP = 8 * 3600 * 1000; // 8h between matchdays
const DAY = 24 * 3600 * 1000;

const FORMATION: Position[] = [
  "GK",
  "DF", "DF", "DF", "DF",
  "MF", "MF", "MF",
  "FW", "FW", "FW",
];

function teamAttributes(rng: RNG, tier: number) {
  const base = 82 - (tier - 1) * 9; // tier1 ~82, tier4 ~55
  return {
    attack: gauss(rng, base + 2, 6, 35, 96),
    midfield: gauss(rng, base, 6, 35, 96),
    defense: gauss(rng, base - 1, 6, 35, 96),
  };
}

function buildTeam(rng: RNG, n: NationSeed): Team {
  const attrs = teamAttributes(rng, n.tier);
  return {
    id: n.id,
    nationId: n.id,
    name: n.name,
    shortName: n.code,
    arenaName: n.arena,
    arenaCapacity: randInt(rng, 38000, 84000),
    attack: attrs.attack,
    midfield: attrs.midfield,
    defense: attrs.defense,
    form: 50,
    morale: 55,
    lore: {
      identity: n.style,
      fanbaseName: n.fanbase,
      motto: n.motto,
      founded: randInt(rng, 1899, 1974),
      history: [],
      rivalries: [],
      openArcs: [pick(rng, TEAM_ARCS)],
    },
    playerIds: [],
  };
}

function buildPlayers(rng: RNG, team: Team, n: NationSeed): Player[] {
  const players: Player[] = [];
  const teamStrength = (team.attack + team.midfield + team.defense) / 3;
  const numbers = shuffle(rng, Array.from({ length: 30 }, (_, i) => i + 1));
  FORMATION.forEach((pos, i) => {
    const posBonus =
      pos === "FW" ? team.attack : pos === "MF" ? team.midfield : pos === "DF" ? team.defense : team.defense - 2;
    const rating = gauss(rng, (teamStrength + posBonus) / 2, 7, 40, 97);
    const name = makeName(rng, n.lang);
    const backstory = pick(rng, BACKSTORY_TEMPLATES)(name.split(" ")[0], n.name);
    const traits = shuffle(rng, TRAITS).slice(0, randInt(rng, 2, 3));
    players.push({
      id: `${team.id}-p${i + 1}`,
      teamId: team.id,
      name,
      number: numbers[i],
      position: pos,
      rating,
      form: 50,
      goals: 0,
      assists: 0,
      apps: 0,
      lore: {
        backstory,
        personality: pick(rng, PERSONALITIES),
        traits,
        arc: [pick(rng, ARC_BEATS)],
      },
    });
  });
  team.playerIds = players.map((p) => p.id);
  return players;
}

/** Circle method: double round-robin schedule for an even number of teams. */
function roundRobin(teamIds: string[]): { home: string; away: string }[][] {
  const n = teamIds.length;
  const arr = teamIds.slice();
  const rounds: { home: string; away: string }[][] = [];
  const half = n / 2;
  for (let r = 0; r < n - 1; r++) {
    const fixtures: { home: string; away: string }[] = [];
    for (let i = 0; i < half; i++) {
      const a = arr[i];
      const b = arr[n - 1 - i];
      // alternate home/away by round for fairness
      if ((r + i) % 2 === 0) fixtures.push({ home: a, away: b });
      else fixtures.push({ home: b, away: a });
    }
    rounds.push(fixtures);
    // rotate, keeping first fixed
    arr.splice(1, 0, arr.pop()!);
  }
  // second leg = reversed venues
  const second = rounds.map((rd) => rd.map((f) => ({ home: f.away, away: f.home })));
  return [...rounds, ...second];
}

function seedFor(matchId: string): string {
  return `${MASTER_SEED}|${matchId}`;
}

export function generateLeague(): League {
  const rng = makeRng(MASTER_SEED);

  const nations: League["nations"] = {};
  const teams: League["teams"] = {};
  const players: League["players"] = {};
  for (const n of NATIONS) {
    nations[n.id] = {
      id: n.id,
      name: n.name,
      code: n.code,
      colors: n.colors,
      flag: n.flag,
    };
    const team = buildTeam(rng, n);
    teams[team.id] = team;
    for (const p of buildPlayers(rng, team, n)) players[p.id] = p;
  }

  // Rivalries: pair teams up
  const ids = Object.keys(teams);
  const rivalryPairs: [string, string][] = [
    ["solaria", "pyralis"],
    ["nordvik", "glacia"],
    ["cobalt", "crimsonia"],
    ["aurelia", "umbra"],
    ["zephyria", "volantis"],
    ["verdania", "terranova"],
  ];
  for (const [a, b] of rivalryPairs) {
    const intensity = randInt(rng, 6, 10);
    teams[a].lore.rivalries.push({ teamId: b, intensity, origin: "a feud written in fire" });
    teams[b].lore.rivalries.push({ teamId: a, intensity, origin: "a feud written in fire" });
  }

  // ── Fixtures ──
  const scheduleRounds = roundRobin(ids);
  const matches: Match[] = [];
  scheduleRounds.forEach((rd, ri) => {
    const round = ri + 1;
    rd.forEach((f, fi) => {
      const id = `m-r${round}-${fi}`;
      matches.push({
        id,
        round,
        isPlayoff: false,
        stage: "League Stage",
        homeTeamId: f.home,
        awayTeamId: f.away,
        scheduledAt: SEASON_START + ri * ROUND_GAP,
        status: "SCHEDULED",
        rngSeed: seedFor(id),
        homeGoals: null,
        awayGoals: null,
        events: [],
      });
    });
  });

  const lastLeagueTime = SEASON_START + (scheduleRounds.length - 1) * ROUND_GAP;

  // "now" sits during the semi-finals (set after we know playoff timings)
  const qfTime = lastLeagueTime + 2 * DAY;
  const sfTime = qfTime + 2 * DAY;
  const finalTime = sfTime + 3 * DAY;
  const NOW = sfTime + 40 * 60 * 1000; // 40 min into the semis

  // ── Simulate every league match that has kicked off ──
  const simAndApply = (m: Match, forceLive = false) => {
    const home = teams[m.homeTeamId];
    const away = teams[m.awayTeamId];
    const hp = home.playerIds.map((id) => players[id]);
    const ap = away.playerIds.map((id) => players[id]);
    const res = simulateMatch(
      { attack: home.attack, midfield: home.midfield, defense: home.defense, form: home.form },
      { attack: away.attack, midfield: away.midfield, defense: away.defense, form: away.form },
      hp,
      ap,
      m.rngSeed
    );
    m.homeGoals = res.homeGoals;
    m.awayGoals = res.awayGoals;
    m.lambdaHome = res.lambdaHome;
    m.lambdaAway = res.lambdaAway;
    m.events = res.events;
    m.status = forceLive ? "LIVE" : "FINAL";

    // tally player stats
    for (const p of [...hp, ...ap]) p.apps += 1;
    for (const e of res.events) {
      if (e.type === "GOAL" && e.playerId) {
        const scorer = players[e.playerId];
        if (scorer) scorer.goals += 1;
        if (e.detail && players[e.detail]) players[e.detail].assists += 1;
      }
    }
    // form / morale nudges
    const applyForm = (t: Team, delta: number) => {
      t.form = Math.max(10, Math.min(95, t.form + delta));
      t.morale = Math.max(10, Math.min(95, t.morale + Math.round(delta * 0.7)));
    };
    if (res.homeGoals > res.awayGoals) {
      applyForm(home, 8);
      applyForm(away, -7);
    } else if (res.homeGoals < res.awayGoals) {
      applyForm(home, -7);
      applyForm(away, 8);
    } else {
      applyForm(home, 1);
      applyForm(away, 1);
    }
  };

  for (const m of matches) {
    if (m.scheduledAt <= NOW) simAndApply(m);
  }

  // ── Standings (league only, FINAL) ──
  const standings = computeStandings(matches, ids);
  const ranked = standings.map((s) => s.teamId);

  // ── Playoffs: top 8 single-leg knockout ──
  const top8 = ranked.slice(0, 8);
  const qfPairs: [string, string][] = [
    [top8[0], top8[7]],
    [top8[3], top8[4]],
    [top8[1], top8[6]],
    [top8[2], top8[5]],
  ];
  const qfMatches: Match[] = qfPairs.map((p, i) => ({
    id: `m-qf-${i}`,
    round: 1,
    isPlayoff: true,
    stage: "Quarter-final",
    homeTeamId: p[0],
    awayTeamId: p[1],
    scheduledAt: qfTime + i * 0, // same matchday
    status: "SCHEDULED",
    rngSeed: seedFor(`m-qf-${i}`),
    homeGoals: null,
    awayGoals: null,
    events: [],
  }));
  qfMatches.forEach((m) => simAndApply(m));
  const qfWinners = qfMatches.map(decideWinner);

  const sfPairs: [string, string][] = [
    [qfWinners[0], qfWinners[1]],
    [qfWinners[2], qfWinners[3]],
  ];
  const sfMatches: Match[] = sfPairs.map((p, i) => ({
    id: `m-sf-${i}`,
    round: 1,
    isPlayoff: true,
    stage: "Semi-final",
    homeTeamId: p[0],
    awayTeamId: p[1],
    scheduledAt: sfTime,
    status: "SCHEDULED",
    rngSeed: seedFor(`m-sf-${i}`),
    homeGoals: null,
    awayGoals: null,
    events: [],
  }));
  // SF 0 has finished; SF 1 is the LIVE featured match
  simAndApply(sfMatches[0]);
  simAndApply(sfMatches[1], true);
  const sfWinners = sfMatches.map(decideWinner);

  const finalMatch: Match = {
    id: "m-final",
    round: 1,
    isPlayoff: true,
    stage: "Final",
    homeTeamId: sfWinners[0],
    awayTeamId: sfWinners[1],
    scheduledAt: finalTime,
    status: "SCHEDULED",
    rngSeed: seedFor("m-final"),
    homeGoals: null,
    awayGoals: null,
    events: [],
  };

  const allMatches = [...matches, ...qfMatches, ...sfMatches, finalMatch];

  // ── Markets ──
  const markets: League["markets"] = {};
  const marketByAsset: League["marketByAsset"] = {};
  const standingPos: Record<string, number> = {};
  ranked.forEach((id, i) => (standingPos[id] = i));

  for (const team of Object.values(teams)) {
    const popularity =
      (team.attack + team.midfield + team.defense) / 3 +
      (12 - (standingPos[team.id] ?? 6)) * 2 +
      (team.form - 50) * 0.4;
    const mkt = buildMarket(
      rng,
      `mkt-team-${team.id}`,
      "TEAM",
      { teamId: team.id },
      popularity,
      teamMatchTimeline(allMatches, team.id, NOW),
      NOW
    );
    markets[mkt.id] = mkt;
    marketByAsset[`TEAM:${team.id}`] = mkt.id;
  }

  for (const player of Object.values(players)) {
    const popularity =
      player.rating + player.goals * 4 + player.assists * 2 + (player.form - 50) * 0.3;
    const mkt = buildMarket(
      rng,
      `mkt-player-${player.id}`,
      "PLAYER",
      { playerId: player.id },
      popularity * 0.8,
      playerMatchTimeline(allMatches, players, player.id, NOW),
      NOW
    );
    markets[mkt.id] = mkt;
    marketByAsset[`PLAYER:${player.id}`] = mkt.id;
  }

  return {
    id: "cyberliga",
    name: "Cyberliga",
    seasonNumber: 1,
    nations,
    teams,
    players,
    matches: allMatches,
    markets,
    marketByAsset,
    now: NOW,
  };
}

function decideWinner(m: Match): string {
  if ((m.homeGoals ?? 0) > (m.awayGoals ?? 0)) return m.homeTeamId;
  if ((m.awayGoals ?? 0) > (m.homeGoals ?? 0)) return m.awayTeamId;
  // penalties — deterministic coin from the seed
  const rng = makeRng(m.rngSeed + "|pens");
  return rng() < 0.5 ? m.homeTeamId : m.awayTeamId;
}

export function computeStandings(matches: Match[], teamIds: string[]): StandingRow[] {
  const rows: Record<string, StandingRow> = {};
  for (const id of teamIds) {
    rows[id] = {
      teamId: id,
      played: 0, won: 0, drawn: 0, lost: 0,
      gf: 0, ga: 0, gd: 0, points: 0, formGuide: [],
    };
  }
  const league = matches
    .filter((m) => !m.isPlayoff && m.status === "FINAL")
    .sort((a, b) => a.scheduledAt - b.scheduledAt);
  for (const m of league) {
    const h = rows[m.homeTeamId];
    const a = rows[m.awayTeamId];
    const hg = m.homeGoals ?? 0;
    const ag = m.awayGoals ?? 0;
    h.played++; a.played++;
    h.gf += hg; h.ga += ag; a.gf += ag; a.ga += hg;
    if (hg > ag) {
      h.won++; h.points += 3; a.lost++;
      h.formGuide.push("W"); a.formGuide.push("L");
    } else if (hg < ag) {
      a.won++; a.points += 3; h.lost++;
      h.formGuide.push("L"); a.formGuide.push("W");
    } else {
      h.drawn++; a.drawn++; h.points++; a.points++;
      h.formGuide.push("D"); a.formGuide.push("D");
    }
  }
  for (const r of Object.values(rows)) {
    r.gd = r.gf - r.ga;
    r.formGuide = r.formGuide.slice(-5);
  }
  return Object.values(rows).sort(
    (a, b) => b.points - a.points || b.gd - a.gd || b.gf - a.gf || a.teamId.localeCompare(b.teamId)
  );
}

// ── price-history synthesis ──

type TimelinePoint = { t: number; delta: number };

function teamMatchTimeline(matches: Match[], teamId: string, now: number): TimelinePoint[] {
  return matches
    .filter((m) => (m.homeTeamId === teamId || m.awayTeamId === teamId) && m.status === "FINAL" && m.scheduledAt <= now)
    .sort((a, b) => a.scheduledAt - b.scheduledAt)
    .map((m) => {
      const isHome = m.homeTeamId === teamId;
      const gf = (isHome ? m.homeGoals : m.awayGoals) ?? 0;
      const ga = (isHome ? m.awayGoals : m.homeGoals) ?? 0;
      const win = gf > ga ? 1 : gf < ga ? -1 : 0;
      const playoffMult = m.isPlayoff ? 2.2 : 1;
      return { t: m.scheduledAt, delta: (win * 0.14 + (gf - ga) * 0.02) * playoffMult };
    });
}

function playerMatchTimeline(
  matches: Match[],
  players: Record<string, Player>,
  playerId: string,
  now: number
): TimelinePoint[] {
  const p = players[playerId];
  return matches
    .filter((m) => (m.homeTeamId === p.teamId || m.awayTeamId === p.teamId) && m.status === "FINAL" && m.scheduledAt <= now)
    .sort((a, b) => a.scheduledAt - b.scheduledAt)
    .map((m) => {
      let delta = -0.01; // mild decay if quiet
      for (const e of m.events) {
        if (e.playerId === playerId && e.type === "GOAL") delta += 0.16;
        if (e.detail === playerId && e.type === "GOAL") delta += 0.07;
      }
      const playoffMult = m.isPlayoff ? 2 : 1;
      return { t: m.scheduledAt, delta: delta * playoffMult };
    });
}

function buildMarket(
  rng: RNG,
  id: string,
  assetType: "TEAM" | "PLAYER",
  ref: { teamId?: string; playerId?: string },
  popularity: number,
  timeline: TimelinePoint[],
  now: number
): Market {
  // curve constants in micro-coins
  const p0 = BigInt(Math.round((assetType === "TEAM" ? 2 : 0.8) * 1e6));
  const k = BigInt(Math.round((assetType === "TEAM" ? 0.004 : 0.01) * 1e6));

  // synthesize a price path; start price from popularity
  const startPrice = Math.max(0.5, popularity / (assetType === "TEAM" ? 24 : 60));
  let price = startPrice;
  const history: { t: number; price: bigint }[] = [];
  const startT = timeline.length ? timeline[0].t - ROUND_GAP : now - 10 * ROUND_GAP;
  history.push({ t: startT, price: BigInt(Math.round(price * 1e6)) });
  for (const pt of timeline) {
    const noise = (rng() - 0.5) * 0.06;
    price = Math.max(0.3, price * (1 + pt.delta + noise));
    history.push({ t: pt.t, price: BigInt(Math.round(price * 1e6)) });
  }

  // current supply derived so that spot price == last price: supply = (price - p0)/k
  const lastPriceMicro = history[history.length - 1].price;
  let supply = (lastPriceMicro - p0) / k;
  if (supply < 0n) supply = 0n;
  const reserve = buyCost(0n, supply, p0, k);

  // align the very last history point exactly to the curve spot for consistency
  history[history.length - 1].price = spotPrice(supply, p0, k);

  return {
    id,
    assetType,
    teamId: ref.teamId,
    playerId: ref.playerId,
    supply,
    reserve,
    p0,
    k,
    history,
  };
}

void MICRO;
