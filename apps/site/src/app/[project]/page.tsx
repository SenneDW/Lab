import { ArrowLeft, ArrowRight, ArrowUpRight, Code } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProjectHero } from "@/components/project-hero";
import { ScreenshotGallery } from "@/components/screenshot-gallery";
import {
  actionLabel,
  getProject,
  projects,
  screenshotSrc,
} from "@/lib/projects";

export function generateStaticParams() {
  return projects.map((project) => ({ project: project.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({
  params,
}: PageProps<"/[project]">): Promise<Metadata> {
  const project = getProject((await params).project);
  if (!project) return {};
  return {
    title: `${project.name}: ${project.tagline}`,
    description: project.description,
    alternates: { canonical: `/${project.slug}` },
  };
}

export default async function ProjectPage({ params }: PageProps<"/[project]">) {
  const project = getProject((await params).project);
  if (!project) notFound();

  const i = projects.indexOf(project);
  const prev = projects[(i - 1 + projects.length) % projects.length];
  const next = projects[(i + 1) % projects.length];

  return (
    <div className="flex flex-col gap-10">
      <Link
        href="/"
        className="inline-flex w-fit items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Alle projecten
      </Link>

      <section className="grid gap-8 lg:grid-cols-[1fr_1.4fr] lg:items-center">
        <div className="flex flex-col gap-4">
          <h1 className="text-4xl font-semibold tracking-tight">
            {project.name}
          </h1>
          <p className="text-xl font-medium">{project.tagline}</p>
          <p className="text-muted-foreground text-pretty">
            {project.description}
          </p>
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
          <div className="flex flex-wrap gap-2 pt-2">
            <a
              href={project.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
            >
              {actionLabel(project)} {project.name}
              <ArrowUpRight className="size-4" />
            </a>
            {/* A project in a private repo has no source to show. */}
            {project.repo && (
              <a
                href={project.repo}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-md border px-4 py-2 text-sm font-medium transition-colors hover:bg-accent"
              >
                <Code className="size-4" />
                Broncode
              </a>
            )}
          </div>
          <p className="text-xs text-muted-foreground">
            {new URL(project.url).host}
          </p>
        </div>
        <ProjectHero project={project} className="rounded-xl border" />
      </section>

      {project.highlights && (
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <h2 className="sr-only">Wat je krijgt</h2>
          {project.highlights.map((h) => (
            <div
              key={h.title}
              className="flex flex-col gap-1.5 rounded-xl border bg-card p-5"
            >
              <h3 className="font-semibold tracking-tight text-balance">
                {h.title}
              </h3>
              <p className="text-sm text-muted-foreground text-pretty">
                {h.text}
              </p>
            </div>
          ))}
        </section>
      )}

      {/* A new project can go up before its screenshots exist. */}
      {project.screenshots.length > 0 && (
        <section className="flex flex-col gap-4">
          <h2 className="text-xl font-semibold tracking-tight">Rondleiding</h2>
          <ScreenshotGallery
            shots={project.screenshots.map((shot) => ({
              src: screenshotSrc(project, shot),
              caption: shot.caption,
            }))}
          />
        </section>
      )}

      {projects.length > 1 && (
        <nav
          aria-label="Andere projecten"
          className="grid gap-3 border-t pt-6 sm:grid-cols-2"
        >
          <Link
            href={`/${prev.slug}`}
            className="flex flex-col gap-0.5 rounded-lg border p-4 transition-colors hover:bg-accent"
          >
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
              <ArrowLeft className="size-3" /> Vorige
            </span>
            <span className="font-medium">{prev.name}</span>
          </Link>
          <Link
            href={`/${next.slug}`}
            className="flex flex-col items-end gap-0.5 rounded-lg border p-4 text-right transition-colors hover:bg-accent"
          >
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
              Volgende <ArrowRight className="size-3" />
            </span>
            <span className="font-medium">{next.name}</span>
          </Link>
        </nav>
      )}
    </div>
  );
}
