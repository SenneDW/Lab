# Adding a new project

1. **Create the app** in `apps/<name>/` (lowercase), with the same stack (see
   [conventions.md](conventions.md)). Copying an existing app and clearing out its `src/` is the
   quickest start. Keep from it: `package.json` (with `"@lab/shared": "workspace:*"`),
   `next.config.ts` (`transpilePackages: ["@lab/shared"]`), the `@source` line in `globals.css`,
   `vercel.json`, `CLAUDE.md` and `AGENTS.md`. Then run `bun install` at the root.
2. **Add it to the site** in [`apps/site/src/lib/projects.ts`](../apps/site/src/lib/projects.ts):
   name, `kind: "app"`, `folder: "apps/<name>"`, tagline, description, URL, repo link
   (`https://github.com/SenneDW/Lab/tree/main/apps/<name>`), hue and the screenshots in
   `apps/<name>/docs/screenshots/`. Add its address and port to
   [`packages/shared/src/lab-urls.ts`](../packages/shared/src/lab-urls.ts) and its link to the
   404 page in [`packages/shared/src/not-found.tsx`](../packages/shared/src/not-found.tsx).
3. **Sync** the images into the site; the script reads `projects.ts`, so there is nothing else to
   configure:

   ```powershell
   bun scripts/sync.ts
   ```

4. **Deploy** it as its own Vercel project on `<name>.sennedewever.be`: import the Lab repo, set
   **Root Directory** to `apps/<name>`, and leave "Include files outside the root directory"
   on. Add it to the *Meer uit het Lab* section of every README, give it the next free port in
   [conventions.md](conventions.md) and in `.claude/launch.json`, and commit.

## A project in its own repo

A project that lives outside this repo (such as the card game Lutgarden) can still be on the
site. In `projects.ts`, leave out `folder` (`bun scripts/sync.ts` skips it and only checks that
its images are there) and put its `hero.svg` and screenshots straight in
`apps/site/public/projecten/<slug>/`. Leave out `repo` when that repo is private: the site then
shows no "Broncode" link. A game gets `kind: "game"` and appears under *Om te spelen* on the home
page, below the apps. A full product that verenigingen use for real, with a backend and a domain
of its own (Eetfestijn), gets `kind: "product"`: it comes first, under *Voor je vereniging*, and
first in the navigation.
