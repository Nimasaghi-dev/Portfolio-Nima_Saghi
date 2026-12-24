"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { useEffect } from "react";
import { Download } from "lucide-react";
import { HeroBackdrop } from "@/designs/galaxy/ui/HeroBackdrop";
import { Parallax } from "@/designs/galaxy/ui/Parallax";
import { about, hero, socials } from "@/data/portfolio";
import { easeOutExpo } from "@/designs/galaxy/lib/motion";
import { techColor } from "@/designs/galaxy/lib/tech-colors";

// WebGL never renders on the server; load it after hydration.
const HeroScene = dynamic(() => import("@/designs/galaxy/three/HeroScene"), {
  ssr: false,
});

/** Name that rises in letter by letter, each flipping up on its X axis. */
function AnimatedName({ text }: { text: string }) {
  let n = 0;
  return (
    <span aria-hidden className="inline-block [perspective:600px]">
      {text.split(" ").map((word, w) => (
        <span key={w} className="inline-block whitespace-nowrap">
          {word.split("").map((ch) => {
            const i = n++;
            return (
              <motion.span
                key={i}
                className="inline-block origin-bottom"
                initial={{ opacity: 0, y: "0.6em", rotateX: -90 }}
                animate={{ opacity: 1, y: 0, rotateX: 0 }}
                transition={{
                  delay: 0.25 + i * 0.04,
                  duration: 0.7,
                  ease: easeOutExpo,
                }}
              >
                {ch}
              </motion.span>
            );
          })}
          {w < text.split(" ").length - 1 && <span>&nbsp;</span>}
        </span>
      ))}
    </span>
  );
}

function Headline() {
  const { headline } = hero;
  // Tech names in the headline take their brand colour.
  return (
    <>
      {headline.split(/(React|TypeScript|Python)/).map((part, i) => {
        const color = techColor(part);
        return color ? (
          <span key={i} style={{ color }}>
            {part}
          </span>
        ) : (
          part
        );
      })}
    </>
  );
}

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { delay, duration: 0.7, ease: easeOutExpo },
});

export function Hero() {
  // Portrait drifts slightly against the pointer for depth.
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 18 });
  const sy = useSpring(my, { stiffness: 60, damping: 18 });
  const px = useTransform(sx, (v) => v * -14);
  const py = useTransform(sy, (v) => v * -10);
  const frameX = useTransform(sx, (v) => v * 10);
  const frameY = useTransform(sy, (v) => v * 8);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      mx.set((e.clientX / window.innerWidth) * 2 - 1);
      my.set((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [mx, my]);

  return (
    <section
      id="top"
      aria-label="Introduction"
      className="relative isolate overflow-hidden pt-20"
    >
      {/* Backdrop layers fall behind at their own rates as the hero scrolls away */}
      <Parallax
        depth={250}
        mode="exit"
        className="bg-grid absolute inset-0 -z-10"
      />
      <HeroBackdrop />
      {/* Soft glow behind the portrait */}
      <Parallax
        depth={320}
        mode="exit"
        className="absolute -z-10 right-[-10%] top-[10%] size-[720px] rounded-full bg-[radial-gradient(closest-side,rgb(169_200_255/0.18),transparent)]"
      />
      {/* Soft warm counter-glow, left */}
      <Parallax
        depth={200}
        mode="exit"
        className="absolute -z-10 top-[30%] left-[-15%] size-[560px] rounded-full bg-[radial-gradient(closest-side,rgb(232_223_208/0.07),transparent)]"
      />

      <div className="mx-auto grid min-h-[calc(100svh-5rem)] max-w-6xl grid-cols-1 items-center gap-12 px-gutter py-12 lg:grid-cols-[1.05fr_1fr] lg:gap-6 lg:py-0">
        {/* Copy */}
        <div className="relative z-10 flex flex-col items-start">
          <motion.p
            {...rise(0.05)}
            className="text-sm tracking-wide text-muted"
          >
            {hero.greeting}
          </motion.p>

          <h1 className="mt-6 font-display whitespace-nowrap text-[clamp(2.6rem,14vw,3.75rem)] lg:text-[clamp(2.3rem,5vw,4rem)] leading-[1] font-extrabold tracking-[-0.03em] text-fg [font-stretch:108%]">
            <span className="sr-only">{hero.name}</span>
            <AnimatedName text={hero.name} />
          </h1>

          <motion.p
            {...rise(0.7)}
            className="mt-5 max-w-[34ch] text-pretty text-xl leading-snug font-medium text-fg sm:text-2xl"
          >
            <Headline />
          </motion.p>

          <motion.p
            {...rise(0.78)}
            className="mt-4 max-w-[46ch] text-pretty leading-relaxed text-muted"
          >
            {hero.intro}
          </motion.p>

          <motion.div
            {...rise(0.85)}
            className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4"
          >
            <a
              href={hero.ctas.cv.href}
              target="_blank"
              rel="noopener noreferrer"
              className="link-line inline-flex items-center gap-2 text-sm font-medium text-fg"
            >
              <Download aria-hidden className="size-4" />
              {hero.ctas.cv.label}
            </a>
            <a
              href={hero.ctas.contact.href}
              className="link-line text-sm font-medium text-fg"
            >
              {hero.ctas.contact.label}
            </a>
          </motion.div>

          <motion.div
            {...rise(1)}
            className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-line pt-5 text-sm text-muted"
          >
            {hero.showAvailability && <p>{hero.availability}</p>}
            <ul className="flex items-center gap-5">
              {socials.map((s) => (
                <li key={s.label}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: s.color }}
                    className="transition hover:brightness-125"
                  >
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </motion.div>
        </div>

        {/* Portrait + 3D layer, trailing the copy a little on the way out */}
        <Parallax
          depth={110}
          mode="exit"
          className="relative mx-auto aspect-[4/5] w-full max-w-[460px] lg:max-w-none"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, duration: 1.1, ease: easeOutExpo }}
            className="absolute inset-0"
          >
            {/* Offset accent frame */}
            <motion.div
              aria-hidden
              style={{ x: frameX, y: frameY }}
              className="absolute inset-[6%_2%_10%_14%] translate-x-5 translate-y-5 rounded-md border-2 border-accent/80"
            />
            <motion.div
              style={{ x: px, y: py }}
              className="absolute inset-[6%_2%_10%_14%] overflow-hidden rounded-md bg-surface"
            >
              <Image
                src={about.avatar}
                alt="Portrait of Nima Saghi"
                fill
                priority
                sizes="(max-width: 1024px) 90vw, 520px"
                className="object-cover object-[50%_30%]"
              />
              {/* Fade the photo into the page at the base */}
              <div className="absolute inset-0 bg-[linear-gradient(to_top,var(--color-bg)_0%,transparent_45%),linear-gradient(to_right,rgb(10_10_10/0.5),transparent_40%)]" />
            </motion.div>

            {/* WebGL geometry floating over the portrait */}
            <div
              aria-hidden
              className="pointer-events-none absolute -inset-[14%] [mask-image:radial-gradient(closest-side,#000_72%,transparent)]"
            >
              <HeroScene />
            </div>
          </motion.div>
        </Parallax>
      </div>
    </section>
  );
}
