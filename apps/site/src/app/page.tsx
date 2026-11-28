import { ProjectCard } from "@/components/project-card";
import { projects } from "@/lib/projects";

export default function Home() {
  return (
    <div className="flex flex-col gap-10">
      <section className="flex max-w-2xl flex-col gap-3">
        <p className="text-sm font-medium text-primary">Lab</p>
        <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          Kleine webapps die één vraag goed beantwoorden.
        </h1>
        <p className="text-muted-foreground text-pretty">
          Welke regering is er mogelijk? Hoeveel mag mijn eerste huis kosten?
          Elke app hier is gratis, werkt zonder account en houdt je gegevens in
          je browser. Je kleurkeuze reist mee van de ene app naar de andere.
        </p>
      </section>
      <section aria-label="Projecten" className="grid gap-6 md:grid-cols-2">
        {projects.map((project, index) => (
          <ProjectCard key={project.slug} project={project} index={index} />
        ))}
      </section>
    </div>
  );
}
