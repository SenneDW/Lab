import Link from "next/link";
import { projects } from "@/lib/projects";
import { LogoMark } from "./logo";
import { ThemeToggle } from "./theme-toggle";

export function SiteNav() {
  return (
    <header className="border-b bg-card">
      <nav className="mx-auto flex w-full max-w-6xl items-center gap-4 px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2 font-semibold tracking-tight"
        >
          <LogoMark className="size-7" />
          <span>Lab</span>
        </Link>
        <div className="flex min-w-0 gap-1 overflow-x-auto text-sm">
          {projects.map((project) => (
            <Link
              key={project.slug}
              href={`/${project.slug}`}
              className="rounded-md px-3 py-1.5 whitespace-nowrap text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
            >
              {project.name}
            </Link>
          ))}
        </div>
        <div className="ml-auto">
          <ThemeToggle />
        </div>
      </nav>
    </header>
  );
}
