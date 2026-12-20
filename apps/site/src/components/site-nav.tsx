"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { projects } from "@/lib/projects";
import { cn } from "@/lib/utils";
import { LogoMark } from "./logo";
import { ThemeToggle } from "./theme-toggle";

/**
 * The Lab's navigation: logo, a link per project, the theme button. From `md` the links sit in
 * the bar; on a phone they open under a menu button, in a panel over the page, so the bar itself
 * never moves. A choice, Escape or a tap outside closes it.
 */
export function SiteNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const onPointer = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  const links = (className: string) =>
    projects.map((project) => {
      const href = `/${project.slug}`;
      const active = pathname === href;
      return (
        <Link
          key={project.slug}
          href={href}
          aria-current={active ? "page" : undefined}
          onClick={() => setOpen(false)}
          className={cn(
            "rounded-md px-3 whitespace-nowrap text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground",
            className,
            active && "bg-accent text-accent-foreground",
          )}
        >
          {project.name}
        </Link>
      );
    });

  return (
    <header ref={headerRef} className="relative z-40 border-b bg-card">
      <nav
        aria-label="Lab"
        className="mx-auto flex w-full max-w-6xl items-center gap-4 px-4 py-3 sm:px-6"
      >
        <Link
          href="/"
          onClick={() => setOpen(false)}
          className="flex items-center gap-2 font-semibold tracking-tight"
        >
          <LogoMark className="size-7" />
          <span>Lab</span>
        </Link>
        <div className="hidden min-w-0 gap-1 overflow-x-auto text-sm md:flex">
          {links("py-1.5")}
        </div>
        <div className="ml-auto flex items-center gap-1">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="lab-menu"
            aria-label={open ? "Sluit het menu" : "Open het menu"}
            className="inline-flex size-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground md:hidden"
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </nav>
      <div
        id="lab-menu"
        hidden={!open}
        className="absolute inset-x-0 top-full border-b bg-card shadow-md md:hidden"
      >
        <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-3 sm:px-6">
          {links("flex min-h-11 items-center text-base")}
        </div>
      </div>
    </header>
  );
}
