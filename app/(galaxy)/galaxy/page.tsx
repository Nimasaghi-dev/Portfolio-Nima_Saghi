import { Orbit } from "@/designs/galaxy/Orbit";
import { Particles } from "@/designs/galaxy/Particles";
import { Cursor, Header } from "@/designs/galaxy/client";
import {
  About,
  Contact,
  Experience,
  Footer,
  Hero,
  Projects,
  Skills,
  Statement,
  Work,
} from "@/designs/galaxy/sections";

export default function Galaxy() {
  return (
    <>
      <Particles />
      <Header />
      <Cursor />
      <main id="main">
        <Hero />
        <Statement />
        <About />
        <Experience />
        <Work />
        <Skills />
        <Projects />
        <Orbit />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
