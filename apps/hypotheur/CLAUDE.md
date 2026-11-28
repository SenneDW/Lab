@AGENTS.md

# Lab rules

This app lives in the Lab monorepo (`apps/hypotheur`). The rules for every app are in the repo root:
`CLAUDE.md` there imports `docs/rules/`, and Claude Code loads it from here too. Shared code is
the `@lab/shared` package in `packages/shared`; edit it there, never copy it into this app.
