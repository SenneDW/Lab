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

- [Conventional Commits](https://www.conventionalcommits.org): `type(scope): summary`, with the
  scope optional. English, imperative mood, lowercase after the colon, no full stop, and say
  what the user notices: `feat: show the party chair on party cards`.
- Types: `feat` (something new for the user), `fix` (a bug), `docs`, `style` (formatting only),
  `refactor`, `perf`, `test`, `build` (dependencies, build setup), `ci`, `chore` (anything
  else, such as a submodule bump or synced shared files).
- Scope when it helps: the area of the app (`feat(kaart): …`) or, in the hub, the folder
  (`docs(rules): …`, `chore(site): …`).
- A breaking change gets `!` after the type (`feat!: …`) and a `BREAKING CHANGE:` line in the
  body explaining what to do.
- One topic per commit. Never commit secrets (`.env`).
- Work on anything bigger on a branch.

## Deploys

Every push reaches Vercel, but it doesn't always build (a `vercel.json` decides):

- **Projects (Formateur, Hypotheur, …):** only builds when the commit message contains
  `[deploy]`, lowercase, for example `feat: show the party chair on party cards [deploy]`.
  Without it, the push is skipped and the live site stays as it was. The next `[deploy]` push
  builds everything since. Only add it when the user asks for a deploy.
  To deploy without a code change: `git commit --allow-empty -m "chore: deploy [deploy]"`.
- **Lab site (hub):** builds whenever a push changes something in `site/`; pushes that only
  touch `docs/`, `shared/`, `scripts/` or a submodule are skipped.
- New project: copy `vercel.json` from an existing project.

## Public repos

Every Lab repo is public on GitHub, and so is its full history. Whatever is committed can be
read by anyone, and deleting it later doesn't take it out of the history.

- **Never commit personal details:** no IBAN or other bank details, home address, phone number
  or personal email. Not in code, comments, docs, the README, screenshots or commit messages.
- **Never commit keys or tokens:** no API keys, Stripe secret or restricted keys (`sk_…`,
  `rk_…`), webhook secrets or access tokens. A secret goes in Vercel's environment variables and
  in a local `.env`, which is gitignored.
- **Public on purpose is fine:** a value meant to be seen by every visitor can be committed, such
  as a Stripe Payment Link (`https://buy.stripe.com/…`) or a publishable key (`pk_…`). It shows
  nothing beyond the public name set in that service.
- **Payments only through a hosted page** (Stripe Payment Link or similar). Never an IBAN, a
  bank transfer request or a payment QR code (EPC/SEPA, Payconiq), which reveal the account.
- **Check the diff before every commit** for any of the above, including in screenshots.
- **Committed something by mistake?** Treat it as leaked: revoke or rotate the key right away.
  Removing it from history doesn't make it secret again.
