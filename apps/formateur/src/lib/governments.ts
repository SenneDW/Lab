import type { ParliamentId, PartyId } from "./elections";
import type { GlossaryKey } from "./glossary";
import ministers from "./ministers.json";

/**
 * The governments in office now, with every member and their portfolios.
 * Source: nl.wikipedia.org (Regering-De Wever, -Diependaele, -Dolimont, -Dilliès),
 * checked in November 2026.
 */

export type Role =
  | "Eerste minister"
  | "Minister-president"
  | "Vice-eersteminister"
  | "Viceminister-president"
  | "Minister"
  | "Staatssecretaris";

export type Member = {
  name: string;
  party: PartyId;
  role: Role;
  portfolios: string[];
};

export type Government = {
  name: string;
  since: string;
  members: Member[];
};

/** Photo and bio from Dutch Wikipedia, built by scripts/build-ministers.ts. */
export type MinisterInfo = {
  /** Short description from Wikidata, e.g. "Belgisch politicus". */
  description?: string;
  /** First sentences of the article. */
  bio: string;
  /** Thumbnail on Wikimedia Commons. */
  photo?: string;
  /**
   * Zoom on the face for distant shots: x and y in percent of the image, zoom factor.
   * Used as both object-position and transform-origin, so the face stays in place.
   */
  focus?: { x: number; y: number; zoom: number };
  /** The Wikipedia article, also the attribution for bio and photo. */
  url: string;
};

export const ministerInfo = ministers as Record<string, MinisterInfo>;

/** Roles explained in the glossary. */
export const roleTerm: Partial<Record<Role, GlossaryKey>> = {
  "Eerste minister": "eersteMinister",
  "Vice-eersteminister": "viceEersteminister",
  "Minister-president": "ministerPresident",
  "Viceminister-president": "viceministerPresident",
  Staatssecretaris: "staatssecretaris",
};

/** Portfolios with a less obvious name, explained in the glossary. */
export const portfolioTerm: Record<string, GlossaryKey> = {
  Beliris: "beliris",
  "Regie der Gebouwen": "regieDerGebouwen",
  "Maatschappelijke Integratie": "maatschappelijkeIntegratie",
  Grootstedenbeleid: "grootstedenbeleid",
  "Onroerend Erfgoed": "onroerendErfgoed",
  "Facilitair Management": "facilitairManagement",
  "Justitie en Handhaving": "handhaving",
  Omgeving: "omgeving",
  Binnenland: "binnenland",
  "Integratie en Inburgering": "inburgering",
  "Sociale Economie": "socialeEconomie",
  "Lokale Besturen": "lokaleBesturen",
  Overheidsbedrijven: "overheidsbedrijven",
  "Vlaamse Rand": "vlaamseRand",
};

