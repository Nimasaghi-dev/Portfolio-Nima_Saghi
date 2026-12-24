"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { cta, site, socials } from "@/data/portfolio";
import { Label, Line, Pill, RotatingBadge, Section } from "@/designs/signal/ui/primitives";
import { CopyButton } from "@/components/contact/CopyButton";

const profiles = socials.filter((s) => s.href.startsWith("http"));

/** Closing call to action, with the footer underneath. */
export function Contact() {
  const [before, after = ""] = cta.title.split(cta.accent);

  return (
    <Section id="contact" theme="dark" index="06" label="Contact" className="overflow-hidden">
      <div className="wrap relative flex min-h-dvh flex-col justify-center py-[14vh]">
        <div
          aria-hidden
          className="pointer-events-none absolute left-[18%] top-1/2 size-[70vw] max-w-[60rem] -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(30,220,90,0.13),transparent)]"
        />
        <div className="rule" />
        <div className="relative flex items-start justify-between pt-9">
          <Label index="06">Contact</Label>
          <RotatingBadge text="Hire · Build · Ship · Repeat · " className="hidden text-fg/70 md:block" />
        </div>

        <h2 className="relative mt-6 text-[clamp(3.4rem,12.4vw,12rem)] font-semibold leading-[0.84] tracking-[-0.06em] md:-mt-10">
          <Line>
            <span className="bg-gradient-to-b from-white to-[#9a9a9a] bg-clip-text text-transparent">
              {before.trim()}
            </span>
          </Line>
          <Line delay={0.08}>
            <span className="techno !text-[0.74em] !font-semibold">{cta.accent}</span>
          </Line>
          <Line delay={0.16}>
            <span className="text-fg/35">{after.trim()}.</span>
          </Line>
        </h2>

        <div className="relative mt-[8vh] flex flex-wrap items-end justify-between gap-8">
          <p className="tagline text-fg/55">{site.role}, {site.location}</p>
          <div className="flex flex-wrap gap-3">
            <Pill href={`mailto:${site.email}`}>Email me</Pill>
            <Pill href={site.resumeUrl} target="_blank" rel="noreferrer" variant="outline">
              Download CV
            </Pill>
          </div>
        </div>
      </div>

      <footer className="wrap relative border-t border-fg/12 pt-10">
        <div className="grid gap-8 md:grid-cols-3">
          <div className="tagline">
            <p className="font-bold">
              {site.location} <Clock />
            </p>
            <p className="mt-2 flex items-center gap-3 text-fg/60">
              <span className="pulse-dot size-1.5 rounded-full bg-accent text-accent" />
              Open to roles
            </p>
          </div>

          <ul className="tagline flex flex-wrap gap-x-8 gap-y-2 font-semibold text-fg/60 md:justify-center">
            {profiles.map((s) => (
              <li key={s.label}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 transition-colors hover:text-fg"
                >
                  {s.label}
                  <ArrowUpRight aria-hidden className="size-3.5" />
                </a>
              </li>
            ))}
          </ul>

          <div className="md:text-right">
            <p className="inline-flex items-center gap-3">
              <a
                href={`mailto:${site.email}`}
                className="font-medium text-fg/75 transition-colors hover:text-accent"
              >
                {site.email}
              </a>
              <CopyButton value={site.email} label="Copy email address" />
            </p>
            <p className="tagline mt-2 text-fg/45">
              © {new Date().getFullYear()} {site.name}
            </p>
            <p className="mt-4 text-sm text-fg/55">
              One content file, two designs. This is Signal.{" "}
              <a href="/galaxy" className="border-b border-fg/30 text-fg/80 transition-colors hover:border-accent hover:text-accent">
                See Galaxy
              </a>
            </p>
          </div>
        </div>

        <p
          aria-hidden
          className="mt-12 bg-gradient-to-b from-white to-[#4d4d4d] bg-clip-text pb-8 text-center font-display text-[clamp(2.4rem,9vw,8.5rem)] font-bold uppercase leading-[0.9] text-transparent"
        >
          {site.name}
        </p>
      </footer>
    </Section>
  );
}

/** Current time at home base, e.g. "14:05". Rendered after mount only. */
function Clock() {
  const [time, setTime] = useState("");

  useEffect(() => {
    const format = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Europe/Amsterdam",
    });
    const tick = () => setTime(format.format(new Date()));
    tick();
    const id = setInterval(tick, 20_000);
    return () => clearInterval(id);
  }, []);

  if (!time) return null;
  return (
    <span className="font-normal text-fg/60">
      <span aria-hidden>/ </span>
      <time>{time}</time>
    </span>
  );
}
