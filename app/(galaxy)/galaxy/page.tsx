import { Nav } from "@/designs/galaxy/Nav";
import { Hero } from "@/designs/galaxy/sections/Hero";
import { Experience } from "@/designs/galaxy/sections/Experience";
import { Projects } from "@/designs/galaxy/sections/Projects";
import { Skills } from "@/designs/galaxy/sections/Skills";
import { About } from "@/designs/galaxy/sections/About";
import { CtaBand } from "@/designs/galaxy/sections/CtaBand";
import { Contact } from "@/designs/galaxy/sections/Contact";

export default function Home() {
  return (
    <>
      <Nav />
      <main id="main">
        <Hero />
        <Experience />
        <Projects />
        <Skills />
        <About />
        <CtaBand />
        <Contact />
      </main>
    </>
  );
}
