import { ProjectsBackdrop } from "@/components/ui/ProjectsBackdrop";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ProjectsGrid } from "@/components/projects/ProjectsGrid";

export function Projects() {
  return (
    <section
      id="projects"
      className="relative isolate scroll-mt-20 overflow-hidden py-24 sm:py-32"
    >
      <ProjectsBackdrop />
      <div className="mx-auto max-w-6xl px-gutter">
        <SectionHeading
          eyebrow="Projects"
          title="Featured projects"
          intro="Personal projects with public code or live demos. Pick a filter, or open any card for details."
        />
        <div className="mt-12">
          <ProjectsGrid />
        </div>
      </div>
    </section>
  );
}
