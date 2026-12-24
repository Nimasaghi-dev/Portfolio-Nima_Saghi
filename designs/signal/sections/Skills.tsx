import { about, skills } from "@/data/portfolio";
import { Label, Line, RotatingBadge, Section } from "@/designs/signal/ui/primitives";

/** The toolbox, on the loudest background of the page. */
export function Skills() {
  const [before, after = ""] = about.principle.split(about.principleAccent);

  return (
    <Section id="skills" theme="green" index="05" label="Skills" className="wrap py-[16vh]">
      <span aria-hidden className="ghost-number absolute right-[var(--gutter)] top-[8vh]">
        05
      </span>
      <div className="rule" />
      <div className="cols relative pt-9">
        <div>
          <Label index="05">Skills</Label>
          <RotatingBadge
            text={`${skills.map((g) => g.category).join(" · ")} · `}
            className="mt-10 hidden lg:block"
          />
        </div>
        <h2 className="display">
          <Line>Tools,</Line>
          <Line delay={0.08}>
            not <span className="techno">buzzwords.</span>
          </Line>
        </h2>
      </div>

      <div className="relative mt-[10vh] grid gap-x-6 md:grid-cols-2">
        {skills.map((group, i) => (
          <article key={group.category} className="border-t border-fg/15 pb-16 pt-7">
            <div className="flex items-start justify-between gap-6">
              <h3 className="text-[clamp(3rem,8vw,7.25rem)] font-medium uppercase leading-[0.86] tracking-[-0.065em]">
                {group.category.replace(" & ", " + ")}
              </h3>
              <span className="label pt-2">{String(i + 1).padStart(2, "0")}</span>
            </div>
            <ul className="mt-7 flex max-w-[30rem] flex-wrap gap-x-5 gap-y-1.5 text-lg leading-snug tracking-[-0.025em] text-fg/75">
              {group.items.map((item) => (
                <li key={item.name}>{item.name}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>

      <div className="cols mt-[6vh]">
        <span />
        <p className="max-w-[20em] text-[clamp(1.7rem,3.65vw,3.3rem)] font-medium leading-[1.06] tracking-[-0.04em] lg:ml-[11%]">
          {before}
          <span className="techno">{about.principleAccent}</span>
          {after}
        </p>
      </div>
    </Section>
  );
}
