/**
 * Results of the Belgian elections of 9 June 2024: seats per party in the federal Chamber
 * and the three regional parliaments. Seats only: those decide the majority.
 */

export type PartyId =
  | "nva"
  | "vb"
  | "mr"
  | "ps"
  | "pvda-ptb"
  | "pvda"
  | "ptb"
  | "engages"
  | "vooruit"
  | "cdv"
  | "openvld"
  | "groen"
  | "ecolo"
  | "defi"
  | "tfa";

export type Party = {
  id: PartyId;
  name: string;
  /** Full name, for the tooltip. */
  fullName: string;
  /** Party color, the same in light and dark mode. */
  color: string;
  /** Text color on top of `color`. */
  ink: string;
  /** Rough place from left (0) to right (100): orders the seats in the hemicycle. */
  spectrum: number;
};

export const parties: Record<PartyId, Party> = {
  "pvda-ptb": {
    id: "pvda-ptb",
    name: "PVDA-PTB",
    fullName: "Partij van de Arbeid / Parti du Travail de Belgique",
    color: "#8E1B1B",
    ink: "#fff",
    spectrum: 2,
  },
  pvda: {
    id: "pvda",
    name: "PVDA",
    fullName: "Partij van de Arbeid",
    color: "#8E1B1B",
    ink: "#fff",
    spectrum: 2,
  },
  ptb: {
    id: "ptb",
    name: "PTB",
    fullName: "Parti du Travail de Belgique",
    color: "#8E1B1B",
    ink: "#fff",
    spectrum: 2,
  },
  ecolo: {
    id: "ecolo",
    name: "Ecolo",
    fullName: "Ecolo",
    color: "#2E8B3E",
    ink: "#fff",
    spectrum: 15,
  },
  groen: {
    id: "groen",
    name: "Groen",
    fullName: "Groen",
    color: "#7CB82F",
    ink: "#13260a",
    spectrum: 16,
  },
  ps: {
    id: "ps",
    name: "PS",
    fullName: "Parti Socialiste",
    color: "#D7182A",
    ink: "#fff",
    spectrum: 20,
  },
  vooruit: {
    id: "vooruit",
    name: "Vooruit",
    fullName: "Vooruit",
    color: "#FF4F4F",
    ink: "#2a0505",
    spectrum: 22,
  },
  tfa: {
    id: "tfa",
    name: "Team Fouad Ahidar",
    fullName: "Team Fouad Ahidar",
    color: "#7B3FA0",
    ink: "#fff",
    spectrum: 28,
  },
  defi: {
    id: "defi",
    name: "DéFI",
    fullName: "Démocrate Fédéraliste Indépendant",
    color: "#D6247F",
    ink: "#fff",
    spectrum: 45,
  },
  engages: {
    id: "engages",
    name: "Les Engagés",
    fullName: "Les Engagés",
    color: "#00B3A4",
    ink: "#03231f",
    spectrum: 48,
  },
  cdv: {
    id: "cdv",
    name: "CD&V",
    fullName: "Christen-Democratisch en Vlaams",
    color: "#F28C1C",
    ink: "#2b1600",
    spectrum: 52,
  },
  openvld: {
    id: "openvld",
    name: "Open VLD",
    fullName: "Open Vlaamse Liberalen en Democraten",
    color: "#2FA6E8",
    ink: "#04202e",
    spectrum: 62,
  },
  mr: {
    id: "mr",
    name: "MR",
    fullName: "Mouvement Réformateur",
    color: "#1E4FB4",
    ink: "#fff",
    spectrum: 66,
  },
  nva: {
    id: "nva",
    name: "N-VA",
    fullName: "Nieuw-Vlaamse Alliantie",
    color: "#F5C400",
    ink: "#2a2100",
    spectrum: 75,
  },
  vb: {
    id: "vb",
    name: "Vlaams Belang",
    fullName: "Vlaams Belang",
    color: "#4A3B12",
    ink: "#FFE45C",
    spectrum: 95,
  },
};

/** Language group in the Brussels Parliament. */
export type Group = "fr" | "nl";

export type Seat = { party: PartyId; seats: number; group?: Group };

export type Preset = {
  name: string;
  /** List ids: the party, and in Brussels `party:group` (see `listId`). */
  parties: string[];
  /** True for the government that was actually formed after the elections. */
  actual?: boolean;
  note?: string;
};

export type ParliamentId = "kamer" | "vlaams" | "waals" | "brussels";

export type Parliament = {
  id: ParliamentId;
  name: string;
  short: string;
  total: number;
  results: Seat[];
  /** Brussels: a majority is also needed in each language group. */
  groups?: Record<Group, { name: string; total: number }>;
  presets: Preset[];
  /** Parties under the cordon sanitaire, left out when that filter is on. */
  cordon: PartyId[];
};

