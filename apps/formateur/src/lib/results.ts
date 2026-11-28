import type { ParliamentId, PartyId } from "./elections";
import { parties } from "./elections";
import raw from "./results/2024.json";

/** Official results of 9 June 2024, from the FPS Interior (see scripts/build-results.ts). */

export type ListResult = { p: string; votes: number; seats: number };

export type AreaResult = {
  eligible: number;
  valid: number;
  /** Blank and invalid ballots together. */
  blank: number;
  lists: ListResult[];
};

export type ConstituencyResult = AreaResult & { id: string; name: string };

/** Per municipality: valid votes, blank+invalid, [party, votes] largest first. */
export type MunicipalityResult = {
  v: number;
  b: number;
  l: [string, number][];
};

export type ElectionResult = AreaResult & {
  constituencies: ConstituencyResult[];
  municipalities: Record<string, MunicipalityResult>;
};

type Raw = {
  source: string;
  fetchedAt: string;
  others: Record<string, { name: string; color: string }>;
} & Record<ParliamentId, ElectionResult>;

const data = raw as unknown as Raw;

export const results: Record<ParliamentId, ElectionResult> = {
  kamer: data.kamer,
  vlaams: data.vlaams,
  waals: data.waals,
  brussels: data.brussels,
};

export const RESULTS_SOURCE = data.source;

export type PartyInfo = {
  name: string;
  color: string;
  /** False for small parties without their own color: drawn grey. */
  known: boolean;
};

/** Name and color of any list, also the small parties without seats. */
export function partyInfo(key: string): PartyInfo {
  if (key in parties) {
    const p = parties[key as PartyId];
    return { name: p.name, color: p.color, known: true };
  }
  const other = data.others[key];
  return {
    name: other?.name ?? key,
    color: other && other.color !== "#CCCCCC" ? other.color : "var(--chart-5)",
    known: false,
  };
}

export const pct = (votes: number, valid: number) =>
  valid > 0 ? (votes / valid) * 100 : 0;

export const formatPct = (value: number) =>
  `${value.toLocaleString("nl-BE", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`;

export const formatNumber = (n: number) => n.toLocaleString("nl-BE");
