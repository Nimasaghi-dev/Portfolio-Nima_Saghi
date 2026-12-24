"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useCallback, useRef, type ReactNode, type RefObject } from "react";

type ParallaxOptions = {
  /**
   * How far the layer drifts, in px (or SVG user units inside an svg).
   * Positive lags behind the scroll, so it reads as further away; negative
   * runs ahead and reads as closer. Bigger is deeper.
   */
  depth: number;
  /** Axis to drift along. Vertical by default. */
  axis?: "x" | "y";
  /**
   * `through` tracks the section's whole pass across the viewport and is
   * centred when the section is. `exit` starts at rest and only moves as the
   * section scrolls away - for the hero, which is on screen at load.
   */
  mode?: "through" | "exit";
};

/**
 * Scroll-linked drift for one layer, measured against the nearest <section>
 * so every layer in a section shares the same timeline.
 */
function useParallax({ depth, axis = "y", mode = "through" }: ParallaxOptions) {
  const target = useRef<HTMLElement | null>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: target as RefObject<HTMLElement>,
    offset: mode === "exit" ? ["start start", "end start"] : ["start end", "end start"],
  });
  const shift = useTransform(
    scrollYProgress,
    [0, 1],
    mode === "exit" ? [0, depth] : [-depth, depth],
  );
  // Ref callbacks run before effects, so the section is known when useScroll attaches.
  const ref = useCallback((el: Element | null) => {
    target.current = (el?.closest("section") as HTMLElement | null) ?? null;
  }, []);

  return { ref, style: reduce ? undefined : { [axis]: shift } };
}

type ParallaxProps = ParallaxOptions & {
  children?: ReactNode;
  className?: string;
};

/** A block-level layer that drifts with the scroll. */
export function Parallax({ children, className, ...options }: ParallaxProps) {
  const { ref, style } = useParallax(options);
  return (
    <motion.div ref={ref} aria-hidden style={style} className={className}>
      {children}
    </motion.div>
  );
}

/** Same, for a group of shapes inside an svg. */
export function ParallaxG({ children, ...options }: Omit<ParallaxProps, "className">) {
  const { ref, style } = useParallax(options);
  return (
    <motion.g ref={ref} style={style}>
      {children}
    </motion.g>
  );
}
