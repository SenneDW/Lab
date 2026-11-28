# Formateur

Speel zelf formateur met de uitslag van de Belgische verkiezingen van 9 juni 2024.

Kies partijen en zie meteen of je coalitie een meerderheid haalt (de helft plus één) in:

| Parlement | Zetels | Meerderheid |
|---|---|---|
| Kamer van volksvertegenwoordigers | 150 | 76 |
| Vlaams Parlement | 124 | 63 |
| Waals Parlement | 75 | 38 |
| Brussels Hoofdstedelijk Parlement | 89 | 45, plus een meerderheid in elke taalgroep (37/72 en 9/17) |

- **Coalitiebouwer** (`/`): halfrond met alle zetels, de regering die er echt kwam (Arizona,
  Diependaele, Dolimont), vroegere coalities, alle kleinste meerderheden (met of zonder cordon
  sanitaire) en een deelbare link (`/#kamer=nva,mr,engages,vooruit,cdv`)
- **Kaart** (`/kaart`): grootste partij of aandeel van één partij per gemeente (581) of per
  kieskring, met zoeken op gemeente en de volledige uitslag bij elke gemeente
- **Lokaal** (`/lokaal`): burgemeester en bestuursmeerderheid in alle 565 gemeenten, met
  zetels en stemmen per lijst (Vlaanderen en Brussel), en waar elke partij mee bestuurt
- **Begrippen** (`/begrippen`): verkiezingswoorden in gewone taal, ook als uitleg bij de woorden
  met een stippellijn
- **Uitslag** (`/uitslag`): opkomst, stemmen en percentages per partij, stemmen tegenover
  zetels, en de zetels per kieskring
- Licht en donker thema, met kleurpaletten

## Ontwikkelen

```bash
bun install
bun dev        # http://localhost:3000
bun test       # vitest
bun run lint   # biome
```

Stack: Next.js 16, React 19, Tailwind CSS 4, shadcn/ui (Base UI), Biome, Vitest, Bun.

## Gegevens

| Bestand | Bron | Opnieuw maken |
|---|---|---|
| `src/lib/results/2024.json` | Officiële uitslag van FOD Binnenlandse Zaken ([api.electionresults.belgium.be](https://api.electionresults.belgium.be/swagger/index.html)) | `bun scripts/build-results.ts` |
| `src/lib/map/shapes.json` | Gemeentegrenzen 2019–2024 (Statbel, via [bmesuere/belgium-topojson](https://github.com/bmesuere/belgium-topojson), CC0) in `data/` | `bun scripts/build-map.ts` |
| `src/lib/local/2024.json` | Gemeenteraadsverkiezingen 13/10/2024: uitslagen van Vlaanderen Kiest, elections.brussels en elections2024.wallonie.be (SPW; certificaat verlopen, enkel voor die site niet gecontroleerd, uitslag wel nagerekend); burgemeesters en meerderheden uit Lokaal Mandatenbeheer (Vlaanderen), UVCW via ODWB (Wallonië, CC BY-NC 4.0) en Wikipedia (Brussel) | `bun scripts/build-local.ts` |
| `src/lib/map/shapes-2025.json` | De 565 gemeenten na de fusies van 1/1/2025, zelfde bron | `bun scripts/build-map.ts` |
| `src/lib/elections.ts` | Zetels, partijkleuren en bekende coalities voor de coalitiebouwer | met de hand |

De tests controleren dat de zetels in `elections.ts` exact overeenkomen met de officiële uitslag.
Opkomst bestaat officieel pas vanaf kantonniveau: per gemeente tonen we geldige en blanco/ongeldige
stemmen.
