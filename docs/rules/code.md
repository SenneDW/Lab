# Code

## Stack

Next.js 16 (App Router) · React 19 · TypeScript (strict) · Bun · Tailwind CSS v4 ·
shadcn/ui on Base UI · lucide-react · Vitest · Biome. New projects use the same versions.

Next 16 differs from what you know: read the guide in `node_modules/next/dist/docs/` first.

## Structure

```
src/app/          routes
src/components/   components; ui/ is shadcn and isn't linted
src/lib/          calculations, data, theme.ts, theme-store.ts (shared), site.ts
scripts/          scripts that rebuild data from the source
docs/             hero.svg and screenshots for the README and the Lab site
```

- Calculations are pure functions in `src/lib/`, separate from React, with tests next to them
  (`*.test.ts`).
- Generated data comes from a script in `scripts/`; never edit it by hand.
- `src/lib/theme-store.ts` comes from the hub (`shared/`): change it there, then run
  `bun scripts/sync.ts`.

## Checks before a commit

`bun run lint`, `bun run typecheck`, `bun run test` (not `bun test`) and, for visible changes, a
check in the browser: light and dark, desktop and mobile.

## Commits

- English, imperative mood, say what the user notices: "Show the party chair on party cards".
- One topic per commit. Never commit secrets (`.env`).
- `main` goes live right away through Vercel; work on anything bigger on a branch.
