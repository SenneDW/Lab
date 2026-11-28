import type { PartyId } from "./elections";

/** Where a party sits, in plain words. The exact place on the axis is `Party.spectrum`. */
export type Position =
  | "Radicaal links"
  | "Links"
  | "Centrumlinks"
  | "Centrum"
  | "Centrumrechts"
  | "Rechts"
  | "Extreemrechts";

/** Economic position in plain words, derived from `PartyProfile.economic`. */
export type EconomicPosition =
  | "Sterk links"
  | "Links"
  | "Centrumlinks"
  | "Centrum"
  | "Centrumrechts"
  | "Rechts"
  | "Sterk rechts";

export function economicLabel(score: number): EconomicPosition {
  if (score < 12) return "Sterk links";
  if (score < 30) return "Links";
  if (score < 43) return "Centrumlinks";
  if (score < 57) return "Centrum";
  if (score < 70) return "Centrumrechts";
  if (score < 88) return "Rechts";
  return "Sterk rechts";
}

/** Progressive–conservative position in plain words, derived from `PartyProfile.social`. */
export type SocialPosition =
  | "Zeer progressief"
  | "Progressief"
  | "Eerder progressief"
  | "Gematigd"
  | "Eerder conservatief"
  | "Conservatief"
  | "Zeer conservatief";

export function socialLabel(score: number): SocialPosition {
  if (score < 12) return "Zeer progressief";
  if (score < 30) return "Progressief";
  if (score < 43) return "Eerder progressief";
  if (score < 57) return "Gematigd";
  if (score < 70) return "Eerder conservatief";
  if (score < 88) return "Conservatief";
  return "Zeer conservatief";
}

export type PartyProfile = {
  /** Overall place on the left–right axis, in words. */
  position: Position;
  /**
   * Economic left (0: more government, taxes and redistribution) to right (100: free
   * market, lower taxes). A rough estimate that can differ from the overall position:
   * Vlaams Belang is far right overall but closer to the center economically.
   */
  economic: number;
  /**
   * Progressive (0: individual freedom, diversity, ethical issues such as euthanasia and
   * same-sex marriage) to conservative (100: tradition, national identity, law and
   * order). A rough estimate, like `economic`.
   */
  social: number;
  /** Current party chair(s). */
  chair: string;
  /** Political family / ideology. */
  family: string;
  /** Where the party runs candidates. */
  region: string;
  founded: string;
  /** Group in the European Parliament. */
  euGroup: string;
  /** The party's own website. */
  website: string;
  /** What the party is and stands for, in two short sentences. */
  about: string;
  /** Three themes the party is known for. Keep each short: they render as pills. */
  themes: [string, string, string];
  /** One sentence of context, about 100 characters. */
  blurb: string;
};

const pvdaPtb: PartyProfile = {
  position: "Radicaal links",
  economic: 5,
  social: 22,
  chair: "Raoul Hedebouw",
  family: "Marxisme, socialisme",
  region: "Heel België",
  founded: "1979",
  euGroup: "The Left",
  website: "https://www.pvda.be",
  about:
    "Marxistische partij die opkomt voor arbeiders en mensen met een laag inkomen. Wil de grootste vermogens zwaarder belasten en de openbare diensten uitbreiden.",
  themes: ["Koopkracht", "Miljonairstaks", "Pensioen op 65"],
  blurb:
    "Een van de laatste nationale partijen: dezelfde partij aan beide kanten van de taalgrens.",
};

