import { hero } from "@/data/portfolio";
import { Label, Line, Pill, Section } from "@/designs/signal/ui/primitives";

/** The one-sentence answer to "what do you do", with the two main actions. */
export function Intro() {
  const [before, after = ""] = hero.headline.split(hero.accent);

  return (
    <Section id="intro" theme="dark" index="00" label="Intro" className="wrap py-[18vh]">
      <div className="cols">
        <Label index="00">What I do</Label>
        <div>
          <h2 className="display max-w-[14em]">
            <Line>
              {before}
              <span className="techno">{hero.accent}</span>
              {after}
            </Line>
          </h2>
          <p className="mt-8 max-w-[34rem] text-lg leading-relaxed text-fg/60">{hero.intro}</p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Pill href={hero.ctas.cv.href} target="_blank" rel="noreferrer">
              {hero.ctas.cv.label}
            </Pill>
            <Pill href={hero.ctas.contact.href} variant="outline">
              {hero.ctas.contact.label}
            </Pill>
          </div>
        </div>
      </div>
    </Section>
  );
}
