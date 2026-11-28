# Code

## Stack

Next.js 16 (App Router) · React 19 · TypeScript (strict) · Bun · Tailwind CSS v4 ·
shadcn/ui op Base UI · lucide-react · Vitest · Biome. Nieuwe projecten nemen dezelfde versies.

Next 16 wijkt af van wat je kent: lees eerst de gids in `node_modules/next/dist/docs/`.

## Structuur

```
src/app/          routes
src/components/   componenten; ui/ is shadcn en wordt niet gelint
src/lib/          rekenwerk, data, theme.ts, theme-store.ts (gedeeld), site.ts
scripts/          scripts die data opnieuw opbouwen uit de bron
docs/             hero.svg en screenshots voor de README en de Lab-site
```

- Rekenwerk in pure functies in `src/lib/`, los van React, met tests ernaast (`*.test.ts`).
- Gegenereerde data komt uit een script in `scripts/`; nooit met de hand aanpassen.
- `src/lib/theme-store.ts` komt uit de hub (`shared/`): daar aanpassen, dan
  `bun scripts/sync.ts`.

## Controleren voor een commit

`bun run lint`, `bun run typecheck`, `bun run test` (niet `bun test`) en voor zichtbare
wijzigingen: nakijken in de browser, licht en donker, desktop en mobiel.

## Commits

- Engels, gebiedende wijs, zeg wat de gebruiker merkt: "Show the party chair on party cards".
- Eén onderwerp per commit. Geen geheimen (`.env`) committen.
- `main` gaat meteen live via Vercel; werk aan iets groters op een branch.
