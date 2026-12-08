import { labUrl } from "@lab/shared/lab-urls";

/**
 * Every project in the Lab. This list is the single source of truth:
 * the site renders it, and `bun scripts/sync.ts` (in the repo root) uses `folder` and
 * `screenshots` to copy each project's images into public/projecten/<slug>/.
 *
 * New project? See docs/new-project.md.
 */
export type Screenshot = { file: string; caption: string };

export type Project = {
  slug: string;
  name: string;
  /**
   * An app answers one question and follows every rule in docs/rules; a game is for playing
   * and has its own style; "other" is work outside the Lab, such as a website made for an
   * event. The home page shows each kind in its own section.
   */
  kind: "app" | "game" | "other";
  /**
   * Folder of the app, relative to the repo root (e.g. "apps/formateur"). Leave it out for a
   * project in its own repo: `bun scripts/sync.ts` skips it, and its images go straight into
   * apps/site/public/projecten/<slug>/.
   */
  folder?: string;
  tagline: string;
  description: string;
  url: string;
  /** Public source code. Leave it out for a private repo: then there is no "Broncode" link. */
  repo?: string;
  /** Brand hue (oklch), used for the card accent. */
  hue: number;
  tags: string[];
  status: "live" | "in opbouw";
  /** Year and month of the first commit, e.g. "2026-11". */
  started: string;
  /** Files in <folder>/docs/screenshots (or in public/projecten/<slug>/ without a folder). */
  screenshots: Screenshot[];
  /** Optional: a few short blocks on the project page, under the intro, for more than the description says. */
  highlights?: Highlight[];
};

export type Highlight = { title: string; text: string };

