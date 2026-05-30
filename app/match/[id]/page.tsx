import Link from "next/link";
import { notFound } from "next/navigation";
import { getLeague } from "@/lib/league";
import { buildRecap } from "@/lib/recap";
import { MatchStage } from "@/components/match3d/MatchStage";
import { Crest } from "@/components/Crest";
import { fmtDateTime, timeUntil } from "@/lib/format";
import type { Player } from "@/lib/types";

export default async function MatchPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const league = getLeague();
  const match = league.matches.find((m) => m.id === id);
  if (!match) notFound();

  const home = league.teams[match.homeTeamId];
  const away = league.teams[match.awayTeamId];
  const homeNation = league.nations[match.homeTeamId];
  const awayNation = league.nations[match.awayTeamId];
  const homePlayers = home.playerIds.map((p) => league.players[p]);
  const awayPlayers = away.playerIds.map((p) => league.players[p]);
  const recap = buildRecap(match);
  const isScheduled = match.status === "SCHEDULED";

  const goalsInMatch: Record<string, number> = {};
  for (const e of match.events) {
    if (e.type === "GOAL" && e.playerId) goalsInMatch[e.playerId] = (goalsInMatch[e.playerId] ?? 0) + 1;
  }

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-5 py-6">
      <Link href="/" className="text-sm text-muted hover:text-fg">← Back to league</Link>

      <div className="flex items-center justify-between my-4 flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <span className="chip text-gold">🏆 {match.stage}</span>
          <span className="text-sm text-muted">{home.arenaName} · {fmtDateTime(match.scheduledAt)}</span>
        </div>
        {match.status === "LIVE" && (
          <span className="chip text-magenta flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-magenta live-dot" /> LIVE NOW
          </span>
        )}
      </div>

      {isScheduled ? (
        <ScheduledHero
          homeId={home.id}
          awayId={away.id}
          homeName={home.name}
          awayName={away.name}
          homeNation={homeNation}
          awayNation={awayNation}
          when={match.scheduledAt}
          now={league.now}
          stage={match.stage}
        />
      ) : (
        <MatchStage matchId={match.id} />
      )}

      {/* recap + key facts */}
      <div className="grid lg:grid-cols-[1.6fr_1fr] gap-6 mt-6">
        <div className="card p-5">
          <h2 className="font-display text-2xl mb-3">{isScheduled ? "The Preview" : "Match Report"}</h2>
          {isScheduled ? (
            <p className="text-muted leading-relaxed">
              {home.name} ({home.lore.identity}) meet {away.name} ({away.lore.identity}) with everything on the line.
              {" "}Kick-off in {timeUntil(match.scheduledAt, league.now)}. The result will be drawn from a published,
              seed-verifiable simulation — no thumb on the scale.
            </p>
          ) : (
            <div className="space-y-3 text-fg/85 leading-relaxed">
              {recap.split("\n\n").map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          )}
        </div>

        <div className="card p-5">
          <h3 className="font-display text-xl mb-3">The Math</h3>
          <p className="text-xs text-muted mb-4">
            Goals are sampled from a Poisson model on each side&apos;s expected goals (xG).
            Same seed → same result, every time. That&apos;s the anti-rigging guarantee.
          </p>
          {!isScheduled && (
            <div className="space-y-3">
              <XgBar label={home.shortName} value={match.lambdaHome ?? 0} other={match.lambdaAway ?? 0} color={homeNation.colors.primary} />
              <XgBar label={away.shortName} value={match.lambdaAway ?? 0} other={match.lambdaHome ?? 0} color={awayNation.colors.primary} />
            </div>
          )}
          <div className="mt-4 pt-3 border-t border-line font-pixel text-[9px] text-muted break-all">
            seed: {match.rngSeed}
          </div>
        </div>
      </div>

      {/* lineups */}
      <div className="grid sm:grid-cols-2 gap-6 mt-6">
        <Lineup teamId={home.id} title={home.name} players={homePlayers} goals={goalsInMatch} nation={homeNation} />
        <Lineup teamId={away.id} title={away.name} players={awayPlayers} goals={goalsInMatch} nation={awayNation} />
      </div>
    </div>
  );
}

function XgBar({ label, value, other, color }: { label: string; value: number; other: number; color: string }) {
  const max = Math.max(value, other, 1);
  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span className="font-semibold">{label}</span>
        <span className="text-muted tabular-nums">{value.toFixed(2)} xG</span>
      </div>
      <div className="h-2.5 rounded-full bg-ink-2 overflow-hidden">
        <div className="h-full rounded-full" style={{ width: `${(value / max) * 100}%`, background: color }} />
      </div>
    </div>
  );
}

function Lineup({
  teamId,
  title,
  players,
  goals,
  nation,
}: {
  teamId: string;
  title: string;
  players: Player[];
  goals: Record<string, number>;
  nation: import("@/lib/types").Nation;
}) {
  return (
    <div className="card p-4">
      <Link href={`/team/${teamId}`} className="flex items-center gap-2 mb-3 group">
        <Crest nation={nation} size={30} />
        <h3 className="font-display text-xl group-hover:text-pitch transition-colors">{title}</h3>
      </Link>
      <div className="space-y-1">
        {players.map((p) => (
          <Link key={p.id} href={`/player/${p.id}`} className="flex items-center gap-2.5 py-1 px-1.5 rounded-md hover:bg-white/5 transition-colors">
            <span className="font-pixel text-[9px] text-muted w-6">{p.number}</span>
            <span className="chip text-cyan w-7">{p.position}</span>
            <span className="flex-1 text-sm truncate">{p.name}</span>
            {goals[p.id] ? <span className="text-sm">{"⚽".repeat(goals[p.id])}</span> : null}
            <span className="font-display text-sm text-muted">{p.rating}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}

function ScheduledHero({
  homeId, awayId, homeName, awayName, homeNation, awayNation, when, now, stage,
}: {
  homeId: string; awayId: string; homeName: string; awayName: string;
  homeNation: import("@/lib/types").Nation; awayNation: import("@/lib/types").Nation;
  when: number; now: number; stage: string;
}) {
  return (
    <div className="card relative overflow-hidden p-10">
      <div className="absolute inset-0 opacity-25" style={{
        background: `radial-gradient(700px 400px at 15% 0%, ${homeNation.colors.primary}, transparent 60%), radial-gradient(700px 400px at 85% 100%, ${awayNation.colors.primary}, transparent 60%)`,
      }} />
      <div className="relative flex items-center justify-around">
        <Link href={`/team/${homeId}`} className="flex flex-col items-center gap-3 group">
          <Crest nation={homeNation} size={96} className="animate-float group-hover:scale-105 transition-transform" />
          <span className="font-display text-2xl">{homeName}</span>
        </Link>
        <div className="text-center">
          <div className="font-display text-5xl gold-text">VS</div>
          <div className="chip text-cyan mt-2">in {timeUntil(when, now)}</div>
        </div>
        <Link href={`/team/${awayId}`} className="flex flex-col items-center gap-3 group">
          <Crest nation={awayNation} size={96} className="animate-float group-hover:scale-105 transition-transform" />
          <span className="font-display text-2xl">{awayName}</span>
        </Link>
      </div>
      <div className="relative text-center mt-6 chip text-gold">🏆 {stage} · The stadium awaits</div>
    </div>
  );
}
