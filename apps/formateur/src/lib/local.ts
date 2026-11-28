import { type PartyId, parties } from "./elections";
import raw from "./local/2024.json";

/** Local elections of 13 October 2024 per municipality of 2025 (see scripts/build-local.ts). */

export type LocalList = {
  name: string;
  nr?: number;
  votes?: number;
  seats?: number;
  party: PartyId | null;
  majority?: boolean;
};

export type LocalMunicipality = {
  name: string;
  region: "vl" | "wa" | "bru" | "dg";
  councilSeats?: number;
  registered?: number;
  valid?: number;
  blank?: number;
  lists?: LocalList[];
  mayor?: {
    name: string;
    list?: string;
    party: PartyId | null;
    acting?: string;
  };
  majority?: string[];
  majorityParties?: PartyId[];
  majoritySeats?: number;
  note?: string;
};

export const local = (
  raw as unknown as { municipalities: Record<string, LocalMunicipality> }
).municipalities;

export const LOCAL_ELECTION_DATE = "13 oktober 2024";

/** Color for a party, or the neutral color of local lists. */
export const LOCAL_LIST_COLOR = "#8A8F98";
export const partyColor = (p: PartyId | null | undefined) =>
  p ? parties[p].color : LOCAL_LIST_COLOR;
export const partyName = (p: PartyId | null | undefined) =>
  p ? parties[p].name : "Lokale lijst";

export const regionName: Record<LocalMunicipality["region"], string> = {
  vl: "Vlaanderen",
  wa: "Wallonië",
  bru: "Brussel",
  dg: "Duitstalige Gemeenschap",
};