export const governments: Partial<Record<ParliamentId, Government>> = {
  kamer: {
    name: "Regering-De Wever",
    since: "3 februari 2025",
    members: [
      {
        name: "Bart De Wever",
        party: "nva",
        role: "Eerste minister",
        portfolios: [],
      },
      {
        name: "Jan Jambon",
        party: "nva",
        role: "Vice-eersteminister",
        portfolios: [
          "Financiën",
          "Pensioenen",
          "Nationale Loterij",
          "Federale Culturele Instellingen",
        ],
      },
      {
        name: "David Clarinval",
        party: "mr",
        role: "Vice-eersteminister",
        portfolios: ["Werk", "Economie", "Landbouw"],
      },
      {
        name: "Maxime Prévot",
        party: "engages",
        role: "Vice-eersteminister",
        portfolios: [
          "Buitenlandse Zaken",
          "Europese Zaken",
          "Ontwikkelingssamenwerking",
        ],
      },
      {
        name: "Frank Vandenbroucke",
        party: "vooruit",
        role: "Vice-eersteminister",
        portfolios: ["Sociale Zaken", "Volksgezondheid", "Armoedebestrijding"],
      },
      {
        name: "Vincent Van Peteghem",
        party: "cdv",
        role: "Vice-eersteminister",
        portfolios: ["Begroting", "Administratieve Vereenvoudiging"],
      },
      {
        name: "Theo Francken",
        party: "nva",
        role: "Minister",
        portfolios: ["Defensie", "Buitenlandse Handel"],
      },
      {
        name: "Anneleen Van Bossuyt",
        party: "nva",
        role: "Minister",
        portfolios: [
          "Asiel en Migratie",
          "Maatschappelijke Integratie",
          "Grootstedenbeleid",
        ],
      },
      {
        name: "Bernard Quintin",
        party: "mr",
        role: "Minister",
        portfolios: ["Binnenlandse Zaken", "Veiligheid", "Beliris"],
      },
      {
        name: "Mathieu Bihet",
        party: "mr",
        role: "Minister",
        portfolios: ["Energie"],
      },
      {
        name: "Eléonore Simonet",
        party: "mr",
        role: "Minister",
        portfolios: ["Middenstand", "Zelfstandigen", "Kmo's"],
      },
      {
        name: "Jean-Luc Crucke",
        party: "engages",
        role: "Minister",
        portfolios: [
          "Mobiliteit",
          "Klimaat",
          "Ecologische Transitie",
          "Duurzame Ontwikkeling",
        ],
      },
      {
        name: "Vanessa Matz",
        party: "engages",
        role: "Minister",
        portfolios: [
          "Modernisering van de Overheid",
          "Overheidsbedrijven",
          "Ambtenarenzaken",
          "Regie der Gebouwen",
          "Digitalisering",
          "Wetenschapsbeleid",
        ],
      },
      {
        name: "Rob Beenders",
        party: "vooruit",
        role: "Minister",
        portfolios: [
          "Consumentenbescherming",
          "Sociale Fraudebestrijding",
          "Personen met een handicap",
          "Gelijke Kansen",
        ],
      },
      {
        name: "Annelies Verlinden",
        party: "cdv",
        role: "Minister",
        portfolios: ["Justitie", "Noordzee"],
      },
    ],
  },
  vlaams: {
    name: "Vlaamse regering-Diependaele",
    since: "30 september 2024",
    members: [
      {
        name: "Matthias Diependaele",
        party: "nva",
        role: "Minister-president",
        portfolios: [
          "Economie",
          "Innovatie",
          "Industrie",
          "Buitenlandse Zaken",
          "Digitalisering",
          "Facilitair Management",
        ],
      },
      {
        name: "Ben Weyts",
        party: "nva",
        role: "Viceminister-president",
        portfolios: [
          "Begroting en Financiën",
          "Vlaamse Rand",
          "Onroerend Erfgoed",
          "Dierenwelzijn",
        ],
      },
      {
        name: "Melissa Depraetere",
        party: "vooruit",
        role: "Viceminister-president",
        portfolios: ["Wonen", "Energie", "Klimaat", "Toerisme", "Jeugd"],
      },
      {
        name: "Hilde Crevits",
        party: "cdv",
        role: "Viceminister-president",
        portfolios: [
          "Binnenland",
          "Steden- en Plattelandsbeleid",
          "Samenleven",
          "Integratie en Inburgering",
          "Bestuurszaken",
          "Sociale Economie",
          "Zeevisserij",
        ],
      },
      {
        name: "Zuhal Demir",
        party: "nva",
        role: "Minister",
        portfolios: ["Onderwijs", "Werk", "Justitie en Handhaving"],
      },
      {
        name: "Annick De Ridder",
        party: "nva",
        role: "Minister",
        portfolios: ["Mobiliteit", "Openbare Werken", "Havens", "Sport"],
      },
      {
        name: "Cieltje Van Achter",
        party: "nva",
        role: "Minister",
        portfolios: ["Brussel", "Media"],
      },
      {
        name: "Caroline Gennez",
        party: "vooruit",
        role: "Minister",
        portfolios: [
          "Welzijn",
          "Armoedebestrijding",
          "Cultuur",
          "Gelijke Kansen",
        ],
      },
      {
        name: "Jo Brouns",
        party: "cdv",
        role: "Minister",
        portfolios: ["Omgeving", "Landbouw"],
      },
    ],
  },
  waals: {
    name: "Waalse regering-Dolimont",
    since: "15 juli 2024",
    members: [
      {
        name: "Adrien Dolimont",
        party: "mr",
        role: "Minister-president",
        portfolios: [
          "Begroting",
          "Financiën",
          "Dierenwelzijn",
          "Internationale Betrekkingen",
        ],
      },
      {
        name: "Pierre-Yves Jeholet",
        party: "mr",
        role: "Viceminister-president",
        portfolios: [
          "Economie",
          "Industrie",
          "Werk",
          "Vorming",
          "Digitale Technologieën",
          "Onderzoek",
        ],
      },
      {
        name: "François Desquesnes",
        party: "engages",
        role: "Viceminister-president",
        portfolios: [
          "Ruimtelijke Ordening",
          "Infrastructuur",
          "Mobiliteit",
          "Lokale Besturen",
        ],
      },
      {
        name: "Cécile Neven",
        party: "mr",
        role: "Minister",
        portfolios: [
          "Energie",
          "Lucht-Klimaatplan",
          "Huisvesting",
          "Luchthavens",
        ],
      },
      {
        name: "Jacqueline Galant",
        party: "mr",
        role: "Minister",
        portfolios: [
          "Ambtenarenzaken",
          "Administratieve Vereenvoudiging",
          "Sportinfrastructuur",
        ],
      },
      {
        name: "Anne-Catherine Dalcq",
        party: "mr",
        role: "Minister",
        portfolios: ["Landbouw", "Landelijke Aangelegenheden"],
      },
      {
        name: "Yves Coppieters",
        party: "engages",
        role: "Minister",
        portfolios: [
          "Gezondheid",
          "Leefmilieu",
          "Solidariteit",
          "Sociale Economie",
        ],
      },
      {
        name: "Valérie Lescrenier",
        party: "engages",
        role: "Minister",
        portfolios: ["Toerisme", "Erfgoed", "Kinderopvang"],
      },
    ],
  },
  brussels: {
    name: "Brusselse regering-Dilliès",
    since: "2026",
    members: [
      {
        name: "Boris Dilliès",
        party: "mr",
        role: "Minister-president",
        portfolios: [
          "Wetenschappelijk Onderzoek",
          "Toerisme",
          "Buitenlandse Betrekkingen en Handel",
          "Veiligheid en Preventie",
          "Brandweer en Dringende Medische Hulp",
        ],
      },
      {
        name: "Ahmed Laaouej",
        party: "ps",
        role: "Minister",
        portfolios: [
          "Sociale Actie en Solidariteit",
          "Lokale Besturen",
          "Gelijke Kansen",
          "Schoolondersteuning",
        ],
      },
      {
        name: "Laurent Hublet",
        party: "engages",
        role: "Minister",
        portfolios: [
          "Economie",
          "Werk",
          "Digitale Economie",
          "Haven van Brussel",
        ],
      },
      {
        name: "Elke Van den Brandt",
        party: "groen",
        role: "Minister",
        portfolios: [
          "Mobiliteit",
          "Openbare Werken",
          "Verkeersveiligheid",
          "Dierenwelzijn",
        ],
      },
      {
        name: "Dirk De Smedt",
        party: "openvld",
        role: "Minister",
        portfolios: [
          "Financiën",
          "Begroting",
          "Openbaar Ambt",
          "Digitale Transitie",
        ],
      },
      {
        name: "Audrey Henry",
        party: "mr",
        role: "Staatssecretaris",
        portfolios: [
          "Stedenbouw",
          "Ruimtelijke Ordening",
          "Openbare Netheid",
          "Energie",
          "Afvalbeheer",
        ],
      },
      {
        name: "Karine Lalieux",
        party: "ps",
        role: "Staatssecretaris",
        portfolios: [
          "Huisvesting",
          "Taxivervoer",
          "Gemeentelijke Sportinfrastructuur",
        ],
      },
      {
        name: "Ans Persoons",
        party: "vooruit",
        role: "Staatssecretaris",
        portfolios: [
          "Leefmilieu",
          "Klimaat",
          "Stadsvernieuwing",
          "Erfgoed",
          "Landbouw",
        ],
      },
    ],
  },
};
