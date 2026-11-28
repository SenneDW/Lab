# Shared theme

A colour you pick on one site, you also get on the others. That works through one cookie,
`sdw-theme`, on the domain `sennedewever.be`, so every subdomain sees it. Locally the cookie is
host-only; because cookies ignore the port, apps on different localhost ports share it too.

## Files

| File | Shared? | What's in it |
|---|---|---|
| `src/lib/theme-store.ts` | **yes**, source in [`shared/`](../shared/theme-store.ts) | reading and writing the cookie, the init script in `<head>` |
| `src/lib/theme-store.test.ts` | **yes** | tests for the cookie domain and format |
| `src/lib/theme.ts` | no | palettes, default colour, `LEGACY_PREFIXES` (that site's old localStorage keys) |
| `src/app/globals.css` | no, but keep the palette blocks identical | the colours per palette (`--h`, `--s`, `--ah`) |

## Changing the theme code

1. Edit `shared/theme-store.ts` (and the test).
2. `bun scripts/sync.ts`
3. Commit in every project that changed, and commit the new submodule pointer in the hub.

A new palette must be in `theme.ts` and `globals.css` in every project. If it's missing
somewhere, that site falls back to the default colour.
