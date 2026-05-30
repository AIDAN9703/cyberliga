"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { PITCH } from "@/lib/matchMotion";

const LX = PITCH.halfX;
const LZ = PITCH.halfZ;

function makeCrowdTexture(a: string, b: string): THREE.DataTexture {
  const w = 96;
  const h = 48;
  const size = w * h;
  const data = new Uint8Array(size * 4);
  const ca = new THREE.Color(a);
  const cb = new THREE.Color(b);
  const dark = new THREE.Color("#0a1020");
  for (let i = 0; i < size; i++) {
    const r = Math.random();
    const c = r < 0.34 ? ca : r < 0.68 ? cb : dark;
    const j = Math.random() * 0.5 + 0.6;
    data[i * 4] = Math.min(255, c.r * 255 * j);
    data[i * 4 + 1] = Math.min(255, c.g * 255 * j);
    data[i * 4 + 2] = Math.min(255, c.b * 255 * j);
    data[i * 4 + 3] = 255;
  }
  const tex = new THREE.DataTexture(data, w, h);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.needsUpdate = true;
  return tex;
}

function Line({
  w,
  d,
  x = 0,
  z = 0,
}: {
  w: number;
  d: number;
  x?: number;
  z?: number;
}) {
  return (
    <mesh position={[x, 0.06, z]} rotation-x={-Math.PI / 2}>
      <planeGeometry args={[w, d]} />
      <meshBasicMaterial color="#eafff5" transparent opacity={0.85} />
    </mesh>
  );
}

function Goal({ side }: { side: 1 | -1 }) {
  const x = side * LX;
  const post = "#f2fbff";
  return (
    <group position={[x, 0, 0]}>
      <mesh position={[0, 1.6, -3.4]}>
        <boxGeometry args={[0.25, 3.2, 0.25]} />
        <meshStandardMaterial color={post} emissive={post} emissiveIntensity={0.2} />
      </mesh>
      <mesh position={[0, 1.6, 3.4]}>
        <boxGeometry args={[0.25, 3.2, 0.25]} />
        <meshStandardMaterial color={post} emissive={post} emissiveIntensity={0.2} />
      </mesh>
      <mesh position={[0, 3.2, 0]}>
        <boxGeometry args={[0.25, 0.25, 7.05]} />
        <meshStandardMaterial color={post} emissive={post} emissiveIntensity={0.2} />
      </mesh>
      {/* net */}
      <mesh position={[side * 0.9, 1.6, 0]} rotation-y={Math.PI / 2}>
        <planeGeometry args={[6.8, 3.2]} />
        <meshStandardMaterial color="#cfe" transparent opacity={0.12} side={THREE.DoubleSide} wireframe />
      </mesh>
    </group>
  );
}

function Stand({
  pos,
  rotY,
  length,
  tex,
}: {
  pos: [number, number, number];
  rotY: number;
  length: number;
  tex: THREE.DataTexture;
}) {
  return (
    <group position={pos} rotation-y={rotY}>
      {/* base wall */}
      <mesh position={[0, 1.2, 0]}>
        <boxGeometry args={[length, 2.4, 1]} />
        <meshStandardMaterial color="#0c1426" />
      </mesh>
      {/* raked crowd */}
      <mesh position={[0, 4.2, 3.4]} rotation-x={-Math.PI / 3.4}>
        <planeGeometry args={[length, 9]} />
        <meshStandardMaterial map={tex} side={THREE.DoubleSide} />
      </mesh>
      {/* roof lip */}
      <mesh position={[0, 8.6, 5.2]}>
        <boxGeometry args={[length, 0.4, 2]} />
        <meshStandardMaterial color="#070a14" />
      </mesh>
    </group>
  );
}

function Pylon({ x, z }: { x: number; z: number }) {
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 11, 0]}>
        <boxGeometry args={[0.6, 22, 0.6]} />
        <meshStandardMaterial color="#1a2238" />
      </mesh>
      <mesh position={[0, 22.4, 0]}>
        <boxGeometry args={[4, 1.4, 1.4]} />
        <meshStandardMaterial color="#fff8e0" emissive="#fff3c0" emissiveIntensity={1.4} />
      </mesh>
      <pointLight position={[0, 21, 0]} intensity={120} distance={70} color="#fff6dd" />
    </group>
  );
}

export function Stadium({
  homeColor,
  awayColor,
}: {
  homeColor: string;
  awayColor: string;
}) {
  const crowd = useMemo(() => makeCrowdTexture(homeColor, awayColor), [homeColor, awayColor]);
  const stripes = useMemo(() => Array.from({ length: 10 }, (_, i) => i), []);

  return (
    <group>
      {/* field base */}
      <mesh rotation-x={-Math.PI / 2} position-y={0}>
        <planeGeometry args={[LX * 2 + 8, LZ * 2 + 8]} />
        <meshStandardMaterial color="#0a7a45" />
      </mesh>
      {/* mow stripes */}
      {stripes.map((i) => (
        <mesh key={i} rotation-x={-Math.PI / 2} position={[-LX + (i + 0.5) * ((LX * 2) / 10), 0.02, 0]}>
          <planeGeometry args={[(LX * 2) / 10, LZ * 2]} />
          <meshStandardMaterial color={i % 2 === 0 ? "#119a55" : "#0c8a4b"} />
        </mesh>
      ))}

      {/* markings */}
      <Line w={LX * 2} d={0.3} />
      <Line w={0.3} d={LZ * 2} />
      {/* centre circle */}
      <mesh position={[0, 0.06, 0]} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[5.4, 5.7, 48]} />
        <meshBasicMaterial color="#eafff5" transparent opacity={0.85} side={THREE.DoubleSide} />
      </mesh>
      {/* penalty boxes */}
      <Line w={0.3} d={20} x={-LX + 11} />
      <Line w={11} d={0.3} x={-LX + 5.5} z={-10} />
      <Line w={11} d={0.3} x={-LX + 5.5} z={10} />
      <Line w={0.3} d={20} x={LX - 11} />
      <Line w={11} d={0.3} x={LX - 5.5} z={-10} />
      <Line w={11} d={0.3} x={LX - 5.5} z={10} />

      <Goal side={1} />
      <Goal side={-1} />

      {/* stands */}
      <Stand pos={[0, 0, -LZ - 4]} rotY={0} length={LX * 2 + 6} tex={crowd} />
      <Stand pos={[0, 0, LZ + 4]} rotY={Math.PI} length={LX * 2 + 6} tex={crowd} />
      <Stand pos={[-LX - 4, 0, 0]} rotY={Math.PI / 2} length={LZ * 2 + 6} tex={crowd} />
      <Stand pos={[LX + 4, 0, 0]} rotY={-Math.PI / 2} length={LZ * 2 + 6} tex={crowd} />

      {/* floodlights */}
      <Pylon x={-LX - 6} z={-LZ - 6} />
      <Pylon x={LX + 6} z={-LZ - 6} />
      <Pylon x={-LX - 6} z={LZ + 6} />
      <Pylon x={LX + 6} z={LZ + 6} />
    </group>
  );
}
