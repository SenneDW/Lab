# Lab

De verzamelrepo van mijn kleine webapps. Elk project is een eigen GitHub-repo en zit hier als
**git submodule** in; daarnaast staan hier de site die alles bundelt en de documentatie en code
die de projecten delen.

👉 **[lab.sennedewever.be](https://lab.sennedewever.be)** (ook op sennedewever.be)

| Project | Wat het doet | Live |
|---|---|---|
| [Formateur](https://github.com/SenneDW/Formateur) | Bouw je eigen meerderheid met de verkiezingsuitslag van 2024 | [formateur.sennedewever.be](https://formateur.sennedewever.be) |
| [Hypotheur](https://github.com/SenneDW/Hypotheur) | Weet wat je kan kopen: je eerste woning in België, tot op de cent | [hypotheur.sennedewever.be](https://hypotheur.sennedewever.be) |

## Wat staat waar

```
Formateur/      submodule → github.com/SenneDW/Formateur
Hypotheur/      submodule → github.com/SenneDW/Hypotheur
site/           de Lab-site (Next.js), deployt naar lab.sennedewever.be
shared/         code die in elk project identiek moet zijn (bv. theme-store.ts)
docs/           afspraken die voor alle projecten gelden
  regels/       design, teksten, product en code: de regels voor elke repo
scripts/sync.ts koppelt docs/ in elk project (als lab-docs/), kopieert shared/ naar de
                projecten en de screenshots naar de site
```

Elk project heeft zo een map `lab-docs/` die naar `docs/` hier wijst, en een `CLAUDE.md` die de
regels inlaadt. Eén keer aanpassen in `docs/regels/` en het geldt overal.

## Aan de slag

```powershell
git clone --recursive https://github.com/SenneDW/Lab.git
```

Al gekloond zonder `--recursive`? Haal de projecten dan op met:

```powershell
git submodule update --init
```

| Commando (in de hubmap) | Wat het doet |
|---|---|
| `bun scripts/sync.ts` | Koppelingen maken, `shared/` naar elk project kopiëren, screenshots naar de site. Draai dit ook meteen na het klonen. |
| `bun scripts/sync.ts --check` | Alleen nakijken of alles gelijk loopt |
| `cd site; bun dev` | De Lab-site op http://localhost:3002 |

## Documentatie

- [Regels voor alle projecten](docs/regels/README.md): product, design, teksten, code
- [Afspraken voor alle projecten](docs/afspraken.md): stack, commando's, deployen, domeinen
- [Gedeeld thema](docs/thema.md): één kleurkeuze voor alle sites op sennedewever.be
- [Een nieuw project toevoegen](docs/nieuw-project.md)
