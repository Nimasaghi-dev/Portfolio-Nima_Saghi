"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import { hero, site } from "@/data/portfolio";
import { Rain } from "@/designs/signal/ui/Rain";
import { cn } from "@/lib/utils";

/** The portrait with its background removed, so it can stand free on either side. */
const CUTOUT = "/nima-cutout.webp";
const CUTOUT_CODE = "/nima-cutout-code.webp";

/** Faint field of binary digits behind the paper half of the hero. */
const DIGITS = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='220' height='180' font-family='monospace' font-size='7' fill='currentColor'>` +
    `<text x='8' y='18'>10 0110 1</text><text x='96' y='34'>0 1 1001</text><text x='150' y='70'>110 01</text>` +
    `<text x='22' y='84'>01 1 0010</text><text x='70' y='122'>1 0110 01</text><text x='160' y='150'>0 10 1</text>` +
    `<text x='4' y='160'>1001 0</text></svg>`,
).replace(/currentColor/g, "%23808080")}")`;

/**
 * Clip for the ink layer: everything right of a wavy vertical edge. At 0 the
 * edge sits past the right side of the screen, at 1 past the left.
 */
function wipe(progress: number) {
  const edge = 114 - progress * 136;
  const points: string[] = [];
  const steps = 28;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x =
      edge +
      4.2 * Math.sin(t * Math.PI * 2.2 + progress * 5) +
      1.6 * Math.sin(t * Math.PI * 5.4 - progress * 3);
    // Overshoots top and bottom: ending exactly on the edge leaves a hairline
    // of the paper layer showing along the bottom of the screen.
    points.push(`${x.toFixed(2)}% ${(t * 104 - 2).toFixed(2)}%`);
  }
  return `polygon(${points.join(",")},102% 102%,102% -2%)`;
}

/**
 * Opening screen. Two identical compositions are stacked: paper on the
 * bottom, ink (with digital rain) on top. Scrolling (or the switch) drags a wavy edge across
 * the screen, wiping from one to the other.
 */
export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const [code, setCode] = useState(false);
  const manual = useMotionValue(0);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const progress = useTransform(() => Math.max(Math.min(scrollYProgress.get() / 0.85, 1), manual.get()));
  const clipPath = useTransform(progress, wipe);
  // Once the ink covers everything the paper goes: the two layers do not
  // round to the same pixel, and a hairline of paper showed along the bottom.
  const paper = useTransform(progress, (p) => (p >= 0.995 ? "hidden" : "visible"));
  // Toward the end of the hero the portrait sinks into the black, so the hero
  // has no bottom edge and runs straight on into the next section.
  const sink = useTransform(scrollYProgress, [0.86, 1], [0, 58], { clamp: true });
  const sinkMask = useTransform(
    sink,
    (f) => `linear-gradient(to bottom, #000 ${(100 - f).toFixed(2)}%, transparent ${(100 - f * 0.1).toFixed(2)}%)`,
  );
  // The bottom row sits on the hero's lower edge, so it leaves before that edge comes into view.
  // Written as functions on purpose: given a plain input range, motion hands
  // scroll-driven opacity to a native scroll timeline, which gets this sticky
  // section wrong and leaves the opacity at 1.
  const footer = useTransform(() => 1 - Math.min(Math.max((scrollYProgress.get() - 0.84) / 0.14, 0), 1));

  // The switch reports what is on screen, whether the switch or the scroll
  // put it there. While a press is still playing out, the switch already
  // shows where it is heading and ignores the frames in between.
  const heading = useRef<boolean | null>(null);
  useMotionValueEvent(progress, "change", (p) => {
    const on = p > 0.5;
    if (heading.current !== null) {
      if (on !== heading.current) return;
      heading.current = null;
    }
    setCode(on);
  });

  function toggle() {
    const next = !code;
    heading.current = next;
    setCode(next);
    animate(manual, next ? 1 : 0, { duration: 1.2, ease: [0.65, 0, 0.35, 1] });
    // Scrolling reveals the code as well, so switching it off from further
    // down the hero also means going back to the top.
    if (!next && window.scrollY > 0) window.scrollTo({ top: 0 });
  }

  return (
    <section
      ref={ref}
      id="top"
      data-section
      data-theme="hero"
      data-index=""
      data-label=""
      className="relative z-10 h-[210vh]"
    >
      <div className="sticky top-0 h-dvh overflow-hidden">
        <motion.div className="absolute inset-0" style={{ visibility: paper }}>
          <Layer />
        </motion.div>
        <motion.div className="absolute inset-0" style={{ clipPath }}>
          <Layer code={progress} sinkMask={sinkMask} footer={footer} />
        </motion.div>

        {/* Bottom row controls sit above both layers and invert against them. */}
        <motion.div
          style={{ opacity: footer }}
          className="absolute inset-x-0 bottom-0 flex items-end justify-end px-[clamp(1.25rem,3.4vw,3rem)] pb-7 text-white mix-blend-difference"
        >
          <button
            type="button"
            role="switch"
            aria-checked={code}
            onClick={toggle}
            className="tagline inline-flex items-center gap-3 font-bold md:w-56 md:justify-end"
          >
            Show code
            <span aria-hidden className="w-[2.2em] text-left opacity-60">
              {code ? "On" : "Off"}
            </span>
            <span className="relative block h-6 w-11 rounded-full border border-current">
              <span
                className={cn(
                  "absolute left-[3px] top-[3px] size-4 rounded-full bg-current transition-transform duration-500 ease-out-expo",
                  code && "translate-x-5",
                )}
              />
            </span>
          </button>
        </motion.div>
      </div>
    </section>
  );
}