export const projects: Project[] = [
  {
    slug: "formateur",
    name: "Formateur",
    kind: "app",
    folder: "apps/formateur",
    tagline: "Bouw je eigen meerderheid",
    description:
      "Word zelf formateur met de Belgische verkiezingsuitslag van 9 juni 2024. Kies partijen in de Kamer, het Vlaams, Waals of Brussels Parlement en zie meteen of je coalitie een meerderheid haalt.",
    url: labUrl("formateur"),
    repo: "https://github.com/SenneDW/Lab/tree/main/apps/formateur",
    hue: 166,
    tags: ["Politiek", "Verkiezingen 2024", "Kaarten"],
    status: "live",
    started: "2026-11",
    screenshots: [
      {
        file: "01-coalitiebouwer.jpg",
        caption: "De coalitiebouwer met Arizona: 82 van de 150 zetels",
      },
      {
        file: "02-coalities.jpg",
        caption: "Bekende coalities en alle kleinste meerderheden",
      },
      {
        file: "03-kaart.jpg",
        caption: "De grootste partij per gemeente voor de Kamer",
      },
      {
        file: "04-lokaal.jpg",
        caption: "De partij van de burgemeester in alle 565 gemeenten",
      },
      { file: "05-uitslag.jpg", caption: "Opkomst, stemmen en zetels" },
      {
        file: "06-begrippen.jpg",
        caption: "Verkiezingswoorden in gewone taal",
      },
      { file: "07-donker.jpg", caption: "Donkere modus" },
      { file: "08-mobiel.jpg", caption: "Op mobiel" },
    ],
  },
  {
    slug: "hypotheur",
    name: "Hypotheur",
    kind: "app",
    folder: "apps/hypotheur",
    tagline: "Weet wat je kan kopen",
    description:
      "Ontdek hoeveel je eerste woning in België mag kosten. Vul je inkomen en spaargeld in en Hypotheur berekent je maximale aankoopprijs, maandlast en totale kostprijs, mét registratierechten, notariskosten en de actuele rente.",
    url: labUrl("hypotheur"),
    repo: "https://github.com/SenneDW/Lab/tree/main/apps/hypotheur",
    hue: 245,
    tags: ["Wonen", "Lenen", "Rekenhulp"],
    status: "live",
    started: "2026-11",
    screenshots: [
      {
        file: "01-situatie.jpg",
        caption: "Jouw situatie, met een comfortabel en een maximaal budget",
      },
      { file: "02-budget.jpg", caption: "Je maximale aankoopprijs, live" },
      { file: "03-klaar.jpg", caption: "Checklist: ben je er klaar voor?" },
      { file: "04-kostprijs.jpg", caption: "Wat het je uiteindelijk kost" },
      { file: "05-kopen-huren.jpg", caption: "Kopen of huren" },
      {
        file: "06-financieel-plan.jpg",
        caption: "Financieel plan met alle kosten",
      },
      { file: "07-banken.jpg", caption: "Bankvergelijking" },
      { file: "08-rentegrafiek.jpg", caption: "Hypotheekrente over 20 jaar" },
      { file: "09-aflossing.jpg", caption: "Aflossingstabel" },
      { file: "10-donker-oceaan.jpg", caption: "Donkere modus" },
      { file: "11-mobiel.jpg", caption: "Op mobiel" },
    ],
  },
  {
    // In its own, private repo: no folder here and no source link.
    slug: "lutgarden",
    name: "Lutgarden",
    kind: "game",
    tagline: "Kaarten tegen de oma's van het café",
    description:
      "Een kaartspel in 3D tegen Lut, Annie, Lilianne en Janine, de oma's van het bruin café. Leg dubbels en straten, spring als er niets past en raak als eerste je kaarten kwijt. Elke oma speelt op haar eigen niveau, van Janine tot Lut, de grootmeester. Of speel samen aan één tafel, elk op je eigen toestel, met een code of een link. Met stille jazz op de achtergrond.",
    url: labUrl("lutgarden"),
    hue: 350,
    tags: ["Kaartspel", "3D", "Tegen de computer", "Samen spelen"],
    status: "live",
    started: "2026-12",
    screenshots: [
      {
        file: "01-menu.jpg",
        caption: "Het menu, met de oma's die je al versloeg",
      },
      {
        file: "02-tegenstanders.jpg",
        caption: "Kies één oma, of speel tegen twee of drie tegelijk",
      },
      {
        file: "03-tafel.jpg",
        caption: "Aan tafel met Annie, Lilianne en Lut",
      },
      {
        file: "04-ronde.jpg",
        caption: "Als eerste je kaarten kwijt: de anderen tellen strafpunten",
      },
      {
        file: "05-spelregels.jpg",
        caption: "De spelregels, met voorbeelden",
      },
      {
        file: "06-samen.jpg",
        caption: "Samen spelen: Mila schuift aan met de code",
      },
      { file: "07-mobiel-menu.jpg", caption: "Het menu op je gsm" },
      { file: "08-mobiel-tafel.jpg", caption: "Aan tafel op je gsm" },
    ],
    highlights: [
      {
        title: "Vier oma's, vier niveaus",
        text: "Janine speelt makkelijk, Lilianne gemiddeld, Annie moeilijk en Lut is de grootmeester. Versla ze alle vier. Geen enkele oma speelt vals: ze ziet alleen haar eigen kaarten.",
      },
      {
        title: "Samen aan één tafel",
        text: "Open een tafel en stuur de code of de link. Tot vier mensen spelen mee, elk op hun eigen toestel, en de lege stoelen vul je met oma's.",
      },
      {
        title: "Zoals aan een echte tafel",
        text: "Op Standaard krijg je geen hulp en kost een fout je punten. Op Makkelijk komen de kaarten die passen omhoog en zie je wanneer je moet springen.",
      },
      {
        title: "Het bruin café",
        text: "Oude kaarten op een groene mat, een bierviltje voor de strafpunten en stille jazz van een pianotrio. Gratis in je browser, zonder account.",
      },
    ],
  },
  {
    // A website outside the Lab, in its own private repo: no folder and no source link.
    slug: "strafwerk",
    name: "Strafwerk",
    kind: "other",
    tagline: "De website van Strafwerk Affligem",
    description:
      "Een afterwork op vrijdag en een muziekfestival op zaterdag aan Jeugdhuis Avilo. Met de line-up, de praktische vragen, de partners en een archief van de vorige edities, elk jaar in een nieuwe stijl.",
    url: "https://www.strafwerk-affligem.be",
    hue: 290,
    tags: ["Festival", "Website", "Affligem"],
    status: "live",
    started: "2025-02",
    screenshots: [],
  },
];

/** The apps, in the main section of the home page. */
export const apps = projects.filter((project) => project.kind === "app");
/** The games, in their own section below the apps ("Om te spelen"). */
export const games = projects.filter((project) => project.kind === "game");
/** Work outside the Lab, in the last section of the home page ("Ander werk"). */
export const others = projects.filter((project) => project.kind === "other");

export const getProject = (slug: string) =>
  projects.find((project) => project.slug === slug);

/** The verb on a project's main button: you open an app, play a game and visit a website. */
export const actionLabel = (project: Project) =>
  ({ app: "Open", game: "Speel", other: "Bekijk" })[project.kind];

/** Public paths of a project's images, after `bun run sync`. */
export const heroSrc = (project: Project) =>
  `/projecten/${project.slug}/hero.svg`;
export const screenshotSrc = (project: Project, shot: Screenshot) =>
  `/projecten/${project.slug}/${shot.file}`;
