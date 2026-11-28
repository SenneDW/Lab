# Een nieuw project toevoegen

1. **Maak het project** als eigen repo naast de andere (zelfde stack, zie
   [afspraken.md](afspraken.md)). Kopieer `theme.ts`, `globals.css` en de thema-toggle uit een
   bestaand project, of zet het eerst hier en draai de sync.
2. **Zet het in de hub** als submodule:

   ```powershell
   git submodule add https://github.com/SenneDW/<Naam>.git <Naam>
   ```

   Staat de map er al als repo, dan neemt git ze gewoon over.
3. **Voeg het toe aan de site** in [`site/src/lib/projects.ts`](../site/src/lib/projects.ts):
   naam, tagline, beschrijving, URL, repo, tint en de screenshots in `<Naam>/docs/screenshots/`.
4. **Synchroniseer.** De sync leest `projects.ts`, dus er valt niets anders in te stellen. Hij
   maakt ook `lab-docs/` aan in het project; zet `/lab-docs` in de `.gitignore` van het project
   en kopieer de `CLAUDE.md` van een bestaand project, zodat de regels ingeladen worden:

   ```powershell
   bun scripts/sync.ts
   ```

5. **Deploy** het project als eigen Vercel-project op `<naam>.sennedewever.be`, en commit de hub
   (submodule, `projects.ts`, de nieuwe screenshots).
