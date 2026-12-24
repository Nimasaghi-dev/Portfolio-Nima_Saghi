"use client";

import dynamic from "next/dynamic";
import { cta } from "@/data/portfolio";
import { Rise } from "@/designs/galaxy/client";

// WebGL never renders on the server; load it after hydration.
const GalaxyScene = dynamic(() => import("@/designs/galaxy/three/GalaxyScene"), { ssr: false });

/** Headline with the accent phrase drawn as an outline. */
function Title() {
  const i = cta.title.indexOf(cta.accent);
  if (i === -1) return <>{cta.title}</>;
  return (
    <>
      {cta.title.slice(0, i)}
      <span className="g-outline whitespace-nowrap">{cta.accent}</span>
      {cta.title.slice(i + cta.accent.length)}
    </>
  );
}

/**
 * The solar-system scene from the first version of this design, kept as the
 * last stop before the contact details. The star at its core is a link.
 */
export function Orbit() {
  const setHover = (on: boolean) => {
    // Lazy import keeps the scene out of the server bundle.
    import("@/designs/galaxy/three/GalaxyScene").then((m) => {
      m.sunHover.on = on;
    });
  };

  return (
    <section
      aria-label="Availability"
      data-shape="spiral"
      className="relative z-10 flex h-[46rem] flex-col justify-between overflow-hidden py-14 sm:h-[54rem] lg:mt-[20vh]"
    >
      {/* Masked rather than faded to black, so the page shows through at the edges. */}
      <div
        aria-hidden
        className="absolute inset-0 [mask-image:radial-gradient(ellipse_64%_56%_at_50%_52%,#000_42%,transparent_100%)]"
      >
        <GalaxyScene />
      </div>

      <Rise className="g-wrap pointer-events-none relative text-center">
        <h2 className="mx-auto max-w-[16em] text-balance font-display text-[clamp(2.4rem,5.6vw,5rem)] font-semibold uppercase leading-[1.05] text-white [text-shadow:0_2px_24px_rgb(0_0_0/0.9)]">
          <Title />
        </h2>
      </Rise>

      {/* Click target over the star. The star flares on hover. */}
      <a
        href={cta.href}
        aria-hidden
        tabIndex={-1}
        onPointerEnter={() => setHover(true)}
        onPointerLeave={() => setHover(false)}
        className="absolute left-1/2 top-1/2 size-36 -translate-x-1/2 -translate-y-1/2 rounded-full sm:size-44"
      />

      <p className="g-wrap relative text-center">
        <a
          href={cta.href}
          onPointerEnter={() => setHover(true)}
          onPointerLeave={() => setHover(false)}
          onFocus={() => setHover(true)}
          onBlur={() => setHover(false)}
          className="font-display text-2xl font-light uppercase tracking-[2px] text-white underline decoration-white/40 underline-offset-8 transition-colors hover:text-ember hover:decoration-ember"
        >
          {cta.label}
        </a>
      </p>
    </section>
  );
}
