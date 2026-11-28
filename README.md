<p align="center">
  <img src="site/public/hero.svg" alt="Lab: kleine webapps die één vraag goed beantwoorden. Formateur en Hypotheur." width="100%">
</p>

<h3 align="center">Kleine webapps die één vraag goed beantwoorden. 🧪</h3>

<p align="center">
  <a href="https://lab.sennedewever.be"><b>👉 Bekijk alle apps op lab.sennedewever.be</b></a>
</p>

<p align="center">
  Gratis · zonder account · zonder e-mailadres · je gegevens blijven in je browser
</p>

---

## Wat is het Lab?

Sommige vragen lijken simpel tot je ze probeert te beantwoorden. *Welke regering is er mogelijk
met deze uitslag?* *Hoeveel mag mijn eerste huis echt kosten, met alle kosten erbij?* Het
antwoord zit verspreid over officiële tabellen, simulators die de verkeerde vraag stellen en
bierviltjes.

Het Lab is een verzameling kleine webapps die zo'n vraag in één scherm beantwoorden. Ze zijn
gebouwd met [Claude Code](https://claude.com/claude-code), delen één stijl en onthouden je
kleurkeuze van de ene app naar de andere.

## De apps

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="https://formateur.sennedewever.be"><img src="site/public/projecten/formateur/hero.svg" alt="Formateur" width="100%"></a>
      <h3>🏛️ <a href="https://formateur.sennedewever.be">Formateur</a></h3>
      <p><b>Welke regering is er mogelijk?</b> Kies partijen in de Kamer, het Vlaams, Waals of
      Brussels Parlement en zie meteen of je coalitie een meerderheid haalt, met de officiële
      uitslag van 9 juni 2024.</p>
      <p><a href="https://formateur.sennedewever.be">Open de app</a> ·
      <a href="https://github.com/SenneDW/Formateur">Broncode</a></p>
    </td>
    <td width="50%" valign="top">
      <a href="https://hypotheur.sennedewever.be"><img src="site/public/projecten/hypotheur/hero.svg" alt="Hypotheur" width="100%"></a>
      <h3>🏡 <a href="https://hypotheur.sennedewever.be">Hypotheur</a></h3>
      <p><b>Wat kan ik kopen?</b> Vul in wat je verdient en gespaard hebt, en zie hoeveel je
      eerste woning in België mag kosten, mét registratierechten, notariskosten en de rente
      van vandaag.</p>
      <p><a href="https://hypotheur.sennedewever.be">Open de app</a> ·
      <a href="https://github.com/SenneDW/Hypotheur">Broncode</a></p>
    </td>
  </tr>
</table>

## Wat elke app belooft ❤️

| | |
|---|---|
| 🆓 **Gratis en zonder account** | Geen login, geen e-mailadres, geen nieuwsbrief. |
| 🔒 **Je gegevens blijven bij jou** | Alles wordt in je browser berekend en bewaard. |
| 🔗 **Delen met één link** | Wat je instelt, zit in de link. Wie hem opent, ziet precies hetzelfde. |
| 📚 **Eerlijk over de bronnen** | Elk cijfer zegt waar het vandaan komt, en wat een schatting is. |
| 🎨 **Eén stijl, één thema** | Kies een kleur in de ene app en de andere gebruikt ze ook. |

---

<details>
<summary><b>Voor ontwikkelaars</b></summary>

### Hoe deze repo werkt

Dit is de **hub**. Elk project is een eigen repo en zit hier als git submodule in. Daarnaast
staan hier de regels die voor elk project gelden, de code die ze delen en de Lab-site.

```
Formateur/        submodule → github.com/SenneDW/Formateur
Hypotheur/        submodule → github.com/SenneDW/Hypotheur
site/             de Lab-site (Next.js) voor lab.sennedewever.be
docs/             afspraken voor alle projecten (in het Engels)
  rules/          product, design, copy en code: de regels voor elke repo
shared/           code die in elk project identiek moet zijn (theme-store.ts)
scripts/sync.ts   houdt alles gelijk (zie hieronder)
```

**Regels op één plek.** Elk project heeft een map `lab-docs/` die naar `docs/` hier wijst, en
een `CLAUDE.md` die de regels inlaadt. Pas je iets aan in `docs/rules/`, dan geldt het meteen
voor elke repo.

### Aan de slag

```powershell
git clone --recursive https://github.com/SenneDW/Lab.git
cd Lab
bun scripts/sync.ts
```

`sync.ts` maakt de `lab-docs/`-koppelingen in elk project, kopieert `shared/` naar elk project
en de screenshots naar de site. Met `--check` kijkt hij alleen na of alles gelijk loopt.

| Commando | Wat het doet |
|---|---|
| `bun scripts/sync.ts` | Koppelingen maken, gedeelde code en screenshots kopiëren |
| `bun scripts/sync.ts --check` | Nakijken of alles gelijk loopt |
| `cd site; bun dev` | De Lab-site op http://localhost:3002 |

### Documentatie

- [Regels voor alle projecten](docs/rules/README.md): product, design, copy, code
- [Afspraken](docs/conventions.md): stack, poorten, deployen en domeinen
- [Gedeeld thema](docs/theme.md): één kleurkeuze voor alle sites op sennedewever.be
- [Een nieuw project toevoegen](docs/new-project.md)

### Deployen

De Lab-site is het Vercel-project `lab` met Root Directory `site`. Een push naar `main` gaat
live op [lab.sennedewever.be](https://lab.sennedewever.be); `sennedewever.be` en
`www.sennedewever.be` sturen door naar daar (zie [`site/next.config.ts`](site/next.config.ts)).
De DNS staat bij Cloudflare.

</details>
