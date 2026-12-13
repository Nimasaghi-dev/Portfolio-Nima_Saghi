"use client";

import { useId } from "react";
import { motion } from "motion/react";
import { easeOutExpo } from "@/lib/motion";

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
          <g
            key={dx}
            transform={`translate(${dx} 0)`}
            opacity={i === 0 ? 0.55 : 0.85}
          >
            <polygon
              points="330,400 730,0 860,0 460,400"
              fill={`url(#${id}-up)`}
            />
            <polygon
              points="330,400 460,400 860,800 730,800"
              fill={`url(#${id}-down)`}
            />
          </g>
        ))}

        {/* Front chevron: lit upper arm, shaded lower arm */}
        <polygon
          points="330,400 730,0 860,0 460,400"
          fill="#a9c8ff"
          fillOpacity="0.9"
        />
        <polygon
          points="330,400 460,400 860,800 730,800"
          fill="#5f84c4"
          fillOpacity="0.9"
        />
      </motion.svg>
    </div>
  );
}
