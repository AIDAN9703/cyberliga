"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { sampleBall, type BallKey } from "@/lib/matchMotion";
import type { BallPos, Clock } from "./types";

export function Ball({
  path,
  ball,
  clock,
}: {
  path: BallKey[];
  ball: BallPos;
  clock: Clock;
}) {
  const mesh = useRef<THREE.Mesh>(null);
  const prev = useRef({ x: 0, z: 0 });

  useFrame((_, dt) => {
    if (!mesh.current) return;
    const s = sampleBall(path, clock.minute);
    ball.x = s.x;
    ball.z = s.z;
    const moved = Math.hypot(s.x - prev.current.x, s.z - prev.current.z);
    // little hop when travelling fast
    const hop = Math.min(2.2, moved * 4);
    const y = 0.5 + Math.abs(Math.sin(clock.minute * 40)) * hop;
    mesh.current.position.set(s.x, y, s.z);
    mesh.current.rotation.x += (s.z - prev.current.z) * 0.4 + dt;
    mesh.current.rotation.z -= (s.x - prev.current.x) * 0.4;
    prev.current = { x: s.x, z: s.z };
  });

  return (
    <mesh ref={mesh}>
      <icosahedronGeometry args={[0.5, 1]} />
      <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.25} flatShading />
    </mesh>
  );
}
