# Adding a new project

1. **Create the project** as its own repo next to the others (same stack, see
   [conventions.md](conventions.md)). Copy `theme.ts`, `globals.css` and the theme toggle from an
   existing project, or put it here first and run the sync.
2. **Add it to the hub** as a submodule:

   ```powershell
   git submodule add https://github.com/SenneDW/<Name>.git <Name>
   ```

   If the folder already exists as a repo, git simply takes it over.
3. **Add it to the site** in [`site/src/lib/projects.ts`](../site/src/lib/projects.ts):
   name, tagline, description, URL, repo, hue and the screenshots in `<Name>/docs/screenshots/`.
4. **Sync.** The sync reads `projects.ts`, so there is nothing else to configure. It also creates
   `lab-docs/` in the project; add `/lab-docs` to the project's `.gitignore` and copy the
   `CLAUDE.md` of an existing project so the rules get loaded:

   ```powershell
   bun scripts/sync.ts
   ```

5. **Deploy** the project as its own Vercel project on `<name>.sennedewever.be` (copy
   `vercel.json` from an existing project so it only builds on `[deploy]`), add it to the
   *Meer uit het Lab* section of every README, and commit the hub (submodule, `projects.ts`, the
   new screenshots).
