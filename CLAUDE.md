# Lab (hub)

This folder is the hub repo. `Formateur/` and `Hypotheur/` are git submodules, each its own repo
with its own `AGENTS.md`: commit project changes inside that folder, then commit the updated
submodule pointer here. `site/` is the Lab collection site (lab.sennedewever.be).

- Shared rules for every project: `docs/afspraken.md` (Dutch).
- Code that must be identical in every project lives in `shared/`; never edit the copies in the
  projects. Change `shared/`, run `bun scripts/sync.ts`, commit in each project.
- The project list for the site is `site/src/lib/projects.ts`; the sync script reads it too.
- No symlinks across repos: each project builds alone on Vercel.
