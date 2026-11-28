# Afspraken voor alle projecten

Wat voor elk project in het Lab geldt. Wijkt een project af, dan staat dat in zijn eigen README.

## Stack

Next.js 16 (App Router) · React 19 · TypeScript · Bun · Tailwind CSS v4 · shadcn/ui op Base UI ·
Vitest · Biome. Next 16 wijkt af van oudere versies: lees de gids in
`node_modules/next/dist/docs/` voor je code schrijft (zie de `AGENTS.md` van elk project).

## Commando's

| Commando | Wat het doet |
|---|---|
| `bun dev` | Dev-server |
| `bun run build` | Productiebuild |
| `bun run test` | Unittests (Vitest); niet `bun test`, dat is Buns eigen testrunner |
| `bun run lint` / `bun run format` | Biome |
| `bun run typecheck` | TypeScript |

## Poorten lokaal

| App | Poort |
|---|---|
| Formateur | 3000 |
| Hypotheur | 3001 |
| Lab-site | 3002 |

Een nieuw project neemt de volgende vrije poort.

## Deployen en domeinen

Elk project is een eigen Vercel-project. Een push naar `main` gaat live op
`<project>.sennedewever.be`; andere branches krijgen een voorbeeld-URL.

De Lab-site is het Vercel-project `lab` met **Root Directory** `site`. Er hangen twee domeinen
aan: `lab.sennedewever.be` (het hoofdadres; canonical-links wijzen daarheen) en
`sennedewever.be`. Stel `sennedewever.be` in Vercel in als redirect naar `lab.sennedewever.be`,
of laat het dezelfde site tonen; krijgt het hoofddomein later een eigen homepage, dan haal je het
hier gewoon weg.

De site heeft de submodules niet nodig om te bouwen: `bun scripts/sync.ts` kopieert de
screenshots naar `site/public/projecten/`, en die worden mee gecommit.

## Wat de projecten delen

- **Taal:** de interface is Nederlands (nl-BE), de code en commits Engels.
- **Geen account, geen e-mailadres**, gegevens blijven in de browser.
- **Thema:** één cookie op sennedewever.be, zie [thema.md](thema.md).
- **README:** een Nederlandse productpagina met `docs/hero.svg` bovenaan en screenshots in
  `docs/screenshots/`. De Lab-site gebruikt precies die bestanden.

## Waarom kopieën en geen symlinks

Elk project bouwt los op Vercel, met alleen zijn eigen repo. Een symlink naar `../shared` bestaat
daar niet, en op Windows werken symlinks in git bovendien alleen met Developer Mode. Daarom
staat gedeelde code één keer in `shared/` en kopieert `scripts/sync.ts` ze naar elk project.
`bun scripts/sync.ts --check` zegt of er iets uit de pas loopt.
