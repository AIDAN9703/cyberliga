"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { AnimatePresence, motion } from "framer-motion";
import { MatchScene } from "./MatchScene";
import { Crest } from "@/components/Crest";
import type { Match, Nation, Player } from "@/lib/types";
import type { BallPos, Clock } from "./types";

const SPEEDS = [
  { label: "SLOW", v: 3 },
  { label: "LIVE", v: 6 },
  { label: "FAST", v: 13 },
];

export function MatchViewer({
  match,
  homeNation,
  awayNation,
  homePlayers,
  awayPlayers,
}: {
  match: Match;
  homeNation: Nation;
  awayNation: Nation;
  homePlayers: Player[];
  awayPlayers: Player[];
}) {
  const clock = useRef<Clock>({ minute: 0, playing: true, celebrate: 0, celebrateSide: null }).current;
  const ball = useRef<BallPos>({ x: 0, z: 0 }).current;
  const speedRef = useRef(6);
  const lastMin = useRef(-1);

  const [minute, setMinute] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [speedIdx, setSpeedIdx] = useState(1);
  const [goalFlash, setGoalFlash] = useState<{ side: "home" | "away"; key: number; scorer?: string } | null>(null);

  const byId = useMemo(() => {
    const m: Record<string, Player> = {};
    for (const p of [...homePlayers, ...awayPlayers]) m[p.id] = p;
    return m;
  }, [homePlayers, awayPlayers]);

  const goalEvents = useMemo(
    () => match.events.filter((e) => e.type === "GOAL").sort((a, b) => a.minute - b.minute),
    [match.events]
  );

  const onTick = useCallback(
    (mNow: number) => {
      const fm = Math.floor(mNow);
      if (fm === lastMin.current) return;
      const prev = lastMin.current;
      lastMin.current = fm;
      setMinute(fm);
      if (mNow >= 90 && playing) setPlaying(false);
      // any goal crossed between prev and fm?
      const crossed = goalEvents.find((g) => g.minute > prev && g.minute <= fm);
      if (crossed && crossed.team) {
        clock.celebrate = 1;
        clock.celebrateSide = crossed.team as "home" | "away";
        setGoalFlash({
          side: crossed.team as "home" | "away",
          key: Date.now(),
          scorer: crossed.playerId ? byId[crossed.playerId]?.name : undefined,
        });
      }
    },
    [goalEvents, byId, clock, playing]
  );

  const homeGoals = goalEvents.filter((g) => g.team === "home" && g.minute <= minute).length;
  const awayGoals = goalEvents.filter((g) => g.team === "away" && g.minute <= minute).length;

  const togglePlay = () => {
    const next = !playing;
    setPlaying(next);
    clock.playing = next;
    if (next && clock.minute >= 90) {
      clock.minute = 0;
      lastMin.current = -1;
      setMinute(0);
    }
  };
  const restart = () => {
    clock.minute = 0;
    clock.playing = true;
    lastMin.current = -1;
    setMinute(0);
    setPlaying(true);
  };
  const setSpeed = (i: number) => {
    setSpeedIdx(i);
    speedRef.current = SPEEDS[i].v;
  };

  const feed = useMemo(
    () =>
      match.events
        .filter((e) => e.minute <= minute && e.type !== "KICKOFF")
        .sort((a, b) => b.minute - a.minute)
        .slice(0, 30),
    [match.events, minute]
  );

  const flashColor = goalFlash
    ? (goalFlash.side === "home" ? homeNation : awayNation).colors.primary
    : "#fff";

  return (
    <div className="relative card overflow-hidden">
      <div className="relative h-[420px] sm:h-[560px] bg-[#05070f]">
        <Canvas camera={{ position: [0, 30, 54], fov: 45 }} dpr={[1, 1.8]} gl={{ antialias: true }}>
          <MatchScene
            match={match}
            homeNation={homeNation}
            awayNation={awayNation}
            homePlayers={homePlayers}
            awayPlayers={awayPlayers}
            clock={clock}
            ball={ball}
            speedRef={speedRef}
            onTick={onTick}
          />
        </Canvas>

        {/* scoreboard */}
        <div className="absolute top-3 left-1/2 -translate-x-1/2 glass rounded-xl px-3 py-2 flex items-center gap-3 shadow-lg">
          <div className="flex items-center gap-2">
            <Crest nation={homeNation} size={28} />
            <span className="font-display text-lg hidden sm:inline">{homeNation.code}</span>
          </div>
          <div className="font-display text-3xl tabular-nums neon-text px-1">
            {homeGoals}<span className="text-muted mx-1">-</span>{awayGoals}
          </div>
          <div className="flex items-center gap-2">
            <span className="font-display text-lg hidden sm:inline">{awayNation.code}</span>
            <Crest nation={awayNation} size={28} />
          </div>
          <div className="ml-2 pl-3 border-l border-line">
            <span className="font-pixel text-[10px] text-pitch">{minute}'</span>
          </div>
        </div>

        {/* stage badge */}
        <div className="absolute top-3 left-3 chip text-gold glass rounded-lg px-2 py-1">
          🏆 {match.stage}
        </div>

        {/* event feed */}
        <div className="absolute bottom-3 left-3 w-56 max-h-44 overflow-hidden glass rounded-xl p-2 hidden sm:block">
          <div className="chip text-muted px-1 pb-1">Live feed</div>
          <div className="space-y-1 overflow-y-auto max-h-32 no-scrollbar">
            {feed.length === 0 && <div className="text-xs text-muted px-1">Kick-off…</div>}
            {feed.map((e, i) => (
              <FeedRow key={i} ev={e} byId={byId} home={homeNation} away={awayNation} />
            ))}
          </div>
        </div>

        {/* controls */}
        <div className="absolute bottom-3 right-3 flex items-center gap-2">
          <button onClick={togglePlay} className="btn btn-primary px-3 py-2 text-sm">
            {playing ? "❚❚" : minute >= 90 ? "↻ Replay" : "▶"}
          </button>
          <button onClick={restart} className="btn btn-ghost px-3 py-2 text-sm">↻</button>
          <div className="flex glass rounded-lg overflow-hidden">
            {SPEEDS.map((s, i) => (
              <button
                key={s.label}
                onClick={() => setSpeed(i)}
                className={`px-2.5 py-2 text-[10px] font-pixel transition-colors ${
                  speedIdx === i ? "bg-pitch text-[#04130b]" : "text-muted hover:text-fg"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* GOAL flash */}
        <AnimatePresence>
          {goalFlash && (
            <motion.div
              key={goalFlash.key}
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.4 }}
              transition={{ duration: 0.4 }}
              onAnimationComplete={() => setTimeout(() => setGoalFlash(null), 1400)}
              className="absolute inset-0 grid place-items-center pointer-events-none"
              style={{ background: `radial-gradient(circle, ${flashColor}22, transparent 60%)` }}
            >
              <div className="text-center">
                <div className="font-display text-7xl sm:text-8xl" style={{ color: flashColor, textShadow: `0 0 30px ${flashColor}` }}>
                  GOAL!
                </div>
                {goalFlash.scorer && (
                  <div className="font-display text-2xl mt-1">{goalFlash.scorer}</div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="flex items-center justify-between px-4 py-2 text-[11px] text-muted border-t border-line">
        <span>Drag to orbit · scroll to zoom</span>
        <span className="font-pixel text-[9px]">seed {match.rngSeed.slice(-8)}</span>
      </div>
    </div>
  );
}

function FeedRow({
  ev,
  byId,
  home,
  away,
}: {
  ev: import("@/lib/types").MatchEvent;
  byId: Record<string, Player>;
  home: Nation;
  away: Nation;
}) {
  const nation = ev.team === "home" ? home : ev.team === "away" ? away : null;
  const name = ev.playerId ? byId[ev.playerId]?.name : "";
  const icon =
    ev.type === "GOAL" ? "⚽" : ev.type === "YELLOW" ? "🟨" : ev.type === "RED" ? "🟥" : ev.type === "SAVE" ? "🧤" : ev.type === "HALFTIME" ? "⏸" : ev.type === "FULLTIME" ? "🏁" : "•";
  return (
    <div className="flex items-center gap-1.5 text-xs px-1">
      <span className="font-pixel text-[9px] text-muted w-5">{ev.minute}'</span>
      <span>{icon}</span>
      {nation && <span className="chip" style={{ color: nation.colors.accent }}>{nation.code}</span>}
      <span className="truncate text-fg/90">{name || ev.type.toLowerCase()}</span>
    </div>
  );
}
