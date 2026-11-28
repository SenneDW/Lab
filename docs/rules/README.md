# Rules for every project

This folder is the source for every repo in the Lab. Each project sees it as `lab-docs/rules/`
(a link to this folder, created by `bun scripts/sync.ts`), and each project's `CLAUDE.md` loads
it. Change something here and it applies everywhere at once.

| File | About |
|---|---|
| [product.md](product.md) | What every app promises: free, no account, honest about its sources |
| [design.md](design.md) | Colour, typography, layout, components, motion |
| [copy.md](copy.md) | Language and tone of the interface |
| [code.md](code.md) | Stack, structure, testing, commits, what never goes in a public repo |

A rule that doesn't fit one project goes in that project itself (its README or `AGENTS.md`),
with the reason. The rules here stay general.
