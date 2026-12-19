# Conventions for every project

What applies to every project in the Lab. When a project deviates, its own README says so.

## Stack

Next.js 16 (App Router) · React 19 · TypeScript · Bun · Tailwind CSS v4 · shadcn/ui on Base UI ·
Vitest · Biome. Next 16 differs from older versions: read the guide in
`node_modules/next/dist/docs/` before writing code (see each project's `AGENTS.md`).

## Commands

Run `bun install` once at the repo root (Bun workspaces). Inside an app folder:

| Command | What it does |
|---|---|
| `bun dev` | Dev server |
| `bun run build` | Production build |
| `bun run test` | Unit tests (Vitest); not `bun test`, which is Bun's own test runner |
| `bun run lint` / `bun run format` | Biome |
| `bun run typecheck` | TypeScript |

## Local ports

| App | Port |
|---|---|
| Lab site | 3000 |
| Formateur | 3001 |
| Hypotheur | 3002 |
| Netto (parked, never released; Verloneur on `feat/verloneur`) | 3003 |
| Eetfestijn (own repo) | 3004 |
| Lutgarden (card game, own repo, Vite) | 5180 |

A new project takes the next free port. The ports are in `packages/shared/src/lab-urls.ts` too,
so links between the sites point to localhost in development.

`bun run lint`, `bun run typecheck` and `bun run test` at the root run them in every workspace.

## Deploys and domains

Each app is its own Vercel project, connected to this repo with **Root Directory**
`apps/<name>`. A push to `main` with `[deploy]` in the commit message goes live on
`<project>.sennedewever.be`, but only for the apps whose folder (or `packages/`, or the root
`package.json`/`bun.lock`) changed since their last deploy; other pushes are skipped (see
[rules/code.md](rules/code.md#deploys)). The same goes for preview URLs on other branches.
`main` is the default branch and what is live; coding happens on `develop`, which is merged
into `main` and deployed when the user is happy with it (see
[rules/code.md](rules/code.md#branches)).

The Lab site is the Vercel project `lab` with **Root Directory** `apps/site`. It has two domains:
`lab.sennedewever.be` (the main address; canonical links point there) and `sennedewever.be`.
Set `sennedewever.be` up in Vercel as a redirect to `lab.sennedewever.be`, or let it show the same
site; if the root domain later gets its own homepage, just remove it here.

Next.js only serves the site's own `public/` folder, so `bun scripts/sync.ts` copies each app's
hero and screenshots to `apps/site/public/projecten/`, and those copies are committed.

## What the projects share

- **Language:** the interface is Dutch (nl-BE); code, docs and commits are English.
- **No account, no email address**; data stays in the browser.
- **Theme:** one cookie on sennedewever.be, see [theme.md](theme.md).
- **README:** a Dutch product page with `docs/hero.svg` at the top and screenshots in
  `docs/screenshots/`. The Lab site uses exactly those files. Before *Onder de motorkap* there is
  a *Meer uit het Lab* section listing the other projects, with a link to lab.sennedewever.be and
  the Lab repo. When a project is added, update that section in every README.

## One repo, one copy of everything

- **Docs and rules:** `docs/` at the root. The root `CLAUDE.md` loads [the rules](rules/README.md),
  and Claude Code reads it from inside every app folder too.
- **Shared code:** the workspace package `packages/shared` (`@lab/shared`). Apps import it, so a
  change there reaches every app in the same commit. Next.js compiles it through
  `transpilePackages`, and each `globals.css` has an `@source` line so Tailwind sees its classes.
