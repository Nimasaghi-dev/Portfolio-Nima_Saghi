/* Thin isometric line art (cubes, diamonds, triangles) used as a section backdrop. */

/** Isometric cube outline: hexagon plus three spokes from the centre. */
function cube(cx: number, cy: number, r: number) {
  const pts = Array.from({ length: 6 }, (_, k) => {
    const a = ((30 + 60 * k) * Math.PI) / 180;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)] as const;
  });
  const hex = pts.map((p) => p.join(",")).join(" ");
  const spokes = [0, 2, 4]
    .map((k) => `M${cx},${cy} L${pts[k].join(",")}`)
    .join(" ");
  return { hex, spokes };
}

/** Flat isometric diamond. */
function diamond(cx: number, cy: number, r: number) {
  const h = r * 0.58;
  return `${cx},${cy - h} ${cx + r},${cy} ${cx},${cy + h} ${cx - r},${cy}`;
}

const CUBES: [number, number, number][] = [
  [330, 150, 46],
  [190, 300, 34],
  [420, 330, 60],
  [90, 470, 40],
  [300, 520, 30],
  [470, 560, 38],
];
const DIAMONDS: [number, number, number][] = [
  [150, 130, 38],
  [250, 400, 30],
  [90, 250, 26],
  [520, 160, 24],
];
const TRIANGLES = [
  "60,360 130,320 130,400",
  "230,200 290,236 230,270",
  "380,450 430,420 430,480",
  "150,590 220,560 220,630",
];

/** Decorative line art, fading out toward the content side. */
export function LineArt({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 600 700"
      preserveAspectRatio="xMinYMid slice"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
      strokeLinejoin="round"
    >
      <g transform="scale(0.72)">
        {CUBES.map(([x, y, r]) => {
          const c = cube(x, y, r);
          return (
            <g key={`c${x}${y}`}>
              <polygon points={c.hex} />
              <path d={c.spokes} />
            </g>
          );
        })}
        {DIAMONDS.map(([x, y, r]) => (
          <polygon key={`d${x}${y}`} points={diamond(x, y, r)} />
        ))}
        {TRIANGLES.map((t) => (
          <polygon key={t} points={t} />
        ))}
      </g>
    </svg>
  );
}
