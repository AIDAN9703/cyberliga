"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { buildBallPath, buildSpots } from "@/lib/matchMotion";
import type { Match, Nation, Player } from "@/lib/types";
import { VoxelPlayer } from "./VoxelPlayer";
import { Ball } from "./Ball";
import { Stadium } from "./Stadium";
import type { BallPos, Clock } from "./types";

function darken(hex: string, amt = 0.7): string {
  const c = hex.replace("#", "");
  const n = parseInt(c.length === 3 ? c.replace(/(.)/g, "$1$1") : c, 16);
  const r = Math.floor(((n >> 16) & 255) * amt);
  const g = Math.floor(((n >> 8) & 255) * amt);
  const b = Math.floor((n & 255) * amt);
  return `rgb(${r},${g},${b})`;
}

function Driver({
  clock,
  speedRef,
  onTick,
}: {
  clock: Clock;
  speedRef: { current: number };
  onTick: (m: number) => void;
}) {
  useFrame((_, dt) => {
    const d = Math.min(dt, 0.05);
    if (clock.playing) {
      clock.minute = Math.min(90, clock.minute + d * speedRef.current);
      if (clock.minute >= 90) clock.playing = false;
    }
    if (clock.celebrate > 0) clock.celebrate = Math.max(0, clock.celebrate - d * 0.7);
    onTick(clock.minute);
  });
  return null;
}

export function MatchScene({
  match,
  homeNation,
  awayNation,
  homePlayers,
  awayPlayers,
  clock,
  ball,
  speedRef,
  onTick,
}: {
  match: Match;
  homeNation: Nation;
  awayNation: Nation;
  homePlayers: Player[];
  awayPlayers: Player[];
  clock: Clock;
  ball: BallPos;
  speedRef: { current: number };
  onTick: (m: number) => void;
}) {
  const homeSpots = useMemo(() => buildSpots(homePlayers, "home"), [homePlayers]);
  const awaySpots = useMemo(() => buildSpots(awayPlayers, "away"), [awayPlayers]);
  const path = useMemo(() => buildBallPath(match, match.rngSeed), [match]);

  const homeShirt = homeNation.colors.primary;
  const awayShirt = awayNation.colors.primary;
  const orbit = useRef(null);

  return (
    <>
      <color attach="background" args={["#05070f"]} />
      <fog attach="fog" args={["#05070f", 80, 200]} />

      <ambientLight intensity={0.55} />
      <directionalLight position={[20, 50, 20]} intensity={1.1} color="#ffffff" />
      <pointLight position={[-40, 30, -40]} intensity={400} distance={120} color="#2ad4ff" />
      <pointLight position={[40, 30, 40]} intensity={400} distance={120} color="#ff2d95" />

      <Stadium homeColor={homeShirt} awayColor={awayShirt} />

      {homeSpots.map((s, i) => (
        <VoxelPlayer
          key={s.id}
          spot={s}
          index={i}
          shirt={homeShirt}
          shorts={darken(homeNation.colors.secondary)}
          side="home"
          ball={ball}
          clock={clock}
        />
      ))}
      {awaySpots.map((s, i) => (
        <VoxelPlayer
          key={s.id}
          spot={s}
          index={i}
          shirt={awayShirt}
          shorts={darken(awayNation.colors.secondary)}
          side="away"
          ball={ball}
          clock={clock}
        />
      ))}

      <Ball path={path} ball={ball} clock={clock} />

      <Driver clock={clock} speedRef={speedRef} onTick={onTick} />

      <OrbitControls
        ref={orbit}
        target={[0, 2, 0]}
        enablePan={false}
        minDistance={28}
        maxDistance={90}
        minPolarAngle={0.25}
        maxPolarAngle={Math.PI / 2.15}
        enableDamping
        autoRotate
        autoRotateSpeed={0.35}
      />
    </>
  );
}
