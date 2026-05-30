"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { PITCH, type PlayerSpot } from "@/lib/matchMotion";
import type { Clock, BallPos } from "./types";

const SKIN = ["#f1c27d", "#e0ac69", "#c68642", "#8d5524", "#ffdbac"];

export function VoxelPlayer({
  spot,
  index,
  shirt,
  shorts,
  side,
  ball,
  clock,
}: {
  spot: PlayerSpot;
  index: number;
  shirt: string;
  shorts: string;
  side: "home" | "away";
  ball: BallPos;
  clock: Clock;
}) {
  const group = useRef<THREE.Group>(null);
  const legL = useRef<THREE.Mesh>(null);
  const legR = useRef<THREE.Mesh>(null);
  const armL = useRef<THREE.Mesh>(null);
  const armR = useRef<THREE.Mesh>(null);

  const cur = useRef(new THREE.Vector3(spot.base[0], 0, spot.base[1]));
  const facing = useRef(side === "home" ? 1 : -1);
  const phase = useRef(index * 1.37);
  const skin = SKIN[index % SKIN.length];

  useFrame((_, dt) => {
    if (!group.current) return;
    const t = clock.minute;
    const playing = clock.playing;

    // desired position: formation base, pulled toward the ball by role, plus wander
    const bx = ball.x;
    const bz = ball.z;
    const pull = spot.roleChase;
    const wanderX = Math.sin(t * 0.5 + phase.current) * 1.6;
    const wanderZ = Math.cos(t * 0.4 + phase.current * 1.3) * 1.6;
    let dx = spot.base[0] + (bx - spot.base[0]) * pull + wanderX;
    let dz = spot.base[1] + (bz - spot.base[1]) * pull + wanderZ;
    const m = 1.5;
    dx = Math.max(-PITCH.halfX - m, Math.min(PITCH.halfX + m, dx));
    dz = Math.max(-PITCH.halfZ - m, Math.min(PITCH.halfZ + m, dz));

    const target = new THREE.Vector3(dx, 0, dz);
    const prev = cur.current.clone();
    // move toward target
    const lerpAmt = Math.min(1, dt * (1.4 + spot.speed));
    cur.current.lerp(target, playing ? lerpAmt : lerpAmt * 0.2);

    const vel = cur.current.clone().sub(prev);
    const speed = vel.length() / Math.max(dt, 0.001);

    // celebration bounce
    let lift = 0;
    if (clock.celebrate && clock.celebrateSide === side && clock.celebrate > 0) {
      lift = Math.abs(Math.sin(clock.celebrate * 12 + phase.current)) * 1.6;
    }
    group.current.position.set(cur.current.x, lift, cur.current.z);

    // face movement direction
    if (speed > 0.3) {
      facing.current = Math.atan2(vel.x, vel.z);
    }
    group.current.rotation.y = facing.current;

    // running stride
    const stride = Math.min(1, speed / 8) * 0.9;
    const swing = Math.sin(t * 60 * spot.speed + phase.current) * stride;
    if (legL.current) legL.current.rotation.x = swing;
    if (legR.current) legR.current.rotation.x = -swing;
    if (armL.current) armL.current.rotation.x = -swing * 0.8;
    if (armR.current) armR.current.rotation.x = swing * 0.8;
  });

  return (
    <group ref={group}>
      {/* contact shadow */}
      <mesh rotation-x={-Math.PI / 2} position-y={0.02}>
        <circleGeometry args={[0.9, 16]} />
        <meshBasicMaterial color="#000" transparent opacity={0.28} />
      </mesh>
      {/* legs */}
      <mesh ref={legL} position={[-0.28, 1.0, 0]}>
        <boxGeometry args={[0.36, 1.0, 0.4]} />
        <meshStandardMaterial color={shorts} />
      </mesh>
      <mesh ref={legR} position={[0.28, 1.0, 0]}>
        <boxGeometry args={[0.36, 1.0, 0.4]} />
        <meshStandardMaterial color={shorts} />
      </mesh>
      {/* torso */}
      <mesh position={[0, 1.9, 0]}>
        <boxGeometry args={[1.1, 1.1, 0.7]} />
        <meshStandardMaterial color={shirt} />
      </mesh>
      {/* arms */}
      <mesh ref={armL} position={[-0.72, 2.0, 0]}>
        <boxGeometry args={[0.3, 1.0, 0.34]} />
        <meshStandardMaterial color={shirt} />
      </mesh>
      <mesh ref={armR} position={[0.72, 2.0, 0]}>
        <boxGeometry args={[0.3, 1.0, 0.34]} />
        <meshStandardMaterial color={shirt} />
      </mesh>
      {/* head */}
      <mesh position={[0, 2.85, 0]}>
        <boxGeometry args={[0.72, 0.72, 0.72]} />
        <meshStandardMaterial color={skin} />
      </mesh>
      {/* hair cap */}
      <mesh position={[0, 3.2, -0.04]}>
        <boxGeometry args={[0.76, 0.22, 0.76]} />
        <meshStandardMaterial color="#241a12" />
      </mesh>
    </group>
  );
}