/** `code` is how far the ink side has been revealed; without it this is the paper side. */
function Layer({
  code,
  sinkMask,
  footer,
}: {
  code?: MotionValue<number>;
  sinkMask?: MotionValue<string>;
  footer?: MotionValue<number>;
}) {
  const Heading = code ? "div" : "h1";

  return (
    <div
      aria-hidden={code ? true : undefined}
      className={cn("absolute inset-0 overflow-hidden", code ? "bg-ink text-[#fdfdfb]" : "bg-paper text-[#0a0a0a]")}
    >
      {code ? (
        <>
          {/* Same grid lines as the rest of the page, which the hero would otherwise hide. */}
          <div className="guides absolute!" />
          <Rain part="head" when={code} className="absolute inset-0 block size-full opacity-55" />
        </>
      ) : (
        <div className="absolute inset-0 opacity-[0.13]" style={{ backgroundImage: DIGITS }} />
      )}

      {/* Portrait, cut out and set close: the head fills the gap in the headline
          and the shoulders run off the bottom edge. Shifted a touch so the
          face, not the photo, sits on the centre line. */}
      <motion.div className="absolute inset-0" style={sinkMask ? { maskImage: sinkMask, WebkitMaskImage: sinkMask } : undefined}>
        <div
          className={cn(
            "absolute bottom-0 left-1/2 aspect-square h-[80%] -translate-x-[47.5%] translate-y-[22%] md:h-[min(121vh,86vw)] md:translate-y-[27%]",
            code && "drop-shadow-[0_0_42px_rgba(30,220,90,0.4)]",
          )}
        >
          {code ? (
            // The green-screen version is its own file: tinting a portrait this
            // size with CSS filters and blend modes renders blurred on wide screens.
            <>
              <Image src={CUTOUT_CODE} alt="" fill priority sizes="(min-width: 768px) 121vh, 80vh" />
              <div
                className="absolute inset-0 bg-[repeating-linear-gradient(0deg,rgba(0,0,0,0.38)_0_1px,transparent_1px_4px)]"
                style={{ maskImage: `url(${CUTOUT_CODE})`, maskSize: "100% 100%", WebkitMaskImage: `url(${CUTOUT_CODE})`, WebkitMaskSize: "100% 100%" }}
              />
            </>
          ) : (
            <Image src={CUTOUT} alt={`Portrait of ${site.name}`} fill priority sizes="(min-width: 768px) 121vh, 80vh" />
          )}
        </div>
      </motion.div>

      <Heading className="absolute inset-x-0 top-24 px-5 text-center text-[7.4vw] font-extrabold uppercase leading-[0.88] tracking-[-0.039em] md:inset-0 md:top-0 md:grid md:grid-cols-[1fr_clamp(16rem,27vw,27rem)_1fr] md:items-center md:gap-[2.2vw] md:px-[4.5vw] md:text-[clamp(2.2rem,4.7vw,4.9rem)]">
        {!code && <span className="sr-only">{site.name}. </span>}
        <span className="block md:col-start-1 md:text-right">
          {hero.split.left.map((line) => (
            <span key={line} className="inline md:block">
              {line}{" "}
            </span>
          ))}
        </span>
        <span className="block md:col-start-3 md:text-left">
          {hero.split.right.map((line) => (
            <span key={line} className="inline md:block">
              {line}{" "}
            </span>
          ))}
        </span>
      </Heading>

      <motion.p
        style={{ opacity: footer }}
        className="tagline absolute bottom-7 left-[clamp(1.25rem,3.4vw,3rem)] hidden gap-3 md:flex"
      >
        <span className="pulse-dot mt-[5px] size-1.5 rounded-full bg-signal text-signal" />
        <span>
          <span className="block font-bold">{site.role}</span>
          <span className="block opacity-60">{site.location}</span>
        </span>
      </motion.p>
    </div>
  );
}
