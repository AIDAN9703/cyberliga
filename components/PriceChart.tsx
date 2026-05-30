"use client";

import { useMemo, useState } from "react";

/** Interactive area chart with hover crosshair. Prices are in Coins. */
export function PriceChart({
  points,
  labels,
  height = 220,
}: {
  points: number[];
  labels?: string[];
  height?: number;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const width = 720;
  const pad = 8;

  const { d, area, coords, min, max, up } = useMemo(() => {
    const min = Math.min(...points);
    const max = Math.max(...points);
    const range = max - min || 1;
    const up = points[points.length - 1] >= points[0];
    const stepX = (width - pad * 2) / (points.length - 1 || 1);
    const coords = points.map((p, i) => {
      const x = pad + i * stepX;
      const y = height - pad - ((p - min) / range) * (height - pad * 2);
      return [x, y] as const;
    });
    const d = coords.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
    const area = `${d} L${width - pad},${height} L${pad},${height} Z`;
    return { d, area, coords, min, max, up };
  }, [points, height]);

  const stroke = up ? "var(--color-pitch)" : "var(--color-magenta)";

  return (
    <div className="relative w-full">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full"
        style={{ height }}
        onMouseLeave={() => setHover(null)}
        onMouseMove={(e) => {
          const rect = (e.target as SVGElement).closest("svg")!.getBoundingClientRect();
          const x = ((e.clientX - rect.left) / rect.width) * width;
          const idx = Math.round(((x - pad) / (width - pad * 2)) * (points.length - 1));
          setHover(Math.max(0, Math.min(points.length - 1, idx)));
        }}
      >
        <defs>
          <linearGradient id="chart-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={stroke} stopOpacity="0.28" />
            <stop offset="100%" stopColor={stroke} stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((f) => (
          <line key={f} x1={pad} x2={width - pad} y1={height * f} y2={height * f} stroke="var(--color-line)" strokeWidth="1" strokeDasharray="3 5" opacity="0.5" />
        ))}
        <path d={area} fill="url(#chart-fill)" />
        <path d={d} fill="none" stroke={stroke} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
        {hover !== null && (
          <>
            <line x1={coords[hover][0]} x2={coords[hover][0]} y1={pad} y2={height - pad} stroke="var(--color-cyan)" strokeWidth="1" opacity="0.6" />
            <circle cx={coords[hover][0]} cy={coords[hover][1]} r="4" fill="var(--color-cyan)" stroke="#04130b" strokeWidth="1.5" />
          </>
        )}
      </svg>
      <div className="flex justify-between text-[11px] text-muted mt-1 px-1">
        <span>◇ {min.toLocaleString(undefined, { maximumFractionDigits: 1 })}</span>
        {hover !== null && labels?.[hover] && (
          <span className="text-cyan font-semibold">
            {labels[hover]} · {points[hover].toLocaleString(undefined, { maximumFractionDigits: 2 })} ◎
          </span>
        )}
        <span>▲ {max.toLocaleString(undefined, { maximumFractionDigits: 1 })}</span>
      </div>
    </div>
  );
}
