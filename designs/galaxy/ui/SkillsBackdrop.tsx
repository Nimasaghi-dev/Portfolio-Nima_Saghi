import { Parallax } from "@/designs/galaxy/ui/Parallax";
import { SectionRibbon } from "@/designs/galaxy/ui/SectionRibbon";

const S = 150; // triangle side
const H = (S * Math.sqrt(3)) / 2; // row height
const ROWS = 8;
const COLS = 9;

/** Deterministic 0..1 value per triangle, so the facets look varied but never shift. */
function facet(n: number) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function buildMesh() {
  const tris: { points: string; o: number }[] = [];
  let n = 0;
  for (let r = 0; r < ROWS; r++) {
    const y0 = r * H;
    const y1 = y0 + H;
    const off = (r % 2) * (S / 2);
    for (let c = -1; c < COLS; c++) {
      const x = c * S + off;
      const up = `${x},${y1} ${x + S},${y1} ${x + S / 2},${y0}`;
      const down = `${x + S / 2},${y0} ${x + S * 1.5},${y0} ${x + S},${y1}`;
      tris.push({ points: up, o: 0.012 + facet(n++) * 0.05 });
      tris.push({ points: down, o: 0.012 + facet(n++) * 0.05 });
    }
  }
  return tris;
}

const MESH = buildMesh();

/**
 * Skills backdrop: a faceted triangle mesh (varied, barely-there fills with
 * thin ice-blue edges) that fades out before it reaches the ribbon.
 */
export function SkillsBackdrop() {
  return (
    <>
      <SectionRibbon side="right" />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,transparent,#000_18%,#000_82%,transparent)]"
      >
        {/* Taller than the section so the drift never shows the mesh's edge */}
        <Parallax depth={150} className="absolute inset-x-0 -inset-y-40">
          <svg
            viewBox={`0 0 ${COLS * S} ${ROWS * H}`}
            preserveAspectRatio="xMidYMid slice"
            className="h-full w-full [mask-image:linear-gradient(to_right,#000_35%,transparent_72%)]"
          >
            {MESH.map((t, i) => (
              <polygon
                key={i}
                points={t.points}
                fill="#a9c8ff"
                fillOpacity={t.o}
                stroke="#a9c8ff"
                strokeOpacity="0.07"
                strokeWidth="1"
              />
            ))}
          </svg>
        </Parallax>
      </div>
    </>
  );
}
