# Gedeeld thema

Een kleur die je op de ene site kiest, krijg je ook op de andere. Dat gebeurt met één cookie,
`sdw-theme`, op het domein `sennedewever.be`, dus voor elk subdomein zichtbaar. Lokaal is de
cookie host-only; omdat cookies de poort negeren, delen apps op verschillende localhost-poorten
hem ook.

## Bestanden

| Bestand | Gedeeld? | Wat erin staat |
|---|---|---|
| `src/lib/theme-store.ts` | **ja**, bron in [`shared/`](../shared/theme-store.ts) | cookie lezen en schrijven, het init-script in `<head>` |
| `src/lib/theme-store.test.ts` | **ja** | tests voor het cookiedomein en het formaat |
| `src/lib/theme.ts` | nee | paletten, standaardkleur, `LEGACY_PREFIXES` (oude localStorage-sleutels van die site) |
| `src/app/globals.css` | nee, maar hou de paletblokken gelijk | de kleuren per palet (`--h`, `--s`, `--ah`) |

## Iets veranderen aan de themacode

1. Pas `shared/theme-store.ts` aan (en de test).
2. `bun scripts/sync.ts`
3. Commit in elk project dat veranderd is, en commit de nieuwe submodule-pointer in de hub.

Een nieuw palet moet in elk project in `theme.ts` én `globals.css` staan. Staat het ergens niet,
dan valt die site terug op de standaardkleur.
