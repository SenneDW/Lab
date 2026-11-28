# Conventions for every project

What applies to every project in the Lab. When a project deviates, its own README says so.

## Stack

Next.js 16 (App Router) · React 19 · TypeScript · Bun · Tailwind CSS v4 · shadcn/ui on Base UI ·
Vitest · Biome. Next 16 differs from older versions: read the guide in
`node_modules/next/dist/docs/` before writing code (see each project's `AGENTS.md`).

## Commands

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
| Formateur | 3000 |
| Hypotheur | 3001 |
| Lab site | 3002 |

A new project takes the next free port.

## Deploys and domains

Each project is its own Vercel project. A push to `main` with `[deploy]` in the commit message
goes live on `<project>.sennedewever.be`; other pushes are skipped (see
[rules/code.md](rules/code.md#deploys)). The same goes for preview URLs on other branches.

The Lab site is the Vercel project `lab` with **Root Directory** `site`. It has two domains:
`lab.sennedewever.be` (the main address; canonical links point there) and `sennedewever.be`.
Set `sennedewever.be` up in Vercel as a redirect to `lab.sennedewever.be`, or let it show the same
site; if the root domain later gets its own homepage, just remove it here.

The site doesn't need the submodules to build: `bun scripts/sync.ts` copies the screenshots to
`site/public/projecten/`, and those are committed.

## What the projects share

- **Language:** the interface is Dutch (nl-BE); code, docs and commits are English.
- **No account, no email address**; data stays in the browser.
- **Theme:** one cookie on sennedewever.be, see [theme.md](theme.md).
- **README:** a Dutch product page with `docs/hero.svg` at the top and screenshots in
  `docs/screenshots/`. The Lab site uses exactly those files. Before *Onder de motorkap* there is
  a *Meer uit het Lab* section listing the other projects, with a link to lab.sennedewever.be and
  the Lab repo. When a project is added, update that section in every README.

## Docs linked, code copied

- **Docs and rules: a link.** Each project has a `lab-docs/` folder that points to `docs/` in the
  hub (a junction on Windows, which needs no admin rights). What you change here shows up in
  every project right away, and each project's `CLAUDE.md` loads [the rules](rules/README.md).
  The link is in each project's `.gitignore`: it only exists on a computer with the hub.
- **Shared code: a copy.** Each project builds on its own on Vercel, with only its own repo; a
  link to `../shared` doesn't exist there. So shared code lives once in `shared/` and
  `scripts/sync.ts` copies it into each project.

`bun scripts/sync.ts` creates missing links and updates the copies; `--check` only reports what
is out of sync.