export const profiles: Record<PartyId, PartyProfile> = {
  "pvda-ptb": pvdaPtb,
  pvda: pvdaPtb,
  ptb: { ...pvdaPtb, website: "https://www.ptb.be" },
  ecolo: {
    position: "Links",
    economic: 25,
    social: 8,
    chair: "Marie-Colline Leroy en Gilles Vanden Burre",
    family: "Groene politiek",
    region: "Wallonië en Brussel",
    founded: "1980",
    euGroup: "Groenen/EVA",
    website: "https://ecolo.be",
    about:
      "Franstalige groene partij. Wil de klimaatopwarming afremmen met meer openbaar vervoer en hernieuwbare energie, en zet in op gezondheid en een gezonde leefomgeving.",
    themes: ["Klimaat", "Openbaar vervoer", "Gezondheid"],
    blurb:
      "Franstalige zusterpartij van Groen. Verloor zwaar in 2024 en ging overal in de oppositie.",
  },
  groen: {
    position: "Links",
    economic: 27,
    social: 6,
    chair: "Aimen Horch",
    family: "Groene politiek",
    region: "Vlaanderen en Brussel",
    founded: "1979 (als Agalev)",
    euGroup: "Groenen/EVA",
    website: "https://www.groen.be",
    about:
      "Vlaamse groene partij. Wil meer natuur en minder uitstoot, en vraagt aandacht voor gelijke kansen, armoedebestrijding en de zorg.",
    themes: ["Klimaat en natuur", "Gelijke kansen", "Zorg"],
    blurb:
      "Vlaamse groenen. Vormt in de Kamer één fractie met Ecolo, de Franstalige zusterpartij.",
  },
  ps: {
    position: "Centrumlinks",
    economic: 18,
    social: 25,
    chair: "Paul Magnette",
    family: "Sociaaldemocratie",
    region: "Wallonië en Brussel",
    founded: "1978",
    euGroup: "S&D",
    website: "https://www.ps.be",
    about:
      "Franstalige socialistische partij. Verdedigt de sociale zekerheid, de pensioenen en sterke openbare diensten, met een grote achterban bij vakbonden en ziekenfondsen.",
    themes: ["Pensioenen", "Sociale zekerheid", "Openbare diensten"],
    blurb:
      "Decennialang de grootste partij van Wallonië, in 2024 voorbijgestoken door de MR.",
  },
  vooruit: {
    position: "Centrumlinks",
    economic: 33,
    social: 30,
    chair: "Conner Rousseau",
    family: "Sociaaldemocratie",
    region: "Vlaanderen en Brussel",
    founded: "1978 (als SP)",
    euGroup: "S&D",
    website: "https://www.vooruit.org",
    about:
      "Vlaamse sociaaldemocraten. Willen dat werken loont, investeren in gezondheidszorg en koopkracht, en zoeken een middenweg tussen links en het centrum.",
    themes: ["Werk", "Gezondheidszorg", "Koopkracht"],
    blurb:
      "Vlaamse socialisten, tot 2021 sp.a. Zit in de federale en in de Vlaamse regering.",
  },
  tfa: {
    position: "Centrumlinks",
    economic: 35,
    social: 65,
    chair: "Fouad Ahidar",
    family: "Gemeenschapspartij",
    region: "Brussel",
    founded: "2024",
    euGroup: "Geen",
    website: "https://fouadahidar.com",
    about:
      "Lijst rond de Brusselse politicus Fouad Ahidar. Richt zich vooral op Brusselaars met een migratieachtergrond en strijdt tegen discriminatie en racisme.",
    themes: ["Antidiscriminatie", "Palestina", "Brusselse wijken"],
    blurb:
      "Nieuwe lijst van Fouad Ahidar, ex-parlementslid van Vooruit. Haalde in 2024 meteen zetels.",
  },
  defi: {
    position: "Centrum",
    economic: 52,
    social: 20,
    chair: "Sophie Rohonyi",
    family: "Sociaal-liberalisme, francofonie",
    region: "Brussel en Wallonië",
    founded: "1964 (als FDF)",
    euGroup: "Geen",
    website: "https://www.defi.be",
    about:
      "Franstalige partij die opkomt voor Brussel en voor de Franstaligen in de Vlaamse Rand. Sociaal-liberaal en sterk voor de scheiding van kerk en staat.",
    themes: ["Franstaligen in de Rand", "Laïciteit", "Brussel"],
    blurb:
      "Komt op voor de Franstaligen in en rond Brussel. Hield in 2024 één Kamerzetel over.",
  },
  engages: {
    position: "Centrum",
    economic: 46,
    social: 50,
    chair: "Yvan Verougstraete",
    family: "Centrisme, christendemocratie",
    region: "Wallonië en Brussel",
    founded: "1945 (als PSC)",
    euGroup: "EVP",
    website: "https://www.lesengages.be",
    about:
      "Centrumpartij die het christendemocratische cdH opvolgde. Wil de politiek vernieuwen en zet in op gezondheidszorg, onderwijs en klimaat.",
    themes: ["Gezondheidszorg", "Onderwijs", "Nieuwe politiek"],
    blurb:
      "Het vroegere cdH, sinds 2022 met een nieuwe naam. Grote winnaar van de verkiezingen van 2024.",
  },
  cdv: {
    position: "Centrum",
    economic: 52,
    social: 58,
    chair: "Sammy Mahdi",
    family: "Christendemocratie",
    region: "Vlaanderen en Brussel",
    founded: "1945 (als CVP)",
    euGroup: "EVP",
    website: "https://www.cdenv.be",
    about:
      "Vlaamse christendemocraten, lang de grootste partij van Vlaanderen. Willen een sterk middenveld en zetten in op gezinnen, zorg en landbouw.",
    themes: ["Gezin", "Zorg", "Landbouw"],
    blurb:
      "Leverde decennialang de premier. Zit in de federale en in de Vlaamse regering.",
  },
  openvld: {
    position: "Centrumrechts",
    economic: 78,
    social: 15,
    chair: "Frédéric De Gucht",
    family: "Liberalisme",
    region: "Vlaanderen en Brussel",
    founded: "1961 (als PVV)",
    euGroup: "Renew Europe",
    website: "https://www.anders.be",
    about:
      "Vlaamse liberalen. Willen minder belastingen en regels, meer ruimte voor ondernemers en veel persoonlijke vrijheid. Heetten tot januari 2026 Open VLD.",
    themes: ["Lagere belastingen", "Ondernemen", "Vrijheid"],
    blurb:
      "Partij van ex-premier Alexander De Croo. Verloor zwaar in 2024 en ging in de oppositie.",
  },
  mr: {
    position: "Centrumrechts",
    economic: 82,
    social: 52,
    chair: "Georges-Louis Bouchez",
    family: "Liberalisme",
    region: "Wallonië en Brussel",
    founded: "2002",
    euGroup: "Renew Europe",
    website: "https://www.mr.be",
    about:
      "Franstalige liberalen. Willen dat werken meer opbrengt dan een uitkering, minder lasten op arbeid, meer veiligheid en het behoud van kernenergie.",
    themes: ["Lasten op werk omlaag", "Veiligheid", "Kernenergie"],
    blurb:
      "Grootste Franstalige partij sinds 2024. Zit in de federale en in de Waalse regering.",
  },
  nva: {
    position: "Rechts",
    economic: 75,
    social: 72,
    chair: "Valerie Van Peel",
    family: "Vlaams-nationalisme, conservatisme",
    region: "Vlaanderen en Brussel",
    founded: "2001",
    euGroup: "ECR",
    website: "https://www.n-va.be",
    about:
      "Vlaams-nationalistische partij die meer zelfbestuur voor Vlaanderen wil, via confederalisme. Economisch rechts en strenger op migratie.",
    themes: ["Confederalisme", "Begroting", "Migratie"],
    blurb:
      "Grootste partij van het land. Partijleider Bart De Wever werd in 2025 premier.",
  },
  vb: {
    position: "Extreemrechts",
    economic: 58,
    social: 92,
    chair: "Tom Van Grieken",
    family: "Vlaams-nationalisme, rechts-populisme",
    region: "Vlaanderen en Brussel",
    founded: "1978 (als Vlaams Blok)",
    euGroup: "Patriotten voor Europa",
    website: "https://www.vlaamsbelang.org",
    about:
      "Vlaams-nationalistische partij die een onafhankelijk Vlaanderen wil. Wil de migratie stoppen en harder optreden tegen criminaliteit.",
    themes: ["Vlaamse onafhankelijkheid", "Migratiestop", "Veiligheid"],
    blurb:
      "Tweede partij van Vlaanderen. De andere partijen sluiten samenwerken uit: het cordon sanitaire.",
  },
};
