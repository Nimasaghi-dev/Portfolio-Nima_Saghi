import { employer, hero } from "@/data/portfolio";
import { Label, Line, Section } from "@/designs/signal/ui/primitives";
import { cn } from "@/lib/utils";

const LETTERS = ["A", "B", "C", "D"];

/** One employer, shown as its roles side by side, newest first. */
export function Experience() {
  return (
    <Section id="experience" theme="bone" index="02" label="Experience" className="overflow-x-clip pb-[18vh]">
      <Marquee />

      <div className="wrap relative pt-[18vh]">
        <span aria-hidden className="ghost-number absolute right-[var(--gutter)] top-[10vh]">
          02
        </span>
        <div className="rule" />
        <div className="cols relative pt-9">
          <Label index="02">Experience</Label>
          <h2 className="display">
            <Line>One company.</Line>
            <Line delay={0.08}>
              <span className="techno">Two</span> roles.
            </Line>
          </h2>
        </div>

        <div className="mt-[12vh] grid gap-x-6 gap-y-16 md:grid-cols-2">
          {employer.roles.map((role, i) => (
            <article key={role.title} className={cn(i % 2 === 1 && "md:mt-32")}>
              <header className="flex items-end justify-between gap-6 border-b border-fg/15 pb-7">
                <h3 className="font-display text-[clamp(1.5rem,2.7vw,2.5rem)] font-medium leading-none tracking-[-0.02em]">
                  {role.title}
                </h3>
                <span className="label">{LETTERS[i]}</span>
              </header>
              <dl>
                <Row term="When">
                  <time dateTime={role.start}>{role.from}</time> to{" "}
                  {role.end ? <time dateTime={role.end}>{role.to}</time> : role.to}
                </Row>
                <Row term="Where">
                  {employer.company}, {employer.location}
                </Row>
                <Row term="What">{role.summary}</Row>
              </dl>
            </article>
          ))}
        </div>

        <div className="cols mt-[12vh]">
          <span />
          <div>
            <p className="max-w-[26em] text-[clamp(1.35rem,2.2vw,2rem)] font-medium leading-[1.15] tracking-[-0.035em]">
              {employer.about}
            </p>
            <ul className="tagline mt-8 flex flex-wrap gap-x-6 gap-y-2 text-fg/55">
              {employer.stack.map((tech) => (
                <li key={tech}>{tech}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </Section>
  );
}

function Row({ term, children }: { term: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[4.5rem_1fr] items-baseline gap-4 border-b border-fg/15 py-5">
      <dt className="label">{term}</dt>
      <dd className="text-lg leading-snug tracking-[-0.025em]">{children}</dd>
    </div>
  );
}

/** Band of the core stack, running under the About section. */
function Marquee() {
  const run = Array.from({ length: 6 }, () => hero.marquee).flat();
  return (
    <div aria-hidden className="overflow-hidden border-y border-fg/15 py-4">
      <div className="marquee">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex flex-none">
            {run.map((word, i) => (
              <span
                key={i}
                className="flex items-center gap-5 pr-5 text-lg font-medium uppercase leading-none tracking-[0.06em] text-fg/70"
              >
                {i % 2 === 0 ? word : <span className="techno !text-[0.82em]">{word}</span>}
                <span className="text-accent">✳</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
