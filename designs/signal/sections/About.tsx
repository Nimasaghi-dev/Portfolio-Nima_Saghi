"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { about, education } from "@/data/portfolio";
import { Label, Section } from "@/designs/signal/ui/primitives";
import { cn } from "@/lib/utils";

type Word = { text: string; accent: boolean };

/** Splits the lead into words, flagging the ones inside the accent phrase. */
function toWords(): Word[] {
  const [before, after = ""] = about.lead.split(about.leadAccent);
  const split = (s: string, accent: boolean) =>
    s
      .split(/\s+/)
      .filter(Boolean)
      .map((text) => ({ text, accent }));
  return [...split(before, false), ...split(about.leadAccent, true), ...split(after, false)];
}

const words = toWords();

const details = [
  ...about.facts.map((f) => ({ label: f.label, value: f.value, note: "" })),
  ...education.map((e) => ({ label: e.period, value: e.title, note: e.school })),
];

/** The lead paragraph lights up word by word as the section is scrolled through. */
export function About() {
  const track = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: track, offset: ["start 0.35", "end 0.95"] });

  return (
    <Section id="about" theme="dark" index="01" label="About">
      <div ref={track} className="relative h-[200vh]">
        <div className="wrap sticky top-0 flex h-dvh items-center">
          <div className="cols w-full">
            <Label index="01">About</Label>
            <p className="text-[clamp(1.7rem,3.65vw,3.3rem)] font-medium leading-[1.08] tracking-[-0.04em]">
              <span className="sr-only">{about.lead}</span>
              <span aria-hidden>
                {words.map((word, i) => (
                  <RevealWord
                    key={i}
                    progress={scrollYProgress}
                    range={[i / words.length, (i + 1) / words.length]}
                    accent={word.accent}
                  >
                    {word.text}
                  </RevealWord>
                ))}
              </span>
            </p>
          </div>
        </div>
      </div>

      <div className="wrap pb-[16vh]">
        <div className="cols">
          <span />
          <div>
            <div className="grid max-w-[62rem] gap-6 text-lg leading-relaxed text-fg/60 md:grid-cols-2 md:gap-10">
              {about.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <dl className="mt-16 grid border-t border-fg/12 sm:grid-cols-2 xl:grid-cols-4">
              {details.map((d) => (
                <div key={d.value} className="border-b border-fg/12 py-6 pr-6 xl:border-b-0">
                  <dt className="label">{d.label}</dt>
                  <dd className="mt-3 text-xl font-medium leading-snug tracking-[-0.03em]">
                    {d.value}
                    {d.note && <span className="mt-1 block text-base font-normal text-fg/55">{d.note}</span>}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </Section>
  );
}

function RevealWord({
  children,
  progress,
  range,
  accent,
}: {
  children: string;
  progress: MotionValue<number>;
  range: [number, number];
  accent: boolean;
}) {
  const opacity = useTransform(progress, range, [0.16, 1]);
  return (
    <>
      <motion.span style={{ opacity }} className={cn(accent && "techno")}>
        {children}
      </motion.span>{" "}
    </>
  );
}
