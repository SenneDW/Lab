import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { actionLabel, type Project } from "@/lib/projects";
import { ProjectHero } from "./project-hero";

export function ProjectCard({
  project,
  index,
  headingLevel = 2,
}: {
  project: Project;
  index: number;
  /** 3 when the card sits under a section heading of its own, such as "Om te spelen". */
  headingLevel?: 2 | 3;
}) {
  const Heading = headingLevel === 3 ? "h3" : "h2";

  return (
    <article
      className="anim-fade-up group relative flex flex-col overflow-hidden rounded-xl border bg-card shadow-xs transition-shadow hover:shadow-md"
      style={{ "--delay": `${index * 0.08}s` } as React.CSSProperties}
    >
      <Link
        href={`/${project.slug}`}
        className="block border-b"
        tabIndex={-1}
        aria-hidden
      >
        <ProjectHero project={project} />
      </Link>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-center gap-2">
          <span
            className="size-2.5 rounded-full"
            style={{ background: `oklch(0.55 0.12 ${project.hue})` }}
            aria-hidden
          />
          <Heading className="text-lg font-semibold tracking-tight">
            <Link
              href={`/${project.slug}`}
              className="after:absolute after:inset-0"
            >
              {project.name}
            </Link>
          </Heading>
          <span className="ml-auto rounded-full border px-2 py-0.5 text-xs text-muted-foreground">
            {project.status}
          </span>
        </div>
        <p className="font-medium">{project.tagline}</p>
        <p className="text-sm text-muted-foreground">{project.description}</p>
        {/* On mobile the button sits under the tags, so a long tag row can't push it around. */}
        <div className="mt-auto flex flex-col items-start gap-3 pt-2 sm:flex-row sm:items-center">
          <div className="flex flex-wrap gap-2">
            {project.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-md bg-secondary px-2 py-0.5 text-xs text-secondary-foreground"
              >
                {tag}
              </span>
            ))}
          </div>
          <a
            href={project.url}
            target="_blank"
            rel="noreferrer"
            className="relative z-10 inline-flex min-h-9 shrink-0 items-center gap-1 rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 sm:ml-auto"
          >
            {actionLabel(project)}
            <ArrowUpRight className="size-4" />
          </a>
        </div>
      </div>
    </article>
  );
}
