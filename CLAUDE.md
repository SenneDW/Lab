# Lab (monorepo)

One repo for every project in the Lab, as Bun workspaces:

- `apps/<name>/`: each app (formateur, hypotheur, verloneur) and `apps/site/`, the Lab collection site
  (lab.sennedewever.be). Each app is its own Vercel project with that folder as Root Directory.
- `packages/shared/`: code every app uses, imported as `@lab/shared/theme`,
  `@lab/shared/theme-store` and `@lab/shared/lab-link`. Edit it once there; never copy it into an
  app. Apps list it in `transpilePackages` and in an `@source` line in `globals.css`.
- Shared rules for every project: `docs/conventions.md` and `docs/rules/` (imported below; Claude
  Code also loads this file when working inside an app folder).
- The project list for the site is `apps/site/src/lib/projects.ts`; `bun scripts/sync.ts` reads it
  to copy each app's README images into the site.
- Run `bun install` once at the root. `bun run lint`, `bun run typecheck` and `bun run test` at the
  root run them in every workspace; inside an app folder they run for that app only.

@docs/rules/README.md
@docs/rules/product.md
@docs/rules/design.md
@docs/rules/copy.md
@docs/rules/code.md
