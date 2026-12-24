import { Parallax, ParallaxG } from "@/designs/galaxy/ui/Parallax";
import { SectionRibbon } from "@/designs/galaxy/ui/SectionRibbon";

const CX = 900;
const CY = 350;

/** Nested diamonds, outermost first: [radius, fill opacity, stroke opacity, scroll drift]. */
const DIAMONDS: [number, number, number, number][] = [
  [360, 0.0, 0.1, 160],
  [280, 0.02, 0.13, 105],
  [200, 0.035, 0.16, 60],
  [120, 0.06, 0.2, 15],
];

function diamond(r: number) {
  return `${CX},${CY - r} ${CX + r},${CY} ${CX},${CY + r} ${CX - r},${CY}`;
}

/** Plain dot grid. */
const DOTS = Array.from({ length: 5 }, (_, r) =>
  Array.from({ length: 8 }, (_, c) => ({
    x: c * 16,
    y: r * 16,
    key: `${r}-${c}`,
  })),
).flat();

/**
 * About backdrop: concentric diamonds behind the facts card, the shared ribbon on the
 * left, and a small dot grid. Same ice-blue
 * language as the other sections.
 */
export function AboutBackdrop() {
  return (
    <>
      <SectionRibbon side="left" />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,transparent,#000_18%,#000_82%,transparent)]"
      >
        <svg
          viewBox="0 0 1200 700"
          preserveAspectRatio="xMidYMid slice"
          className="h-full w-full"
        >
          {/* Concentric diamonds */}
          {DIAMONDS.map(([r, f, s, depth]) => (
            <ParallaxG key={r} depth={depth}>
              <polygon
                points={diamond(r)}
                fill="#a9c8ff"
                fillOpacity={f}
                stroke="#a9c8ff"
                strokeOpacity={s}
                strokeWidth="1"
                strokeLinejoin="round"
              />
            </ParallaxG>
          ))}
        </svg>

        {/* Dot grid floats in front, so it runs ahead of the scroll */}
        <Parallax
          depth={-80}
          className="absolute top-10 right-[4%] hidden w-24 sm:block lg:w-32"
        >
          <svg viewBox="0 0 120 70" className="w-full">
            {DOTS.map((d) => (
              <circle
                key={d.key}
                cx={d.x + 2}
                cy={d.y + 2}
                r="1.6"
                fill="#e8dfd0"
                fillOpacity="0.4"
              />
            ))}
          </svg>
        </Parallax>
      </div>
    </>
  );
}
