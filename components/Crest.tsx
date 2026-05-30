import type { Nation } from "@/lib/types";

/** 8-bit style team crest: a shield in the nation's colours with its code. */
export function Crest({
  nation,
  size = 44,
  className = "",
}: {
  nation: Nation;
  size?: number;
  className?: string;
}) {
  const { primary, secondary, accent } = nation.colors;
  const gid = `cg-${nation.id}`;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      className={className}
      style={{ filter: "drop-shadow(0 2px 6px rgba(0,0,0,0.45))" }}
      aria-label={`${nation.name} crest`}
    >
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={primary} />
          <stop offset="100%" stopColor={secondary} />
        </linearGradient>
      </defs>
      {/* shield outline */}
      <path
        d="M24 2 L44 8 V24 C44 36 35 44 24 47 C13 44 4 36 4 24 V8 Z"
        fill={accent}
      />
      <path
        d="M24 5 L41 10 V24 C41 34.5 33 41.5 24 44 C15 41.5 7 34.5 7 24 V10 Z"
        fill={`url(#${gid})`}
        stroke={accent}
        strokeWidth="1"
      />
      {/* chevron accent */}
      <path d="M7 24 L24 32 L41 24 V28 L24 36 L7 28 Z" fill={accent} opacity="0.85" />
      <text
        x="24"
        y="22"
        textAnchor="middle"
        fontFamily="var(--font-pixel), monospace"
        fontSize="8"
        fill="#fff"
        style={{ paintOrder: "stroke", stroke: "rgba(0,0,0,0.4)", strokeWidth: 0.6 }}
      >
        {nation.code}
      </text>
    </svg>
  );
}
