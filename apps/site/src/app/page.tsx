import { ProjectCard } from "@/components/project-card";
import { apps, games } from "@/lib/projects";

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
      <section aria-label="Apps" className="grid gap-6 md:grid-cols-2">
        {apps.map((project, index) => (
          <ProjectCard key={project.slug} project={project} index={index} />
        ))}
      </section>
      {games.length > 0 && (
        <section
          aria-labelledby="om-te-spelen"
          className="flex flex-col gap-6 border-t pt-10"
        >
          <div className="flex max-w-2xl flex-col gap-2">
            <h2
              id="om-te-spelen"
              className="text-2xl font-semibold tracking-tight text-balance"
            >
              Om te spelen
            </h2>
            <p className="text-muted-foreground text-pretty">
              Niet alles moet nuttig zijn. Iets voor tussendoor, ook gratis en
              zonder account.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            {games.map((project, index) => (
              <ProjectCard
                key={project.slug}
                project={project}
                index={apps.length + index}
                headingLevel={3}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
