# Shared theme

A colour you pick on one site, you also get on the others. That works through one cookie,
`sdw-theme`, on the domain `sennedewever.be`, so every subdomain sees it. Locally the cookie is
host-only; because cookies ignore the port, apps on different localhost ports share it too.

## Files

| File | Shared? | What's in it |
|---|---|---|
| `packages/shared/src/theme.ts` | **yes** (`@lab/shared/theme`) | palettes, default colour, `LEGACY_PREFIXES` (old localStorage keys of every app) |
| `packages/shared/src/theme-store.ts` | **yes** (`@lab/shared/theme-store`) | reading and writing the cookie, the init script in `<head>` |
| `packages/shared/src/theme-store.test.ts` | **yes** | tests for the cookie domain and format |
| `apps/<name>/src/app/globals.css` | no, but keep the palette blocks identical | the colours per palette (`--h`, `--s`, `--ah`) |

## Changing the theme code

Edit the file in `packages/shared/src/` and run `bun run test` at the root. Every app uses the
change at once; there is nothing to copy.

A new palette must be in `theme.ts` and in the `globals.css` of every app. If it's missing
somewhere, that site falls back to the default colour.
