import Link from "next/link";
import type { ReactNode } from "react";
import {
  about,
  contributions,
  education,
  employer,
  hero,
  projects,
  site,
  skills,
  socials,
} from "@/data/portfolio";
import { Rise, ScrollSentence } from "@/designs/galaxy/client";
import { cn } from "@/lib/utils";

/** Renders `text` thin, with `phrase` picked out in bold. */
function Emphasis({ text, phrase }: { text: string; phrase: string }) {
  const [before, after] = text.split(phrase);
  if (after === undefined) return <>{text}</>;
  return (
    <>
      {before}
      <strong>{phrase}</strong>
      {after}
    </>
  );
}

const profiles = socials.filter((s) => s.href.startsWith("http"));

/* ------------------------------------------------------------------ */

export function Hero() {
  const [first, ...rest] = site.name.split(" ");
  return (
    <section id="top" data-shape="portrait" className="g-section !items-end lg:!pb-48">
      <div className="g-wrap">
        <h1 className="g-big">
          <Rise>
            <span className="g-outline block">{first}</span>
          </Rise>
          <Rise delay={0.1}>
            <span className="block">{rest.join(" ")}</span>
          </Rise>
        </h1>
        <Rise delay={0.25} className="mt-6 max-w-[42rem]">
          <p className="g-lede">
            <Emphasis text={hero.headline} phrase={hero.accent} /> {hero.intro}
          </p>
        </Rise>
      </div>
    </section>
  );
}

/** One uppercase sentence, centred, filling in as it is scrolled. */
export function Statement() {
  return (
    <section data-shape="dust" className="g-section">
      <div className="g-wrap">
        <ScrollSentence
          text={site.tagline}
          className="mx-auto max-w-[24em] text-center font-display text-[clamp(1.6rem,3.5vw,3.125rem)] font-normal uppercase leading-[1.2] text-mist"
        />
      </div>
    </section>
  );
}

