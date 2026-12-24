"use client";

import { useId } from "react";
import { motion } from "motion/react";
import { ParallaxG } from "@/designs/galaxy/ui/Parallax";
import { easeOutExpo } from "@/designs/galaxy/lib/motion";

// Arms run past the viewBox so the scroll drift never exposes a cut end.
const ARM_UP = "330,400 1230,-500 1360,-500 460,400";
const ARM_DOWN = "330,400 460,400 1360,1300 1230,1300";
/** Drift of the two echoes, furthest first, then the front chevron. */
const ECHO_DEPTH = [400, 250];
const FRONT_DEPTH = 120;

/**
 * Hero background: bold angled ribbons on the left, drawn in the site's accent so it reads as one palette.
 */
export function HeroBackdrop() {
  const id = useId().replace(/:/g, "");

  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
    >
      {/* Ribbons: one solid chevron with two fading echoes behind it */}
      <motion.svg
        viewBox="0 0 700 800"
        preserveAspectRatio="xMaxYMid slice"
        style={{ scaleX: -1 }}
        initial={{ opacity: 0, x: -80 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.15, duration: 1.2, ease: easeOutExpo }}
        className="absolute inset-y-0 left-0 h-full w-[56%] opacity-25 [mask-image:linear-gradient(to_left,#000,transparent_50%)] lg:w-[40%] lg:opacity-40 lg:[mask-image:linear-gradient(to_left,#000_5%,transparent_60%)]"
      >
        <defs>
          <linearGradient
            id={`${id}-up`}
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
            id={`${id}-down`}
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

        {[-380, -190].map((dx, i) => (
          <ParallaxG key={dx} depth={ECHO_DEPTH[i]} mode="exit">
            <g
              transform={`translate(${dx} 0)`}
              opacity={i === 0 ? 0.55 : 0.85}
            >
              <polygon points={ARM_UP} fill={`url(#${id}-up)`} />
              <polygon points={ARM_DOWN} fill={`url(#${id}-down)`} />
            </g>
          </ParallaxG>
        ))}

        {/* Front chevron: lit upper arm, shaded lower arm */}
        <ParallaxG depth={FRONT_DEPTH} mode="exit">
          <polygon points={ARM_UP} fill="#a9c8ff" fillOpacity="0.9" />
          <polygon points={ARM_DOWN} fill="#5f84c4" fillOpacity="0.9" />
        </ParallaxG>
      </motion.svg>
    </div>
  );
}
