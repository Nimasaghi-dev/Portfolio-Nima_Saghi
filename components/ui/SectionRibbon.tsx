/**
 * The hero's layered chevron ribbon, reused as the thread that runs through
 * the page. `side` is the edge it hugs: on the right it points left, on the
 * left it points right, so the ribbons always aim into the content. Fades out
 * toward the content and at the section's top and bottom so seams never show.
 */
export function SectionRibbon({
  side,
  className = "w-[44%] opacity-30 lg:w-[34%]",
}: {
  side: "left" | "right";
  className?: string;
}) {
  const left = side === "left";
  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute inset-y-0 -z-10 ${
        left ? "left-0" : "right-0"
      } ${className} [mask-image:linear-gradient(to_bottom,transparent,#000_22%,#000_78%,transparent)]`}
    >
      <div
        className={`h-full w-full ${
          left
            ? "[mask-image:linear-gradient(to_right,#000_5%,transparent_65%)]"
            : "[mask-image:linear-gradient(to_left,#000_5%,transparent_65%)]"
        }`}
      >
        <svg
          viewBox="0 0 560 800"
          preserveAspectRatio={left ? "xMinYMid slice" : "xMaxYMid slice"}
          className="h-full w-full"
        >
          <defs>
            <linearGradient
              id="sr-up"
              x1="0"
              y1="0"
              x2="0"
              y2="400"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0" stopColor="#a9c8ff" stopOpacity="0.5" />
              <stop offset="1" stopColor="#a9c8ff" stopOpacity="0" />
            </linearGradient>
            <linearGradient
              id="sr-down"
              x1="0"
              y1="800"
              x2="0"
              y2="400"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0" stopColor="#a9c8ff" stopOpacity="0.5" />
              <stop offset="1" stopColor="#a9c8ff" stopOpacity="0" />
            </linearGradient>
          </defs>

          <g transform={left ? "translate(560 0) scale(-1 1)" : undefined}>
            {[-300, -150].map((dx, i) => (
              <g
                key={dx}
                transform={`translate(${dx} 0)`}
                opacity={i === 0 ? 0.55 : 0.85}
              >
                <polygon
                  points="230,400 630,0 760,0 360,400"
                  fill="url(#sr-up)"
                />
                <polygon
                  points="230,400 360,400 760,800 630,800"
                  fill="url(#sr-down)"
                />
              </g>
            ))}
            <polygon
              points="230,400 630,0 760,0 360,400"
              fill="#a9c8ff"
              fillOpacity="0.9"
            />
            <polygon
              points="230,400 360,400 760,800 630,800"
              fill="#5f84c4"
              fillOpacity="0.9"
            />
          </g>
        </svg>
      </div>
    </div>
  );
}
