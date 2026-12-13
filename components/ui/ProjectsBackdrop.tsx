/** Right-pointing chevron band: apex (ax, ay), arm length h, band width t. */
function chevron(ax: number, ay: number, h: number, t: number) {
  return [
    [ax - h, ay - h],
    [ax, ay],
    [ax - h, ay + h],
    [ax - h - t, ay + h],
    [ax - t, ay],
    [ax - h - t, ay - h],
  ]
    .map((p) => p.join(","))
    .join(" ");
}

const APEXES = [430, 500, 580, 670, 770, 880];

/**
 * Projects backdrop: soft, overlapping translucent chevrons across the middle
 * and bold angled corner blocks, in the site's ice-blue palette.
 */
export function ProjectsBackdrop() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 1200 800"
      preserveAspectRatio="xMidYMid slice"
      className="pointer-events-none absolute inset-0 -z-10 h-full w-full"
    >
      <defs>
        <linearGradient id="pb-soft" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#a9c8ff" stopOpacity="0" />
          <stop offset="0.6" stopColor="#a9c8ff" stopOpacity="0.07" />
          <stop offset="1" stopColor="#cddfff" stopOpacity="0.11" />
        </linearGradient>
      </defs>

      {/* Layered chevrons, each a little brighter toward the point */}
      {APEXES.map((ax, i) => (
        <polygon
          key={ax}
          points={chevron(ax, 400, 330, 120)}
          fill="url(#pb-soft)"
          opacity={0.55 + i * 0.09}
        />
      ))}

      {/* Top-left corner block */}
      <polygon points="0,0 250,0 0,250" fill="#2d4a7c" fillOpacity="0.7" />
      <polygon points="0,0 120,0 0,120" fill="#1b2f55" fillOpacity="0.85" />
      <polygon points="0,0 70,0 0,70" fill="#e8dfd0" fillOpacity="0.55" />

      {/* Bottom-right corner block */}
      <polygon points="1200,800 950,800 1200,550" fill="#2d4a7c" fillOpacity="0.7" />
      <polygon points="1200,800 1080,800 1200,680" fill="#1b2f55" fillOpacity="0.85" />
      <polygon points="1200,800 1130,800 1200,730" fill="#e8dfd0" fillOpacity="0.55" />
    </svg>
  );
}
