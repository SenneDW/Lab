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
- Code every app uses lives in `packages/shared` and is imported as `@lab/shared/…` (theme,
  theme store, Lab link). Change it there; never copy it into an app.

## Checks before a commit

`bun run lint`, `bun run typecheck`, `bun run test` (not `bun test`; at the repo root they run in
every workspace, which you need after a change in `packages/`) and, for visible changes, a
check in the browser: light and dark, desktop and mobile.

## Commits

- [Conventional Commits](https://www.conventionalcommits.org): `type(scope): summary`, with the
  scope optional. English, imperative mood, lowercase after the colon, no full stop, and say
  what the user notices: `feat: show the party chair on party cards`.
- Types: `feat` (something new for the user), `fix` (a bug), `docs`, `style` (formatting only),
  `refactor`, `perf`, `test`, `build` (dependencies, build setup), `ci`, `chore` (anything
  else, such as synced images).
- Scope: the app (`feat(formateur): …`, `fix(site): …`), `shared` for `packages/shared`, or the
  folder for the rest (`docs(rules): …`). One app per commit where you can.
- A breaking change gets `!` after the type (`feat!: …`) and a `BREAKING CHANGE:` line in the
  body explaining what to do.
- One topic per commit. Never commit secrets (`.env`).

## Branches

- **`main`** is the default branch on GitHub and is what is live.
- **`develop`** is the branch for coding: commit and push there. Pushes to `develop` don't
  change the live sites (at most a Vercel preview build).
- Anything bigger gets its own branch off `develop` (`feat/<topic>`), merged back into
  `develop` when it's done.
- **Release:** when the user is happy with `develop`, merge it into `main` and deploy. Nothing
  is committed on `main` directly, and nothing is merged into it unless the user asks:

  ```
  git switch main
  git merge --no-ff develop -m "chore: release [deploy]"
  git push
  git switch develop
  ```

  The `[deploy]` in the merge commit builds every app that changed since its last deploy; the
  Lab site builds on any push to `main` that changes it (see below).

## Deploys

Every app is its own Vercel project on this one repo (Root Directory `apps/<name>`). Every push
reaches all of them, but each one's `vercel.json` decides whether it builds:

- **Projects (Formateur, Hypotheur, Verloneur, …):** build only when the commit message contains
  `[deploy]`, lowercase, **and** something changed since that app's last deploy in its own
  folder, `packages/`, or the root `package.json`/`bun.lock`. Example:
  `feat(formateur): show the party chair on party cards [deploy]`. Without `[deploy]`, the push
  is skipped and the live sites stay as they were; the next `[deploy]` push builds everything
  since. Only add it when the user asks for a deploy.
  To deploy what is already committed: `git commit --allow-empty -m "chore: deploy [deploy]"`.
  It builds only the apps that changed since their last deploy.
- **Lab site:** builds whenever a push changes something in `apps/site/`, `packages/` or the root
  `package.json`/`bun.lock`; no `[deploy]` needed.
- New project: copy `vercel.json` from an existing app.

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
