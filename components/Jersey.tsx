import type { Nation } from "@/lib/types";
import { Crest } from "./Crest";

/** Procedural team kit. Pattern is derived from the nation's flag. */
export function Jersey({
  nation,
  number,
  size = 200,
  showCrest = true,
}: {
  nation: Nation;
  number?: number;
  size?: number;
  showCrest?: boolean;
}) {
  const { primary, secondary, accent } = nation.colors;
  const clip = `kit-${nation.id}`;
  const body =
    "M50 12 C40 12 34 14 30 16 L14 28 L24 46 L31 41 L31 100 L69 100 L69 41 L76 46 L86 28 L70 16 C66 14 60 12 50 12 Z";
  const pattern = nation.flag.pattern;

  return (
    <div className="relative" style={{ width: size, height: size * 1.1 }}>
      <svg viewBox="0 0 100 110" width={size} height={size * 1.1} style={{ filter: "drop-shadow(0 8px 20px rgba(0,0,0,0.5))" }}>
        <defs>
          <clipPath id={clip}>
            <path d={body} />
          </clipPath>
          <linearGradient id={`${clip}-sheen`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fff" stopOpacity="0.18" />
            <stop offset="45%" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* base shirt */}
        <path d={body} fill={primary} />

        {/* flag-derived pattern, clipped to the shirt */}
        <g clipPath={`url(#${clip})`}>
          {pattern === "vertical" && (
            <>
              <rect x="42" y="0" width="7" height="110" fill={secondary} />
              <rect x="51" y="0" width="7" height="110" fill={secondary} />
            </>
          )}
          {pattern === "horizontal" && (
            <>
              <rect x="0" y="50" width="100" height="9" fill={secondary} />
              <rect x="0" y="68" width="100" height="9" fill={secondary} />
            </>
          )}
          {(pattern === "diagonal" || pattern === "chevron") && (
            <polygon points="0,110 100,30 100,55 0,110" fill={secondary} opacity="0.92" />
          )}
          {pattern === "cross" && (
            <>
              <rect x="44" y="0" width="12" height="110" fill={secondary} />
              <rect x="0" y="44" width="100" height="12" fill={secondary} />
            </>
          )}
          {pattern === "sun" && (
            <>
              <circle cx="50" cy="74" r="20" fill={secondary} opacity="0.55" />
            </>
          )}
          <rect x="0" y="0" width="100" height="110" fill={`url(#${clip}-sheen)`} />
        </g>

        {/* sleeves accent cuffs */}
        <path d="M14 28 L24 46 L20 49 L10 31 Z" fill={secondary} />
        <path d="M86 28 L76 46 L80 49 L90 31 Z" fill={secondary} />

        {/* collar */}
        <path d="M40 13 Q50 24 60 13 L57 12 Q50 19 43 12 Z" fill={accent} />
        <path d={body} fill="none" stroke={accent} strokeWidth="1.2" strokeOpacity="0.5" />

        {/* number */}
        {number !== undefined && (
          <text
            x="50"
            y="82"
            textAnchor="middle"
            fontFamily="var(--font-display), sans-serif"
            fontSize="34"
            fill="#fff"
            fillOpacity="0.92"
            style={{ paintOrder: "stroke", stroke: "rgba(0,0,0,0.25)", strokeWidth: 1 }}
          >
            {number}
          </text>
        )}
      </svg>

      {showCrest && (
        <div className="absolute" style={{ left: size * 0.3, top: size * 0.34 }}>
          <Crest nation={nation} size={size * 0.16} />
        </div>
      )}
    </div>
  );
}
