import { Chrome } from "@/designs/signal/site/Chrome";
import { Hero } from "@/designs/signal/sections/Hero";
import { RainTail } from "@/designs/signal/ui/Rain";
import { Intro } from "@/designs/signal/sections/Intro";
import { About } from "@/designs/signal/sections/About";
import { Experience } from "@/designs/signal/sections/Experience";
import { Work } from "@/designs/signal/sections/Work";
import { Projects } from "@/designs/signal/sections/Projects";
import { Skills } from "@/designs/signal/sections/Skills";
import { Contact } from "@/designs/signal/sections/Contact";

export default function Home() {
  return (
    <>
      <Chrome />
      <main id="main">
        <Hero />
        <RainTail />
        <Intro />
        <About />
        <Experience />
        <Work />
        <Projects />
        <Skills />
        <Contact />
      </main>
    </>
  );
}
