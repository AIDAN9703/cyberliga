import type { FlagSpec } from "@/lib/types";

/** Procedural flag rendered as inline SVG from a FlagSpec. Server-safe. */
export function Flag({
  spec,
  className = "",
  rounded = true,
}: {
  spec: FlagSpec;
  className?: string;
  rounded?: boolean;
}) {
  const [a, b, c] = spec.bands;
  const emblem = spec.emblem ?? "#ffffff";
  const id = `${spec.pattern}-${spec.bands.join("").replace(/#/g, "")}`;

  return (
    <svg
      viewBox="0 0 60 40"
      className={className}
      preserveAspectRatio="xMidYMid slice"
      style={{ borderRadius: rounded ? 6 : 0, overflow: "hidden" }}
      aria-hidden
    >
      {spec.pattern === "vertical" && (
        <>
          <rect x="0" y="0" width="20" height="40" fill={a} />
          <rect x="20" y="0" width="20" height="40" fill={b ?? a} />
          <rect x="40" y="0" width="20" height="40" fill={c ?? b ?? a} />
        </>
      )}
      {spec.pattern === "horizontal" && (
        <>
          <rect x="0" y="0" width="60" height="13.34" fill={a} />
          <rect x="0" y="13.34" width="60" height="13.34" fill={b ?? a} />
          <rect x="0" y="26.66" width="60" height="13.34" fill={c ?? b ?? a} />
        </>
      )}
      {spec.pattern === "diagonal" && (
        <>
          <rect x="0" y="0" width="60" height="40" fill={a} />
          <polygon points="0,40 60,0 60,40" fill={b ?? a} />
          {c && <polygon points="0,40 30,40 60,20 60,8" fill={c} opacity="0.0" />}
          {c && <polygon points="0,40 0,28 38,0 60,0" fill="none" />}
        </>
      )}
      {spec.pattern === "cross" && (
        <>
          <rect x="0" y="0" width="60" height="40" fill={a} />
          <rect x="22" y="0" width="10" height="40" fill={b ?? a} />
          <rect x="0" y="15" width="60" height="10" fill={b ?? a} />
          <rect x="24.5" y="0" width="5" height="40" fill={emblem} opacity="0.55" />
          <rect x="0" y="17.5" width="60" height="5" fill={emblem} opacity="0.55" />
        </>
      )}
      {spec.pattern === "chevron" && (
        <>
          <rect x="0" y="0" width="60" height="40" fill={a} />
          <polygon points="0,0 26,20 0,40" fill={b ?? a} />
          <polygon points="0,6 18,20 0,34" fill={emblem} opacity="0.6" />
        </>
      )}
      {spec.pattern === "sun" && (
        <>
          <rect x="0" y="0" width="60" height="20" fill={a} />
          <rect x="0" y="20" width="60" height="20" fill={b ?? a} />
          <g transform="translate(30,20)">
            {Array.from({ length: 12 }).map((_, i) => (
              <rect
                key={i}
                x="-1"
                y="-16"
                width="2"
                height="9"
                fill={emblem}
                transform={`rotate(${i * 30})`}
              />
            ))}
            <circle r="6.5" fill={emblem} />
          </g>
        </>
      )}
      <rect
        x="0"
        y="0"
        width="60"
        height="40"
        fill="url(#sheen)"
        opacity="0.0"
        key={id}
      />
    </svg>
  );
}
