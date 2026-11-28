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

export type PartyProfile = {
  position: Position;
  /** Political family / ideology. */
  family: string;
  /** Where the party runs candidates. */
  region: string;
  founded: string;
  /** Group in the European Parliament. */
  euGroup: string;
  /** Three themes the party is known for. Keep each short: they render as pills. */
  themes: [string, string, string];
  /** One sentence of context, about 100 characters. */
  blurb: string;
};

const pvdaPtb: PartyProfile = {
  position: "Radicaal links",
  family: "Marxisme, socialisme",
  region: "Heel België",
  founded: "1979",
  euGroup: "The Left",
  themes: ["Koopkracht", "Miljonairstaks", "Pensioen op 65"],
  blurb:
    "Een van de laatste nationale partijen: dezelfde partij aan beide kanten van de taalgrens.",
};

export const profiles: Record<PartyId, PartyProfile> = {
  "pvda-ptb": pvdaPtb,
  pvda: pvdaPtb,
  ptb: pvdaPtb,
  ecolo: {
    position: "Links",
    family: "Groene politiek",
    region: "Wallonië en Brussel",
    founded: "1980",
    euGroup: "Groenen/EVA",
    themes: ["Klimaat", "Openbaar vervoer", "Gezondheid"],
    blurb:
      "Franstalige zusterpartij van Groen. Verloor zwaar in 2024 en ging overal in de oppositie.",
  },
  groen: {
    position: "Links",
    family: "Groene politiek",
    region: "Vlaanderen en Brussel",
    founded: "1979 (als Agalev)",
    euGroup: "Groenen/EVA",
    themes: ["Klimaat en natuur", "Gelijke kansen", "Zorg"],
    blurb:
      "Vlaamse groenen. Vormt in de Kamer één fractie met Ecolo, de Franstalige zusterpartij.",
  },
  ps: {
    position: "Centrumlinks",
    family: "Sociaaldemocratie",
    region: "Wallonië en Brussel",
    founded: "1978",
    euGroup: "S&D",
    themes: ["Pensioenen", "Sociale zekerheid", "Openbare diensten"],
    blurb:
      "Decennialang de grootste partij van Wallonië, in 2024 voorbijgestoken door de MR.",
  },
  vooruit: {
    position: "Centrumlinks",
    family: "Sociaaldemocratie",
    region: "Vlaanderen en Brussel",
    founded: "1978 (als SP)",
    euGroup: "S&D",
    themes: ["Werk", "Gezondheidszorg", "Koopkracht"],
    blurb:
      "Vlaamse socialisten, tot 2021 sp.a. Zit in de federale en in de Vlaamse regering.",
  },
  tfa: {
    position: "Centrumlinks",
    family: "Gemeenschapspartij",
    region: "Brussel",
    founded: "2024",
    euGroup: "Geen",
    themes: ["Antidiscriminatie", "Palestina", "Brusselse wijken"],
    blurb:
      "Nieuwe lijst van Fouad Ahidar, ex-parlementslid van Vooruit. Haalde in 2024 meteen zetels.",
  },
  defi: {
    position: "Centrum",
    family: "Sociaal-liberalisme, francofonie",
    region: "Brussel en Wallonië",
    founded: "1964 (als FDF)",
    euGroup: "Geen",
    themes: ["Franstaligen in de Rand", "Laïciteit", "Brussel"],
    blurb:
      "Komt op voor de Franstaligen in en rond Brussel. Hield in 2024 één Kamerzetel over.",
  },
  engages: {
    position: "Centrum",
    family: "Centrisme, christendemocratie",
    region: "Wallonië en Brussel",
    founded: "1945 (als PSC)",
    euGroup: "EVP",
    themes: ["Gezondheidszorg", "Onderwijs", "Nieuwe politiek"],
    blurb:
      "Het vroegere cdH, sinds 2022 met een nieuwe naam. Grote winnaar van de verkiezingen van 2024.",
  },
  cdv: {
    position: "Centrum",
    family: "Christendemocratie",
    region: "Vlaanderen en Brussel",
    founded: "1945 (als CVP)",
    euGroup: "EVP",
    themes: ["Gezin", "Zorg", "Landbouw"],
    blurb:
      "Leverde decennialang de premier. Zit in de federale en in de Vlaamse regering.",
  },
  openvld: {
    position: "Centrumrechts",
    family: "Liberalisme",
    region: "Vlaanderen en Brussel",
    founded: "1961 (als PVV)",
    euGroup: "Renew Europe",
    themes: ["Lagere belastingen", "Ondernemen", "Vrijheid"],
    blurb:
      "Partij van ex-premier Alexander De Croo. Verloor zwaar in 2024 en ging in de oppositie.",
  },
  mr: {
    position: "Centrumrechts",
    family: "Liberalisme",
    region: "Wallonië en Brussel",
    founded: "2002",
    euGroup: "Renew Europe",
    themes: ["Lasten op werk omlaag", "Veiligheid", "Kernenergie"],
    blurb:
      "Grootste Franstalige partij sinds 2024. Zit in de federale en in de Waalse regering.",
  },
  nva: {
    position: "Rechts",
    family: "Vlaams-nationalisme, conservatisme",
    region: "Vlaanderen en Brussel",
    founded: "2001",
    euGroup: "ECR",
    themes: ["Confederalisme", "Begroting", "Migratie"],
    blurb:
      "Grootste partij van het land. Partijleider Bart De Wever werd in 2025 premier.",
  },
  vb: {
    position: "Extreemrechts",
    family: "Vlaams-nationalisme, rechts-populisme",
    region: "Vlaanderen en Brussel",
    founded: "1978 (als Vlaams Blok)",
    euGroup: "Patriotten voor Europa",
    themes: ["Vlaamse onafhankelijkheid", "Migratiestop", "Veiligheid"],
    blurb:
      "Tweede partij van Vlaanderen. De andere partijen sluiten samenwerken uit: het cordon sanitaire.",
  },
};
