"use client";

import { LabLink } from "@lab/shared/lab-link";
import { LiveHere } from "@lab/shared/live-count";
import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { LogoMark } from "./logo";
import { ThemeToggle } from "./theme-toggle";

const links = [
  { href: "/", label: "Coalitiebouwer" },
  { href: "/kaart", label: "Kaart" },
  { href: "/uitslag", label: "Uitslag" },
  { href: "/partijen", label: "Partijen" },
  { href: "/lokaal", label: "Lokaal" },
  { href: "/begrippen", label: "Begrippen" },
] as const;

export function SiteNav() {
  const pathname = usePathname();
  // The menu is open for the page it was opened on, so navigating closes it.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenOn(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const linkClass = (href: string) =>
    cn(
      "rounded-md px-3 py-1.5 whitespace-nowrap text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground",
      pathname === href && "bg-accent text-accent-foreground",
    );

  return (
    <header className="border-b bg-card">
      <nav className="mx-auto flex w-full max-w-7xl items-center gap-6 px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="flex min-h-9 items-center gap-2 font-semibold tracking-tight"
        >
          <LogoMark className="size-7" />
          <span>Formateur</span>
        </Link>
        <div className="hidden gap-1 text-sm md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={pathname === link.href ? "page" : undefined}
              className={linkClass(link.href)}
            >
              {link.label}
            </Link>
          ))}
        </div>
        <div className="ml-auto flex items-center gap-1">
          <LiveHere site="formateur" name="Formateur" />
          <LabLink />
          <ThemeToggle />
          <button
            type="button"
            className="inline-flex size-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground md:hidden"
            aria-label={open ? "Menu sluiten" : "Menu openen"}
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpenOn(open ? null : pathname)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </nav>
      {open && (
        <div id="mobile-nav" className="border-t md:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-0.5 px-4 py-2 text-sm sm:px-6">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={pathname === link.href ? "page" : undefined}
                className={cn(linkClass(link.href), "py-2")}
                onClick={() => setOpenOn(null)}
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
