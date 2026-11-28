# Formateur

Speel zelf formateur met de uitslag van de Belgische verkiezingen van 9 juni 2024.

Kies partijen en zie meteen of je coalitie een meerderheid haalt (de helft plus één) in:

| Parlement | Zetels | Meerderheid |
|---|---|---|
| Kamer van volksvertegenwoordigers | 150 | 76 |
| Vlaams Parlement | 124 | 63 |
| Waals Parlement | 75 | 38 |
| Brussels Hoofdstedelijk Parlement | 89 | 45, plus een meerderheid in elke taalgroep (37/72 en 9/17) |

- Halfrond met alle zetels, gekleurd per partij
- De regering die er echt kwam (Arizona, Diependaele, Dolimont) en vroegere coalities
- Alle kleinste meerderheden, met of zonder cordon sanitaire
- Deel je coalitie met een link (`/#kamer=nva,mr,engages,vooruit,cdv`)
- Licht en donker thema, met kleurpaletten

## Ontwikkelen

```bash
bun install
bun dev        # http://localhost:3000
bun test       # vitest
bun run lint   # biome
```

Stack: Next.js 16, React 19, Tailwind CSS 4, shadcn/ui (Base UI), Biome, Vitest, Bun.

De zetelverdeling staat in [`src/lib/elections.ts`](src/lib/elections.ts); de tests controleren
dat elke parlement (en elke Brusselse taalgroep) optelt tot het juiste aantal zetels.