export function About() {
  return (
    <section id="about" data-shape="globe" className="g-section">
      <div className="g-wrap grid lg:grid-cols-2">
        <div className="lg:col-start-2">
          <Rise>
            <h2 className="g-big">About</h2>
          </Rise>
          <Rise delay={0.12}>
            <p className="g-lede mt-4">
              <Emphasis text={about.lead} phrase={about.leadAccent} />
            </p>
          </Rise>
          <Rise delay={0.2}>
            <div className="g-body mt-8 space-y-4">
              {about.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <dl className="mt-10 grid gap-x-8 gap-y-6 sm:grid-cols-2">
              {about.facts.map((fact) => (
                <Fact key={fact.label} term={fact.label}>
                  {fact.value}
                </Fact>
              ))}
              {education.map((item) => (
                <Fact key={item.title} term={item.period}>
                  {item.title}
                  <span className="block font-light text-mist">{item.school}</span>
                </Fact>
              ))}
            </dl>
          </Rise>
        </div>
      </div>
    </section>
  );
}

function Fact({ term, children }: { term: string; children: ReactNode }) {
  return (
    <div className="border-t border-white/20 pt-4">
      <dt className="text-sm tracking-[0.12em] text-mist/70">{term}</dt>
      <dd className="mt-1 text-lg font-medium text-white">{children}</dd>
    </div>
  );
}

export function Experience() {
  return (
    <section id="experience" data-shape="code" className="g-section">
      <div className="g-wrap grid lg:grid-cols-2">
        <div>
          <Rise>
            <h2 className="g-big">Experience</h2>
          </Rise>
          <Rise delay={0.12}>
            <p className="g-lede mt-4">
              <Emphasis text={employer.about} phrase={employer.company} />
            </p>
          </Rise>
          <Rise delay={0.2}>
            <ol className="mt-10">
              {employer.roles.map((role, i) => (
                <li key={role.title} className="border-t border-white/20 py-6">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-6">
                    <h3
                      className={cn(
                        "font-display text-[clamp(1.9rem,3.4vw,3rem)] font-semibold leading-tight text-white",
                        i > 0 && "g-outline [-webkit-text-stroke-width:1.25px]",
                      )}
                    >
                      {role.title}
                    </h3>
                    <p className="font-display text-xl font-light text-mist">
                      <time dateTime={role.start}>{role.from}</time> -{" "}
                      {role.end ? <time dateTime={role.end}>{role.to}</time> : role.to}
                    </p>
                  </div>
                  <p className="g-body mt-2">{role.summary}</p>
                </li>
              ))}
            </ol>
            <p className="mt-2 text-sm tracking-[0.08em] text-mist/70">
              {employer.company}, {employer.location}
            </p>
          </Rise>
        </div>
      </div>
    </section>
  );
}

export function Work() {
  return (
    <section id="work" data-shape="cube" className="g-section">
      {/* One column, so the cube has the other half and no dots run behind the text. */}
      <div className="g-wrap grid lg:grid-cols-2">
        <div>
          <Rise>
            <h2 className="g-big">
              <span className="g-outline block">Selected</span>
              <span className="block">work</span>
            </h2>
          </Rise>
          <div className="mt-12 space-y-12">
            {contributions.map((item) => (
              <Rise key={item.area}>
                <article className="border-t border-white/20 pt-6">
                  <h3 className="font-display text-[clamp(1.6rem,2.4vw,2.125rem)] font-medium uppercase leading-tight text-white">
                    {item.area}
                  </h3>
                  <p className="mt-3 text-xl font-light leading-snug text-mist">{item.problem}</p>
                  <p className="mt-3 text-lg font-medium leading-snug text-white">{item.contribution}</p>
                  <p className="mt-4 text-sm tracking-[0.06em] text-mist/80">{item.skills.join(" / ")}</p>
                </article>
              </Rise>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/** Running band of alternating solid and outlined words. */
function WordBand({ words, reverse }: { words: string[]; reverse?: boolean }) {
  const run = Array.from({ length: 4 }, () => words).flat();
  return (
    <div aria-hidden className="g-marquee-clip overflow-hidden">
      <div className="g-marquee" data-reverse={reverse || undefined} style={{ "--g-speed": "70s" } as React.CSSProperties}>
        {[0, 1].map((copy) => (
          <div key={copy} className="flex flex-none">
            {run.map((word, i) => (
              <span
                key={i}
                className={cn(
                  "pr-[0.35em] font-display text-[clamp(4rem,10.4vw,9.375rem)] font-semibold leading-none tracking-[2px] text-white",
                  i % 2 === 1 && "g-outline",
                )}
              >
                {word}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function Skills() {
  return (
    <section id="skills" data-shape="knot" className="g-section !flex-col !items-stretch justify-center">
      <h2 className="sr-only">Skills and tools</h2>
      <WordBand words={["Skills", "and tools"]} />
      <div className="g-wrap mt-16 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:mt-24 lg:grid-cols-4">
        {skills.map((group, i) => (
          <Rise key={group.category} delay={i * 0.08}>
            <h3 className="border-b border-white/25 pb-5 text-[clamp(1.4rem,2vw,1.875rem)] font-medium tracking-[2px] text-mist">
              {group.category}
            </h3>
            <ul className="mt-6 space-y-5 text-xl font-medium text-mist">
              {group.items.map((item) => (
                <li key={item.name}>{item.name}</li>
              ))}
            </ul>
          </Rise>
        ))}
      </div>
    </section>
  );
}

export function Projects() {
  // The band needs enough items to fill a wide screen before it repeats.
  const run = Array.from({ length: 3 }, () => projects).flat();
  const tags = [...new Set(projects.flatMap((p) => p.tags))];

  return (
    <section id="projects" data-shape="stack" className="g-section !mb-0 !flex-col !items-stretch justify-center">
      <div className="g-wrap grid lg:grid-cols-2">
        <div className="lg:col-start-2">
          <Rise>
            <h2 className="g-big">
              <span className="block">Things</span>
              <span className="g-outline block">I have</span>
              <span className="block">built</span>
            </h2>
          </Rise>
          <Rise delay={0.12}>
            <p className="g-lede mt-4">
              <strong>Personal and open work.</strong> Each one is on GitHub, with the code there to read.
            </p>
          </Rise>
        </div>
      </div>

      <div className="g-marquee-clip mt-24 overflow-hidden lg:mt-[30vh]">
        <ul className="g-marquee" style={{ "--g-speed": "80s" } as React.CSSProperties}>
          {[0, 1].map((copy) =>
            run.map((project, i) => {
              const repeat = copy > 0 || i >= projects.length;
              const href = project.liveUrl ?? project.repoUrl;
              return (
                <li
                  key={`${copy}-${i}`}
                  aria-hidden={repeat || undefined}
                  className="flex flex-none items-center gap-[4vw] pr-[4vw]"
                >
                  <a href={href} target="_blank" rel="noreferrer" tabIndex={repeat ? -1 : undefined} className="group block">
                    <span
                      className={cn(
                        "block font-display text-[clamp(3.5rem,8vw,7.25rem)] font-semibold leading-[1.05] text-white transition-colors group-hover:text-ember",
                        i % 2 === 0 && "g-outline group-hover:[-webkit-text-stroke-color:var(--color-ember)]",
                      )}
                    >
                      {project.title}
                    </span>
                    <span className="mt-1 block max-w-[34rem] font-display text-[clamp(1.1rem,1.8vw,1.75rem)] font-light leading-snug text-white">
                      {project.summary}
                    </span>
                  </a>
                  <span aria-hidden className="size-2 flex-none rounded-full bg-white" />
                </li>
              );
            }),
          )}
        </ul>
      </div>
      <div className="mt-10">
        <div aria-hidden className="g-marquee-clip overflow-hidden">
          <div className="g-marquee" data-reverse style={{ "--g-speed": "90s" } as React.CSSProperties}>
            {[0, 1].map((copy) => (
              <div key={copy} className="flex flex-none">
                {[...tags, ...tags].map((tag, i) => (
                  <span
                    key={i}
                    className={cn(
                      "pr-[3vw] font-display text-[clamp(2.5rem,5.6vw,5rem)] font-semibold leading-[1.1] text-white",
                      i % 2 === 1 && "g-outline",
                    )}
                  >
                    {tag}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function Contact() {
  return (
    <section id="contact" data-shape="at" className="g-section !mb-0 lg:!py-28">
      <div className="g-wrap">
        {/* Room for the "@": the particle field draws it on this element. */}
        <div aria-hidden data-shape-slot className="mx-auto mt-8 h-[clamp(13rem,36vh,21rem)] lg:mt-0" />
        <div className="mx-auto mt-6 w-fit max-w-full text-center">
          <Rise>
            <p className="text-lg text-mist">work with me:</p>
            <a
              href={`mailto:${site.email}`}
              className="mt-2 block break-all text-[clamp(1.5rem,5.7vw,5.25rem)] font-extralight leading-[1.25] text-mist transition-colors hover:text-white"
            >
              {site.email}
            </a>
          </Rise>
          <Rise delay={0.12}>
            <ul className="mt-8 flex flex-wrap justify-center gap-x-10 gap-y-3 text-lg text-white">
              {profiles.map((s) => (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noreferrer" className="transition-colors hover:text-ember">
                    {s.label}
                  </a>
                </li>
              ))}
              <li>
                <a href={site.resumeUrl} target="_blank" rel="noreferrer" className="transition-colors hover:text-ember">
                  Download CV
                </a>
              </li>
            </ul>
          </Rise>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="relative z-10 pb-16 text-mist">
      <div className="g-wrap flex flex-wrap items-baseline justify-between gap-x-10 gap-y-2">
        <p>
          ©{new Date().getFullYear()} {site.name} - {site.location}
        </p>
        <p className="text-sm text-mist/75">
          One content file, two designs. This is Galaxy.{" "}
          {/* The other design has its own root layout, so this is a full page load. */}
          <Link href="/" className="text-white underline underline-offset-4 transition-colors hover:text-ember">
            See Signal
          </Link>
        </p>
      </div>
    </footer>
  );
}
