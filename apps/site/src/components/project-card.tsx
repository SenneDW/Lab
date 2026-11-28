import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { heroSrc, type Project } from "@/lib/projects";

export function ProjectCard({
  project,
  index,
}: {
  project: Project;
  index: number;
}) {
  return (
    <article
      className="anim-fade-up group relative flex flex-col overflow-hidden rounded-xl border bg-card shadow-xs transition-shadow hover:shadow-md"
      style={{ "--delay": `${index * 0.08}s` } as React.CSSProperties}
    >
      <Link
        href={`/${project.slug}`}
        className="block border-b bg-muted"
        tabIndex={-1}
        aria-hidden
      >
        {/* biome-ignore lint/performance/noImgElement: animated SVG banner, next/image would freeze it */}
        <img
          src={heroSrc(project)}
          alt=""
          width={1200}
          height={420}
          className="aspect-[1200/420] w-full object-cover"
        />
      </Link>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-center gap-2">
          <span
            className="size-2.5 rounded-full"
            style={{ background: `oklch(0.55 0.12 ${project.hue})` }}
            aria-hidden
          />
          <h2 className="text-lg font-semibold tracking-tight">
            <Link
              href={`/${project.slug}`}
              className="after:absolute after:inset-0"
            >
              {project.name}
            </Link>
          </h2>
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
            Open
            <ArrowUpRight className="size-4" />
          </a>
        </div>
      </div>
    </article>
  );
}
