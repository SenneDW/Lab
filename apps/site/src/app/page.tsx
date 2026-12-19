import { LiveCount } from "@/components/live-count";
import { ProjectCard } from "@/components/project-card";
import { apps, games, others, type Project } from "@/lib/projects";

/** The sections of the home page, each with a heading of its own. Empty ones are left out. */
const sections: {
  id: string;
  title: string;
  intro: string;
  projects: Project[];
}[] = [
  {
    id: "webapps",
    title: "Kleine webapps die één vraag goed beantwoorden",
    intro:
      "Welke regering is er mogelijk? Hoeveel mag mijn eerste huis kosten? Hoe draai je een eetfestijn zonder stapels bonnetjes? Gratis, en waar het kan zonder account en met je gegevens in je browser.",
    projects: apps,
  },
  {
    id: "om-te-spelen",
    title: "Om te spelen",
    intro:
      "Niet alles moet nuttig zijn. Iets voor tussendoor, ook gratis en zonder account.",
    projects: games,
  },
  {
    id: "ander-werk",
    title: "Ander werk",
    intro:
      "Websites buiten het Lab, gemaakt voor een evenement of een vereniging.",
    projects: others,
  },
];

export default function Home() {
  // Cards fade in one after another down the whole page, so each section starts where the
  // previous one stopped.
  let offset = 0;

  return (
    <div className="flex flex-col gap-10">
      <section className="flex max-w-2xl flex-col gap-3">
        <p className="text-sm font-medium text-primary">Lab</p>
        <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          Projecten van Senne De Wever
        </h1>
        <p className="text-muted-foreground text-pretty">
          Een verzameling webapps, een kaartspel en websites. Gratis, en bijna
          allemaal zonder account.
        </p>
        <LiveCount />
      </section>
      {sections
        .filter((section) => section.projects.length > 0)
        .map((section, i) => {
          const start = offset;
          offset += section.projects.length;
          return (
            <section
              key={section.id}
              aria-labelledby={section.id}
              className={
                i === 0
                  ? "flex flex-col gap-6"
                  : "flex flex-col gap-6 border-t pt-10"
              }
            >
              <div className="flex max-w-2xl flex-col gap-2">
                <h2
                  id={section.id}
                  className="text-2xl font-semibold tracking-tight text-balance"
                >
                  {section.title}
                </h2>
                <p className="text-muted-foreground text-pretty">
                  {section.intro}
                </p>
              </div>
              <div className="grid gap-6 md:grid-cols-2">
                {section.projects.map((project, index) => (
                  <ProjectCard
                    key={project.slug}
                    project={project}
                    index={start + index}
                    headingLevel={3}
                  />
                ))}
              </div>
            </section>
          );
        })}
    </div>
  );
}
