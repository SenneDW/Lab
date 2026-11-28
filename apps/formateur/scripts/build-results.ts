/**
 * Downloads the official results of 9 June 2024 from the FPS Interior (IBZ) API
 * (https://api.electionresults.belgium.be, the data behind resultatselection.belgium.be)
 * and bundles them into one compact file.
 *
 *   bun scripts/build-results.ts
 *
 * Output: src/lib/results/2024.json
 */
import { writeFileSync } from "node:fs";
import type { ParliamentId, PartyId } from "../src/lib/elections";

const API = "https://api.electionresults.belgium.be";

const ELECTIONS: Record<ParliamentId, number> = {
  kamer: 51207,
  vlaams: 51208,
  waals: 51210,
  brussels: 51212,
};

type ApiList = {
  partyId: number;
  partyLabel: string;
  nrOfVotes: number;
  nrOfSeats?: number;
  color?: string;
  languageGroup?: string;
};

type ApiLevel = {
  nisCode: number;
  labels: { language: string; label: string }[];
  nrOfEligibleVoters: number;
  nrOfValidVotes: number;
  nrOfBlankVotes: number;
  electionLists: ApiList[];
};

/** IBZ party ids → our party ids. PVDA/PTB depend on the parliament. */
const PARTY_IDS: Record<number, PartyId> = {
  305802: "vb",
  305803: "openvld",
  305967: "vooruit",
  305979: "vooruit", // Vooruit.brussels
  303352: "nva",
  303164: "groen",
  303356: "cdv",
  303367: "mr",
  293015: "ps",
  305972: "engages",
  305911: "defi",
  293013: "ecolo",
  305974: "tfa",
};
const PVDA = 303048;
const PTB = 303013;
const PTB_PVDA = 303138;

function partyKey(parliament: ParliamentId, l: ApiList): string {
  if ([PVDA, PTB, PTB_PVDA].includes(l.partyId)) {
    if (parliament === "kamer") return "pvda-ptb";
    return l.partyId === PVDA ? "pvda" : "ptb";
  }
  return PARTY_IDS[l.partyId] ?? `x${l.partyId}`;
}

/** Small parties: "PARTIJ vr de BOMEN" → readable label and the official color. */
const others: Record<string, { name: string; color: string }> = {};
const tidy = (label: string) =>
  label === label.toUpperCase() && label.length > 4
    ? label.toLowerCase().replace(/(^|[\s-])\p{L}/gu, (c) => c.toUpperCase())
    : label;

const dutch = (l: ApiLevel) =>
  l.labels.find((x) => x.language === "Dutch")?.label ??
  l.labels[0]?.label ??
  String(l.nisCode);

async function get(electionId: number, level: string): Promise<ApiLevel[]> {
  const url = `${API}/election-level?ElectionId=${electionId}&Descriptions=${level}&Detailed=true&PageSize=1000`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  const json = await res.json();
  return Array.isArray(json) ? json : Object.values(json);
}

/** Votes per party, merged (e.g. Vooruit + Vooruit.brussels) and sorted, largest first. */
function lists(parliament: ParliamentId, level: ApiLevel) {
  const merged = new Map<string, { votes: number; seats: number }>();
  for (const l of level.electionLists) {
    const p = partyKey(parliament, l);
    if (p.startsWith("x") && !others[p]) {
      others[p] = { name: tidy(l.partyLabel), color: l.color || "#9AA0A6" };
    } else if (p.startsWith("x") && l.color && others[p].color === "#9AA0A6") {
      others[p].color = l.color;
    }
    const m = merged.get(p) ?? { votes: 0, seats: 0 };
    m.votes += l.nrOfVotes;
    m.seats += l.nrOfSeats ?? 0;
    merged.set(p, m);
  }
  return [...merged]
    .map(([p, m]) => ({ p, votes: m.votes, seats: m.seats }))
    .sort((a, b) => b.votes - a.votes);
}

/** Chamber constituency of a municipality, as the province code used by the map. */
export const constituencyOf = (nis: number) => {
  const s = String(nis);
  if (s.startsWith("21")) return "21000";
  if (s.startsWith("23") || s.startsWith("24")) return "20001";
  if (s.startsWith("25")) return "20002";
  return `${s[0]}0000`;
};

const isAbroad = (l: ApiLevel) =>
  l.labels.some((x) => x.label.includes("(E5)"));

const out: Record<string, unknown> = {};
for (const [id, electionId] of Object.entries(ELECTIONS) as [
  ParliamentId,
  number,
][]) {
  const [top, constituencies, municipalities] = await Promise.all([
    get(electionId, id === "kamer" ? "Country" : "Region"),
    get(electionId, "Constituency"),
    get(electionId, "Municipality"),
  ]);
  // Brussels has no "Region" row: its one constituency is the whole parliament.
  const country = top.length > 0 ? top : constituencies;
  // The Flemish Parliament also has the Brussels region as a "Region" row: sum them.
  const total = country.reduce(
    (t, c) => ({
      eligible: t.eligible + c.nrOfEligibleVoters,
      valid: t.valid + c.nrOfValidVotes,
      blank: t.blank + c.nrOfBlankVotes,
      levels: [...t.levels, c],
    }),
    { eligible: 0, valid: 0, blank: 0, levels: [] as ApiLevel[] },
  );
  const merged: ApiLevel = {
    ...total.levels[0],
    electionLists: total.levels.flatMap((l) => l.electionLists),
  };
  const munis = municipalities.filter((m) => !isAbroad(m));
  out[id] = {
    eligible: total.eligible,
    valid: total.valid,
    blank: total.blank,
    lists: lists(id, merged),
    constituencies: constituencies
      .map((c) => ({
        id: constituencyOf(c.nisCode),
        name: dutch(c).replace(/^Kieskring /, ""),
        eligible: c.nrOfEligibleVoters,
        valid: c.nrOfValidVotes,
        blank: c.nrOfBlankVotes,
        lists: lists(id, c),
      }))
      .sort((a, b) => a.name.localeCompare(b.name, "nl")),
    // Per municipality: [valid votes, blank+invalid, [party, votes]...] to keep it small.
    municipalities: Object.fromEntries(
      munis.map((m) => [
        String(m.nisCode),
        {
          v: m.nrOfValidVotes,
          b: m.nrOfBlankVotes,
          l: lists(id, m).map((x) => [x.p, x.votes]),
        },
      ]),
    ),
  };
  console.log(
    `${id}: ${munis.length} municipalities, ${constituencies.length} constituencies, ${country.length} totals rows`,
  );
}

writeFileSync(
  "src/lib/results/2024.json",
  JSON.stringify({
    source: "FPS Binnenlandse Zaken (IBZ), api.electionresults.belgium.be",
    fetchedAt: new Date().toISOString(),
    others,
    ...out,
  }),
);
console.log("done");
