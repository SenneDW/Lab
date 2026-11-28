# Design

De apps zien eruit als familie: wie van Formateur naar Hypotheur gaat, herkent de stijl en houdt
zijn kleurkeuze.

## Kleur

- **Alle kleuren komen uit drie variabelen** in `globals.css`: `--h` (tint), `--s`
  (verzadiging) en `--ah` (contrasttint). Gebruik de tokens (`bg-primary`, `text-muted-foreground`,
  `bg-card`, `border`…), nooit een vaste hex- of Tailwind-kleur zoals `bg-emerald-600`.
  Uitzondering: data met een eigen betekenis (partijkleuren, grafiekreeksen), en dan in één
  bestand bij elkaar.
- **Het thema is gedeeld** via de cookie `sdw-theme` (zie [../thema.md](../thema.md)). Elke app
  heeft dezelfde thema-knop met dezelfde paletten, rechts in de navigatie.
- Standaardpalet: **smaragd**. Donkere modus via de klasse `dark` op `<html>`; elk scherm moet
  in licht én donker nagekeken zijn.
- Contrast minstens WCAG AA (4,5:1 voor tekst).

## Typografie

- **Geist** voor tekst, **Geist Mono** voor code; cijfers in tabellen en bedragen met
  `tabular-nums`.
- Koppen: `font-semibold tracking-tight`. Eén `h1` per pagina.
- Lange tekst: `text-pretty`, koppen `text-balance`, regels niet breder dan ±70 tekens
  (`max-w-2xl`).

## Layout

- Navigatie bovenaan: `border-b bg-card`, logo (`size-7`) met de naam links, links ernaast,
  thema-knop rechts. Op mobiel een menuknop.
- Inhoud in `mx-auto max-w-7xl px-4 sm:px-6`. Footer met `border-t bg-card`, bronnen erin.
- Mobile first: niets mag horizontaal scrollen op 375 px breed.

## Componenten

- **shadcn/ui (stijl base-nova) op Base UI**, iconen uit **lucide-react**. Eerst kijken of
  `components/ui/` het al heeft voor je iets nieuws bouwt.
- Kaarten: `rounded-xl`, `bg-card`, een rand of `ring-1 ring-foreground/10`, geen zware schaduw.
- Knoppen: één primaire actie per scherm (`bg-primary`), de rest `outline` of `ghost`.
- Logo: een eenvoudig symbool in een afgeronde tegel met `fill="var(--primary)"`, zodat het
  meekleurt met het thema.

## Beweging

- Klein en functioneel: inschuiven, opvullen, tellen. Hooguit ±0,7 s.
- Altijd uit bij `prefers-reduced-motion: reduce`.

## Toegankelijkheid

- Alles bedienbaar met het toetsenbord, zichtbare focus.
- Iconen zonder tekst krijgen een `aria-label`; decoratieve afbeeldingen `alt=""`.
- Interactieve doelen minstens 36 × 36 px op mobiel.
