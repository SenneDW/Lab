import { type Parliament, parliaments, type Seat } from "./elections";

export type Poll = {
  pollster: string;
  /** Who ordered the poll. */
  media: string;
  /** Fieldwork dates, written out. */
  fieldwork: string;
  /** Short date for the switch. */
  short: string;
  /** Articles about the poll, with what each one shows. */
  sources: { name: string; url: string }[];
  /** Seat projection for the Chamber, by the pollster. */
  seats: Seat[];
};

/**
 * Latest poll with a published projection for all 150 seats. To update: replace the whole
 * object. Only use a projection that names every party; never fill in missing seats.
 * Seats from the infographic in the Le Soir article below (PTB 17 and PVDA 5 are one party
 * here). A party that drops out stays in the list with 0, so it can still be picked.
 */
export const chamberPoll: Poll = {
  pollster: "Ipsos",
  media: "Het Laatste Nieuws, VTM, Le Soir en RTL",
  fieldwork: "12 tot 16 december 2026",
  short: "dec. 2026",
  sources: [
    {
      name: "zetels bij Le Soir",
      url: "https://www.lesoir.be/789343/article/2026-12-19/grand-barometre-une-alliance-entre-ps-et-n-va-incontournable-infographie",
    },
    {
      name: "percentages bij HLN",
      url: "https://www.hln.be/binnenland/exclusief-vooruit-wint-na-val-regering-historisch-hoog-resultaat-voor-vlaams-belang~a269d80e/",
    },
  ],
  seats: [
    { party: "vb", seats: 29 },
    { party: "nva", seats: 22 },
    { party: "pvda-ptb", seats: 22 },
    { party: "ps", seats: 19 },
    { party: "vooruit", seats: 15 },
    { party: "mr", seats: 12 },
    { party: "cdv", seats: 12 },
    { party: "engages", seats: 11 },
    { party: "groen", seats: 4 },
    { party: "ecolo", seats: 3 },
    { party: "defi", seats: 1 },
    { party: "openvld", seats: 0 },
  ],
};

/** The Chamber with the seats from the poll instead of the 2024 result. */
export const polledChamber: Parliament = {
  ...parliaments.kamer,
  results: chamberPoll.seats,
};
