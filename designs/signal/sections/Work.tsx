import { contributions } from "@/data/portfolio";
import { Label, Line, Section } from "@/designs/signal/ui/primitives";

/** Engineering contributions as a ruled list: what was built, why, and with what. */
export function Work() {
  return (
    <Section id="work" theme="bone" index="03" label="Work" className="wrap py-[14vh]">
      <span aria-hidden className="ghost-number absolute right-[var(--gutter)] top-[6vh]">
        03
      </span>
      <div className="rule" />
      <div className="cols relative pt-9">
        <Label index="03">Selected work</Label>
        <h2 className="display">
          <Line>
            The <span className="techno">work.</span>
          </Line>
        </h2>
      </div>

      <ol className="relative mt-[10vh] border-t border-fg/15">
        {contributions.map((item, i) => (
          <li
            key={item.area}
            className="group grid gap-x-8 gap-y-5 border-b border-fg/15 py-9 transition-[padding] duration-500 ease-out-expo hover:pl-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,6fr)_minmax(0,5fr)] lg:py-11"
          >
            <span className="label pt-3">{String(i + 1).padStart(2, "0")}</span>
            <div>
              <h3 className="title">{item.area}</h3>
              <p className="mt-4 max-w-[36rem] text-lg leading-snug tracking-[-0.025em] text-fg/70">
                {item.contribution}
              </p>
            </div>
            <div className="lg:pt-3">
              <p className="max-w-[30rem] leading-snug text-fg/55">{item.problem}</p>
              <ul className="tagline mt-5 flex flex-wrap gap-x-5 gap-y-2 text-fg/45 transition-colors duration-500 group-hover:text-accent">
                {item.skills.map((skill) => (
                  <li key={skill}>{skill}</li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}
