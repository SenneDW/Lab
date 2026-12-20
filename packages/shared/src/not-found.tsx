import { labUrl } from "./lab-urls";

/**
 * The 404 page every app shows (`@lab/shared/not-found`), rendered from each app's
 * `src/app/not-found.tsx` inside its own layout, so the nav and footer stay.
 *
 * `current` hides the app's own link: on its own 404, "Naar de startpagina" already goes there.
 * The links cover every project in the Lab, the card game in its own repo included.
 */
const projects = [
  { slug: "eetfestijn", name: "Eetfestijn" },
  { slug: "formateur", name: "Formateur" },
  { slug: "hypotheur", name: "Hypotheur" },
  { slug: "lutgarden", name: "Lutgarden" },
] as const;

export type LabApp = (typeof projects)[number]["slug"];

export function NotFound({ current }: { current?: LabApp }) {
  const others = projects.filter((app) => app.slug !== current);

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col items-center justify-center gap-4 px-4 py-20 text-center sm:px-6">
      <p className="text-7xl font-semibold tracking-tighter text-primary tabular-nums sm:text-8xl">
        404
      </p>
      <h1 className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
        Pagina niet gevonden
      </h1>
      <p className="max-w-md text-pretty text-muted-foreground">
        Deze pagina bestaat niet of is verplaatst. Controleer de link, of ga
        verder bij een van de projecten.
      </p>
      <a
        href="/"
        className="mt-2 inline-flex h-10 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
      >
        Naar de startpagina
      </a>
      <nav
        aria-label="Projecten in het Lab"
        className="flex flex-wrap justify-center gap-1"
      >
        {others.map((app) => (
          <a
            key={app.slug}
            href={labUrl(app.slug)}
            className="inline-flex h-9 items-center rounded-md px-3 text-sm text-muted-foreground underline-offset-4 transition-colors hover:bg-accent hover:text-accent-foreground hover:underline"
          >
            {app.name}
          </a>
        ))}
      </nav>
    </main>
  );
}
