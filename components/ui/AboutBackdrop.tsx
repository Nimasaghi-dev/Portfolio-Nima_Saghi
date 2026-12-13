const CX = 900;
const CY = 350;

/** Nested diamonds, outermost first: [radius, fill opacity, stroke opacity]. */
const DIAMONDS: [number, number, number][] = [
  [360, 0.0, 0.1],
  [280, 0.02, 0.13],
  [200, 0.035, 0.16],
  [120, 0.06, 0.2],
];

function diamond(r: number) {
  return `${CX},${CY - r} ${CX + r},${CY} ${CX},${CY + r} ${CX - r},${CY}`;
}

/** Plain dot grid. */
const DOTS = Array.from({ length: 5 }, (_, r) =>
  Array.from({ length: 8 }, (_, c) => ({ x: c * 16, y: r * 16, key: `${r}-${c}` })),
).flat();

/**
 * About backdrop: concentric diamonds behind the facts card, a pair of angled
 * ribbons in the bottom-left corner, and a small dot grid. Same ice-blue
 * language as the other sections.
 */
export function AboutBackdrop() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,transparent,#000_18%,#000_82%,transparent)]"
    >
      <svg
        viewBox="0 0 1200 700"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
      >
        <defs>
          <linearGradient id="ab-rib" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#a9c8ff" stopOpacity="0.4" />
            <stop offset="1" stopColor="#a9c8ff" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Concentric diamonds */}
        {DIAMONDS.map(([r, f, s]) => (
          <polygon
            key={r}
            points={diamond(r)}
            fill="#a9c8ff"
            fillOpacity={f}
            stroke="#a9c8ff"
            strokeOpacity={s}
            strokeWidth="1"
            strokeLinejoin="round"
          />
        ))}

        {/* Corner ribbons: lit upper strip, shaded lower strip */}
        <polygon points="0,470 0,560 140,700 50,700" fill="url(#ab-rib)" />
        <polygon points="0,590 0,650 50,700 0,700" fill="#a9c8ff" fillOpacity="0.28" />
        <polygon points="0,560 0,590 50,700 140,700" fill="#5f84c4" fillOpacity="0.22" />
      </svg>

      <svg
        viewBox="0 0 120 70"
        className="absolute top-10 left-[3%] hidden w-24 sm:block lg:w-32"
      >
        {DOTS.map((d) => (
          <circle key={d.key} cx={d.x + 2} cy={d.y + 2} r="1.6" fill="#e8dfd0" fillOpacity="0.4" />
        ))}
      </svg>
    </div>
  );
}