export const parliaments: Record<ParliamentId, Parliament> = {
  kamer: {
    id: "kamer",
    name: "Kamer van volksvertegenwoordigers",
    short: "Kamer",
    total: 150,
    results: [
      { party: "nva", seats: 24 },
      { party: "vb", seats: 20 },
      { party: "mr", seats: 20 },
      { party: "ps", seats: 16 },
      { party: "pvda-ptb", seats: 15 },
      { party: "engages", seats: 14 },
      { party: "vooruit", seats: 13 },
      { party: "cdv", seats: 11 },
      { party: "openvld", seats: 7 },
      { party: "groen", seats: 6 },
      { party: "ecolo", seats: 3 },
      { party: "defi", seats: 1 },
    ],
    presets: [
      {
        name: "Arizona",
        parties: ["nva", "mr", "engages", "vooruit", "cdv"],
        actual: true,
        note: "Regering-De Wever, sinds februari 2025",
      },
      {
        name: "Vivaldi",
        parties: ["ps", "mr", "ecolo", "openvld", "vooruit", "cdv", "groen"],
        note: "De vorige federale coalitie (2020–2025)",
      },
      {
        name: "Zweedse coalitie",
        parties: ["nva", "mr", "cdv", "openvld"],
        note: "Regering-Michel (2014–2018)",
      },
    ],
    cordon: ["vb"],
  },
  vlaams: {
    id: "vlaams",
    name: "Vlaams Parlement",
    short: "Vlaams",
    total: 124,
    results: [
      { party: "nva", seats: 31 },
      { party: "vb", seats: 31 },
      { party: "vooruit", seats: 18 },
      { party: "cdv", seats: 16 },
      { party: "pvda", seats: 9 },
      { party: "openvld", seats: 9 },
      { party: "groen", seats: 9 },
      { party: "tfa", seats: 1 },
    ],
    presets: [
      {
        name: "N-VA, Vooruit en CD&V",
        parties: ["nva", "vooruit", "cdv"],
        actual: true,
        note: "Vlaamse regering-Diependaele, sinds september 2024",
      },
      {
        name: "Jambon (2019–2024)",
        parties: ["nva", "cdv", "openvld"],
        note: "De vorige Vlaamse coalitie",
      },
    ],
    cordon: ["vb"],
  },
  waals: {
    id: "waals",
    name: "Waals Parlement",
    short: "Waals",
    total: 75,
    results: [
      { party: "mr", seats: 26 },
      { party: "ps", seats: 19 },
      { party: "engages", seats: 17 },
      { party: "ptb", seats: 8 },
      { party: "ecolo", seats: 5 },
    ],
    presets: [
      {
        name: "Azur (MR en Les Engagés)",
        parties: ["mr", "engages"],
        actual: true,
        note: "Waalse regering-Dolimont, sinds juli 2024",
      },
      {
        name: "Paars-groen (2019–2024)",
        parties: ["ps", "mr", "ecolo"],
        note: "De vorige Waalse coalitie",
      },
    ],
    cordon: [],
  },
  brussels: {
    id: "brussels",
    name: "Brussels Hoofdstedelijk Parlement",
    short: "Brussels",
    total: 89,
    groups: {
      fr: { name: "Franstalige taalgroep", total: 72 },
      nl: { name: "Nederlandstalige taalgroep", total: 17 },
    },
    results: [
      { party: "mr", seats: 20, group: "fr" },
      { party: "ps", seats: 16, group: "fr" },
      { party: "ptb", seats: 15, group: "fr" },
      { party: "engages", seats: 8, group: "fr" },
      { party: "ecolo", seats: 7, group: "fr" },
      { party: "defi", seats: 6, group: "fr" },
      { party: "groen", seats: 4, group: "nl" },
      { party: "tfa", seats: 3, group: "nl" },
      { party: "vb", seats: 2, group: "nl" },
      { party: "nva", seats: 2, group: "nl" },
      { party: "openvld", seats: 2, group: "nl" },
      { party: "vooruit", seats: 2, group: "nl" },
      { party: "pvda", seats: 1, group: "nl" },
      { party: "cdv", seats: 1, group: "nl" },
    ],
    presets: [
      {
        name: "Regering-Dilliès",
        parties: [
          "mr:fr",
          "ps:fr",
          "engages:fr",
          "groen:nl",
          "openvld:nl",
          "vooruit:nl",
          "cdv:nl",
        ],
        actual: true,
        note: "Brusselse regering-Dilliès, sinds 2026",
      },
    ],
    cordon: ["vb"],
  },
};

export const parliamentOrder: ParliamentId[] = [
  "kamer",
  "vlaams",
  "waals",
  "brussels",
];

export const ELECTION_DATE = "9 juni 2024";
