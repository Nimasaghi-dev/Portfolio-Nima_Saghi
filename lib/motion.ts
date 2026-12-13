import type { Variants, Transition } from "motion/react";

/** Shared easing - matches the CSS --ease-out-expo token. */
export const easeOutExpo: Transition["ease"] = [0.16, 1, 0.3, 1];

/** Direction a reveal enters from. "up" rises from below, "down" drops from above. */
export type RevealFrom = "up" | "down" | "left" | "right" | "scale";

/** Starting offset for each direction. Sideways travel is a little longer so it reads as a slide. */
const OFFSETS: Record<RevealFrom, { x?: number; y?: number; scale?: number }> = {
  up: { y: 24 },
  down: { y: -24 },
  left: { x: -56 },
  right: { x: 56 },
  scale: { scale: 0.94 },
};

const variantCache = new Map<RevealFrom, Variants>();

/** Fade + move in from the given direction. Variants are cached so each direction is one object. */
export function reveal(from: RevealFrom = "up"): Variants {
  let v = variantCache.get(from);
  if (!v) {
    v = {
      hidden: { opacity: 0, ...OFFSETS[from] },
      show: {
        opacity: 1,
        x: 0,
        y: 0,
        scale: 1,
        transition: { duration: from === "left" || from === "right" ? 0.75 : 0.6, ease: easeOutExpo },
      },
    };
    variantCache.set(from, v);
  }
  return v;
}

/** Fade in place, no movement. */
export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.6, ease: easeOutExpo } },
};

/**
 * Parent that staggers its children. Pair with `reveal()` variants on children.
 * `staggerChildren` spacing can be tuned per-usage via custom variants.
 */
export const staggerParent = (stagger = 0.08, delay = 0): Variants => ({
  hidden: {},
  show: {
    transition: { staggerChildren: stagger, delayChildren: delay },
  },
});

/** Standard viewport config for whileInView - fire once, a bit early. */
export const inView = {
  once: true,
  margin: "0px 0px -12% 0px",
} as const;
