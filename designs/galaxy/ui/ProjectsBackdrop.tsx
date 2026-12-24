import { ParallaxG } from "@/designs/galaxy/ui/Parallax";
import { SectionRibbon } from "@/designs/galaxy/ui/SectionRibbon";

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
 * plus the shared ribbon on the left, in the site's ice-blue palette.
 */
export function ProjectsBackdrop() {
  return (
    <>
      <svg
        aria-hidden
        viewBox="0 0 1200 800"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 -z-10 h-full w-full [mask-image:linear-gradient(to_bottom,transparent,#000_15%,#000_85%,transparent)]"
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
          // Fanned sideways by the scroll: bunched on the way in, spread on the way out.
          <ParallaxG key={ax} axis="x" depth={(i - 2.5) * 64}>
            <polygon
              points={chevron(ax, 400, 330, 120)}
              fill="url(#pb-soft)"
              opacity={0.55 + i * 0.09}
            />
          </ParallaxG>
        ))}
      </svg>
      <SectionRibbon side="left" />
    </>
  );
}
