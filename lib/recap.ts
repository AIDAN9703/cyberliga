import { getLeague } from "./league";
import { makeRng, pick } from "./rng";
import type { Match } from "./types";

/**
 * Deterministic, lore-aware match recap. In production this is the job done by
 * the LLM narrative worker (Section 8); here it's a templated stand-in so the
 * shell reads like real commentary without an API call.
 */
export function buildRecap(match: Match): string {
  if (match.status === "SCHEDULED") return "";
  const league = getLeague();
  const home = league.teams[match.homeTeamId];
  const away = league.teams[match.awayTeamId];
  const rng = makeRng(match.rngSeed + "|recap");
  const hg = match.homeGoals ?? 0;
  const ag = match.awayGoals ?? 0;

  const winner = hg > ag ? home : ag > hg ? away : null;
  const loser = winner ? (winner === home ? away : home) : null;
  const isRivalry = home.lore.rivalries.some((r) => r.teamId === away.id);

  const scorers = match.events
    .filter((e) => e.type === "GOAL" && e.playerId)
    .map((e) => {
      const p = league.players[e.playerId!];
      return { name: p?.name ?? "an unknown", minute: e.minute, side: e.team };
    });

  const lines: string[] = [];

  const openers = winner
    ? [
        `${winner.name} got the job done at ${home.arenaName}, beating ${loser!.name} ${Math.max(hg, ag)}–${Math.min(hg, ag)} in front of a roaring ${home.lore.fanbaseName}.`,
        `It was a statement night for ${winner.name}, who saw off ${loser!.name} ${Math.max(hg, ag)}–${Math.min(hg, ag)}.`,
        `${winner.name} — ${winner.lore.identity} — overpowered ${loser!.name} to win ${Math.max(hg, ag)}–${Math.min(hg, ag)}.`,
      ]
    : [
        `Honours even at ${home.arenaName} as ${home.name} and ${away.name} played out a ${hg}–${ag} draw.`,
        `Neither side could find the killer blow — ${home.name} ${hg}, ${away.name} ${ag}.`,
      ];
  lines.push(pick(rng, openers));

  if (isRivalry) {
    lines.push(
      `The needle was unmistakable: this is a rivalry "${home.lore.rivalries.find((r) => r.teamId === away.id)?.origin}", and ${home.lore.fanbaseName} let the visitors know it from the first whistle.`
    );
  }

  if (scorers.length) {
    const goalText = scorers
      .map((s) => `${s.name} (${s.minute}')`)
      .join(", ");
    lines.push(`On the scoresheet: ${goalText}.`);
  } else {
    lines.push(`A goalless stalemate — one for the defensive purists.`);
  }

  if (winner) {
    const arc = pick(rng, winner.lore.openArcs.length ? winner.lore.openArcs : ["a season to remember"]);
    lines.push(
      `For ${winner.name}, the result feeds the bigger story — ${arc}. "${winner.lore.motto}," as the banners in the ${winner.lore.fanbaseName} read.`
    );
  }

  if (match.isPlayoff && winner) {
    lines.push(`Knockout football has no mercy. ${winner.name} march on; ${loser!.name}'s ${league.name} dream is over for another year.`);
  }

  return lines.join("\n\n");
}
