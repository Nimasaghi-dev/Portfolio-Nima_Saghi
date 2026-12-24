"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { projects } from "@/data/portfolio";
import { Label, Line, Section } from "@/designs/signal/ui/primitives";
import { cn } from "@/lib/utils";

const pad = (n: number) => String(n).padStart(2, "0");

/** Sticky heading on the left, projects on a line that fills as you scroll. */
export function Projects() {
  const list = useRef<HTMLOListElement>(null);
  const [current, setCurrent] = useState(0);

  const { scrollYProgress } = useScroll({ target: list, offset: ["start 0.6", "end 0.6"] });
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    setCurrent(Math.min(projects.length - 1, Math.max(0, Math.floor(v * projects.length))));
  });

  return (
    <Section id="projects" theme="dark" index="04" label="Projects" className="wrap py-[14vh]">
      <div className="grid gap-x-6 gap-y-16 lg:grid-cols-2">
        <div className="lg:sticky lg:top-[18vh] lg:self-start">
          <div className="rule lg:mr-[18%]" />
          <div className="pt-9">
            <Label index="04">Projects</Label>
            <h2 className="display mt-8">
              <Line>Built in</Line>
              <Line delay={0.08}>
                <span className="techno">public.</span>
              </Line>
            </h2>
            <p className="mt-8 max-w-[24rem] text-lg leading-relaxed text-fg/60">
              Personal and open work. The code for each one is on GitHub.
            </p>
            <p aria-hidden className="label mt-12 hidden lg:block">
              Project <span className="text-accent">{pad(current + 1)}</span> / {pad(projects.length)}
            </p>
          </div>
        </div>

        <ol ref={list} className="relative">
          <div aria-hidden className="absolute bottom-0 left-4 top-0 w-px bg-fg/12">
            <motion.div className="size-full origin-top bg-accent" style={{ scaleY: scrollYProgress }} />
          </div>

          {projects.map((project, i) => (
            <li key={project.slug} className="relative pb-[14vh] pl-16 last:pb-0">
              <span
                aria-hidden
                className={cn(
                  "absolute left-0 top-1 grid size-8 place-items-center rounded-full border bg-bg text-[0.625rem] tracking-[0.04em] transition-[border-color,color,box-shadow] duration-500",
                  i <= current
                    ? "border-accent text-accent shadow-[0_0_18px_-2px_var(--accent)]"
                    : "border-fg/20 text-fg/40",
                )}
              >
                {pad(i + 1)}
              </span>

              <h3 className="title">{project.title}</h3>
              <p className="mt-4 max-w-[34rem] text-lg leading-snug tracking-[-0.025em] text-fg/60">
                {project.description}
              </p>

              {project.image && (
                <div className="relative mt-8 aspect-[16/10] overflow-hidden rounded-2xl border border-fg/12 bg-fg/5">
                  <Image
                    src={project.image}
                    alt={`Screenshot of ${project.title}`}
                    fill
                    sizes="(min-width: 1024px) 42vw, 90vw"
                    className="object-cover object-top"
                  />
                </div>
              )}

              <ul className="tagline mt-6 flex flex-wrap gap-x-5 gap-y-2 text-fg/45">
                <li className="text-accent">{project.year}</li>
                {project.tags.map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </ul>

              <div className="mt-6 flex flex-wrap gap-6">
                {project.liveUrl && <ProjectLink href={project.liveUrl}>Visit site</ProjectLink>}
                {project.repoUrl && <ProjectLink href={project.repoUrl}>View code</ProjectLink>}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </Section>
  );
}

function ProjectLink({ href, children }: { href: string; children: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="group inline-flex items-center gap-1.5 border-b border-fg/25 pb-1 font-medium transition-colors hover:border-accent hover:text-accent"
    >
      {children}
      <ArrowUpRight
        aria-hidden
        className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
      />
    </a>
  );
}
