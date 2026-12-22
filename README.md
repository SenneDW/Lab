<p align="center">
  <img src="apps/site/public/hero.svg" alt="Lab: kleine webapps die één vraag goed beantwoorden. Formateur en Hypotheur." width="100%">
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

## Voor je vereniging

<table>
  <tr>
    <td valign="top">
      <a href="https://eetfestijn.app"><img src="apps/site/public/projecten/eetfestijn/hero.svg" alt="Eetfestijn" width="100%"></a>
      <h3>🍝 <a href="https://eetfestijn.app">Eetfestijn</a></h3>
      <p><b>Van tafel tot kassa.</b> Neem bestellingen op met je gsm, keuken en bar zien ze
      meteen, en de kassa rekent per tafel af. Voor de spaghetti-, mosselen- of
      stoofvleesavond van je vereniging. Een volwaardige app op een eigen adres, nog in opbouw.</p>
      <p><a href="https://eetfestijn.app">Open eetfestijn.app</a> · <a href="https://eetfestijn.app/demo">Probeer de demo</a></p>
    </td>
  </tr>
</table>

## Kleine webapps

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="https://formateur.sennedewever.be"><img src="apps/site/public/projecten/formateur/hero.svg" alt="Formateur" width="100%"></a>
      <h3>🏛️ <a href="https://formateur.sennedewever.be">Formateur</a></h3>
      <p><b>Welke regering is er mogelijk?</b> Kies partijen in de Kamer, het Vlaams, Waals of
      Brussels Parlement en zie meteen of je coalitie een meerderheid haalt, met de officiële
      uitslag van 9 juni 2024.</p>
      <p><a href="https://formateur.sennedewever.be">Open de app</a> ·
      <a href="apps/formateur">Broncode</a></p>
    </td>
    <td width="50%" valign="top">
      <a href="https://hypotheur.sennedewever.be"><img src="apps/site/public/projecten/hypotheur/hero.svg" alt="Hypotheur" width="100%"></a>
      <h3>🏡 <a href="https://hypotheur.sennedewever.be">Hypotheur</a></h3>
      <p><b>Wat kan ik kopen?</b> Vul in wat je verdient en gespaard hebt, en zie hoeveel je
      eerste woning in België mag kosten, mét registratierechten, notariskosten en de rente
      van vandaag.</p>
      <p><a href="https://hypotheur.sennedewever.be">Open de app</a> ·
      <a href="apps/hypotheur">Broncode</a></p>
    </td>
  </tr>
</table>

## En een spel

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="https://lutgarden.sennedewever.be"><img src="apps/site/public/projecten/lutgarden/hero.svg" alt="Lutgarden" width="100%"></a>
      <h3>🃏 <a href="https://lutgarden.sennedewever.be">Lutgarden</a></h3>
      <p><b>Kaarten tegen de oma's van het café.</b> Een kaartspel in 3D tegen Lut, Annie,
      Lilianne en Janine, elk op haar eigen niveau. Of speel samen aan één tafel, elk op je eigen
      toestel, met een code of een link.</p>
      <p><a href="https://lutgarden.sennedewever.be">Speel in je browser</a></p>
    </td>
    <td width="50%"></td>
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

Eetfestijn is de uitzondering: daar delen alle toestellen van je ploeg dezelfde bestellingen, dus
staat een event in een databank in de EU en log je als organisator in met Google. Je
vrijwilligers en je gasten hebben nog altijd geen account nodig.

---

<details>
<summary><b>Voor ontwikkelaars</b></summary>

### Hoe deze repo werkt

Alle projecten zitten in deze ene repo, als Bun-workspaces. Daarnaast staan hier de regels die
voor elk project gelden, de code die ze delen en de Lab-site.

```
apps/formateur/   Formateur (formateur.sennedewever.be)
apps/hypotheur/   Hypotheur (hypotheur.sennedewever.be)
apps/netto/       Netto (geparkeerd; Verloneur staat op de branch feat/verloneur)
apps/site/        de Lab-site voor lab.sennedewever.be (ook met Eetfestijn en Lutgarden, die in een eigen repo zitten)
packages/shared/  code die elke app gebruikt (@lab/shared: thema, Lab-link)
docs/             afspraken voor alle projecten (in het Engels)
  rules/          product, design, copy en code: de regels voor elke app
scripts/sync.ts   kopieert de screenshots van elke app naar de site
```

**Alles op één plek.** Gedeelde code is een gewoon pakket dat elke app importeert, en de regels in
`docs/rules/` gelden meteen voor elke app. Eén wijziging, één commit.

### Aan de slag

```powershell
git clone https://github.com/SenneDW/Lab.git
cd Lab
bun install
```

| Commando | Wat het doet |
|---|---|
| `bun run lint` / `typecheck` / `test` | Nakijken in elke app tegelijk |
| `cd apps/formateur; bun dev` | Eén app lokaal draaien (poorten: zie [afspraken](docs/conventions.md)) |
| `bun scripts/sync.ts` | Screenshots van de apps naar de site kopiëren (`--check` kijkt alleen na) |

### Documentatie

- [Regels voor alle projecten](docs/rules/README.md): product, design, copy, code
- [Afspraken](docs/conventions.md): stack, poorten, deployen en domeinen
- [Gedeeld thema](docs/theme.md): één kleurkeuze voor alle sites op sennedewever.be
- [Een nieuw project toevoegen](docs/new-project.md)

### Deployen

De Lab-site is het Vercel-project `lab` met Root Directory `apps/site`. Een push naar `main` gaat
live op [lab.sennedewever.be](https://lab.sennedewever.be); `sennedewever.be` en
`www.sennedewever.be` sturen door naar daar (zie [`apps/site/next.config.ts`](apps/site/next.config.ts)).
De DNS staat bij Cloudflare.

</details>
