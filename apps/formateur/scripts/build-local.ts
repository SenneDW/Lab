/**
 * Local elections of 13 October 2024 (gemeenteraad / conseil communal), per municipality
 * of 2025 (565), with the current mayor and governing majority.
 *
 *   bun scripts/build-local.ts
 *
 * Sources:
 * - Flanders, results: okt24.vlaanderenkiest.be (Agentschap Binnenlands Bestuur), static JSON.
 * - Flanders, mayor and majority: Lokaal Mandatenbeheer (LBLOD linked open data, SPARQL).
 * - Brussels, results: elections.brussels, "Aperçus des résultats 2024" (XLSX).
 * - Brussels, mayor and majority: fr.wikipedia "Liste des bourgmestres de la région de
 *   Bruxelles-Capitale entre 2024 et 2030" (no structured official source exists).
 * - Wallonia (incl. German-speaking), mayor and majority: UVCW via ODWB, CC BY-NC 4.0.
 * - Wallonia, results: elections2024.wallonie.be (SPW). Its certificate expired, so it is
 *   fetched without certificate verification (that host only) and every municipality is
 *   checked: list votes = valid votes, valid + blank = cast, complete count, council size.
 *
 * Output: src/lib/local/2024.json
 */
import { writeFileSync } from "node:fs";
import ExcelJS from "exceljs";
import topo from "../data/belgium-municipalities-2025.topo.json";

const UA = { "User-Agent": "Mozilla/5.0 (Formateur data build)" };

type PartyKey =
  | "nva"
  | "vb"
  | "vooruit"
  | "cdv"
  | "openvld"
  | "groen"
  | "pvda"
  | "mr"
  | "ps"
  | "engages"
  | "ecolo"
  | "ptb"
  | "defi"
  | "tfa";

export type LocalList = {
  name: string;
  nr?: number;
  votes?: number;
  seats?: number;
  /** National party behind the list, if any (null = local list). */
  party: PartyKey | null;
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
    party: PartyKey | null;
    acting?: string;
  };
  /** Lists or groups in the governing majority, as named by the source. */
  majority?: string[];
  /** National parties in the majority (from the group names and matched lists). */
  majorityParties?: PartyKey[];
  /** Seats of the majority, only when the matched lists clearly hold more than half. */
  majoritySeats?: number;
  note?: string;
};

// ---------- Helpers ----------

const norm = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

/** National party named in a list name ("CD&V-Vooruit", "LB (MR)") – the first one found. */
const PARTY_PATTERNS: [PartyKey, RegExp][] = [
  ["nva", /\bn-?va\b/i],
  ["vb", /vlaams\s*belang/i],
  ["vooruit", /vooruit/i],
  ["cdv", /cd\s*&\s*v|cdenv/i],
  // Open VLD renamed itself "Anders" in January 2026: council groups use the new name.
  ["openvld", /open\s*vld|\bvld\b|\banders\b/i],
  ["groen", /\bgroen\b/i],
  ["pvda", /\bpvda\b/i],
  ["ptb", /\bptb\b/i],
  ["mr", /\bmr\b|mouvement r[ée]formateur/i],
  ["ps", /\bps\b|parti socialiste/i],
  ["engages", /engag/i],
  ["ecolo", /ecolo/i],
  ["defi", /d[ée]fi\b/i],
  ["tfa", /fouad|ahidar/i],
];
export function detectParty(name: string | undefined): PartyKey | null {
  if (!name) return null;
  let best: { key: PartyKey; at: number } | null = null;
  for (const [key, re] of PARTY_PATTERNS) {
    const m = re.exec(name);
    if (m && (!best || m.index < best.at)) best = { key, at: m.index };
  }
  return best?.key ?? null;
}

/** Protected national list numbers in Flanders. */
const FLEMISH_NR: Record<number, PartyKey> = {
  1: "vooruit",
  2: "pvda",
  3: "cdv",
  4: "vb",
  5: "nva",
  6: "openvld",
  7: "groen",
};

async function json<T>(url: string): Promise<T> {
  const res = await fetch(url, { headers: UA });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return (await res.json()) as T;
}

/** Simple ;-separated CSV with optional quotes. */
function parseCsv(text: string, sep = ";"): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === sep) {
      row.push(cell);
      cell = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else cell += c;
  }
  if (cell || row.length) rows.push([...row, cell]);
  return rows.filter((r) => r.some((x) => x !== ""));
}

// ---------- Municipalities of 2025 ----------

type TopoProps = {
  nis: string;
  name_nl: string;
  name_fr: string;
  reg_nis: string;
};
const geoms = (
  topo as unknown as {
    objects: { municipalities: { geometries: { properties: TopoProps }[] } };
  }
).objects.municipalities.geometries.map((g) => g.properties);

const out: Record<string, LocalMunicipality> = {};
for (const g of geoms) {
  const region =
    g.reg_nis === "02000"
      ? "vl"
      : g.reg_nis === "04000"
        ? "bru"
        : g.nis.startsWith("63") &&
            [
              "63001",
              "63012",
              "63013",
              "63023",
              "63040",
              "63048",
              "63061",
              "63067",
              "63087",
            ].includes(g.nis)
          ? "dg"
          : "wa";
  out[g.nis] = { name: region === "vl" ? g.name_nl : g.name_fr, region };
  if (region === "bru") out[g.nis].name = g.name_nl;
}

// ---------- Flanders: results ----------

const OKT24 = "https://okt24.vlaanderenkiest.be/api/2024/lv/gemeente";
type VlList = { nr: string; nm: string; nl: string };
const vlLists = (
  await json<{ G: Record<string, VlList> }>(`${OKT24}/gewestelijkeLijsten.json`)
).G;
const vlStats = (
  await json<{ G: Record<string, { sg: number; naam: string }> }>(
    `${OKT24}/statistiek.json`,
  )
).G;
/**
 * The results site keeps the old code of the largest former municipality for 12 merged
 * ones (e.g. 71022 for Hasselt instead of 71072). Their names match, so link by name.
 */
const okt24Code = (nis: string, name: string) =>
  vlStats[nis]
    ? nis
    : (Object.entries(vlStats).find(
        ([, s]) => norm(s.naam) === norm(name),
      )?.[0] ?? nis);

const flemish = Object.entries(out).filter(([, m]) => m.region === "vl");
for (let i = 0; i < flemish.length; i += 15) {
  await Promise.all(
    flemish.slice(i, i + 15).map(async ([nis, m]) => {
      const code = okt24Code(nis, m.name);
      const r = await json<{
        G: Record<
          string,
          { os: number; us: Record<string, { sc: number; zs: number }> }
        >;
      }>(`${OKT24}/${code}/entiteitUitslag.json`);
      const e = r.G[code];
      const lists: LocalList[] = Object.entries(e.us).map(([id, u]) => {
        const l = vlLists[id];
        const nr = Number(l?.nr);
        return {
          name: l?.nm ?? id,
          nr,
          votes: u.sc,
          seats: u.zs,
          party:
            l?.nl === "1" && FLEMISH_NR[nr]
              ? FLEMISH_NR[nr]
              : detectParty(l?.nm),
        };
      });
      lists.sort((a, b) => (b.votes ?? 0) - (a.votes ?? 0));
      m.lists = lists;
      m.valid = lists.reduce((s, l) => s + (l.votes ?? 0), 0);
      m.blank = e.os;
      m.registered = vlStats[code]?.sg;
      m.councilSeats = lists.reduce((s, l) => s + (l.seats ?? 0), 0);
    }),
  );
}
console.log(`Flanders: results for ${flemish.length} municipalities`);

// ---------- Flanders: mayor and majority (LBLOD) ----------

const SPARQL = `
PREFIX mandaat: <http://data.vlaanderen.be/ns/mandaat#>
PREFIX org: <http://www.w3.org/ns/org#>
PREFIX besluit: <http://data.vlaanderen.be/ns/besluit#>
PREFIX skos: <http://www.w3.org/2004/02/skos/core#>
PREFIX persoon: <http://data.vlaanderen.be/ns/persoon#>
PREFIX foaf: <http://xmlns.com/foaf/0.1/>
PREFIX regorg: <https://www.w3.org/ns/regorg#>
PREFIX xsd: <http://www.w3.org/2001/XMLSchema#>
SELECT ?nis ?role ?naam ?status ?fractie WHERE {
  ?e besluit:classificatie <http://data.vlaanderen.be/id/concept/BestuurseenheidClassificatieCode/5ab0e9b8a3b2ca7c5e000001> ;
     besluit:werkingsgebied/skos:exactMatch ?nisUri .
  FILTER(STRSTARTS(STR(?nisUri), "http://vocab.belgif.be/auth/refnis2025/"))
  BIND(STRAFTER(STR(?nisUri), "refnis2025/") AS ?nis)
  ?bo besluit:bestuurt ?e .
  ?boit mandaat:isTijdspecialisatieVan ?bo ; mandaat:bindingStart ?bs ; org:hasPost ?mandaat .
  FILTER(?bs >= "2024-11-01T00:00:00Z"^^xsd:dateTime)
  ?mandaat org:role ?rol .
  VALUES (?rol ?role) {
    (<http://data.vlaanderen.be/id/concept/BestuursfunctieCode/5ab0e9b8a3b2ca7c5e000013> "burgemeester")
    (<http://data.vlaanderen.be/id/concept/BestuursfunctieCode/5ab0e9b8a3b2ca7c5e000014> "schepen")
    (<http://data.vlaanderen.be/id/concept/BestuursfunctieCode/59a90e03-4f22-4bb9-8c91-132618db4b38> "schepen")
  }
  ?m org:holds ?mandaat ; mandaat:start ?start ; mandaat:isBestuurlijkeAliasVan ?p .
  OPTIONAL { ?m mandaat:einde ?einde }
  FILTER(?start <= NOW() && (!BOUND(?einde) || ?einde > NOW()))
  OPTIONAL { ?m mandaat:status/skos:prefLabel ?status }
  ?p persoon:gebruikteVoornaam ?vn ; foaf:familyName ?fn .
  BIND(CONCAT(STR(?vn), " ", STR(?fn)) AS ?naam)
  OPTIONAL { ?m org:hasMembership/org:organisation/regorg:legalName ?fractie }
}`;

type Binding = Record<string, { value: string } | undefined>;
const sparql = await fetch("https://centrale-vindplaats.lblod.info/sparql", {
  method: "POST",
  headers: {
    ...UA,
    Accept: "application/sparql-results+json",
    "Content-Type": "application/x-www-form-urlencoded",
  },
  body: new URLSearchParams({ query: SPARQL }),
});
if (!sparql.ok) throw new Error(`SPARQL ${sparql.status}`);
const rows = ((await sparql.json()) as { results: { bindings: Binding[] } })
  .results.bindings;

const byNis = new Map<string, Binding[]>();
for (const b of rows) {
  const nis = b.nis?.value;
  if (!nis || !out[nis] || out[nis].region !== "vl") continue;
  byNis.set(nis, [...(byNis.get(nis) ?? []), b]);
}

/** Does a council group (fractie) belong to this list? Names differ slightly. */
const sameGroup = (fractie: string, list: string) => {
  const a = norm(fractie);
  const b = norm(list);
  return (
    a === b ||
    (a.length > 2 && b.includes(a)) ||
    (b.length > 2 && a.includes(b))
  );
};

/** "LB", "Liste du Bourgmestre", "Liste de la Bourgmestre" are the same kind of list. */
const isMayorList = (s: string) =>
  /^lb\b|liste (d[eu] (la )?)?bourgmestre|lijst (van de )?burgemeester/i.test(
    s.trim(),
  );

/**
 * Is this election list part of a majority group? Group names often differ from the list
 * name ("N-VA/Anders." ran as "N-VA/Open VLD"), so also match on the national party.
 */
const inMajority = (group: string, list: LocalList) =>
  sameGroup(group, list.name) ||
  (isMayorList(group) && isMayorList(list.name)) ||
  (list.party !== null && detectParty(group) === list.party);

for (const [nis, bindings] of byNis) {
  const m = out[nis];
  const groups = new Set<string>();
  const mayors = new Map<string, { status: string; fractie?: string }>();
  for (const b of bindings) {
    const fractie = b.fractie?.value;
    if (fractie) groups.add(fractie);
    if (b.role?.value === "burgemeester" && b.naam) {
      mayors.set(b.naam.value, {
        status: b.status?.value ?? "",
        fractie: fractie ?? mayors.get(b.naam.value)?.fractie,
      });
    }
  }
  // The titular mayor first; an acting mayor (waarnemend) is shown as such.
  const entries = [...mayors];
  const titular =
    entries.find(([, v]) => v.status === "Titelvoerend") ??
    entries.find(([, v]) => v.status === "Effectief") ??
    entries[0];
  const acting = entries.find(([, v]) => v.status === "Waarnemend");
  if (titular) {
    const [name, v] = titular;
    const list = m.lists?.find(
      (l) => v.fractie && sameGroup(v.fractie, l.name),
    );
    m.mayor = {
      name,
      list: list?.name ?? v.fractie,
      party: list?.party ?? detectParty(v.fractie),
      acting: acting && acting[0] !== name ? acting[0] : undefined,
    };
  }
  m.majority = [...groups];
  for (const l of m.lists ?? []) {
    if ([...groups].some((g) => inMajority(g, l))) l.majority = true;
  }
}
console.log(`Flanders: mayor/majority for ${byNis.size} municipalities`);

// ---------- Brussels: results (XLSX) ----------

const BRU_XLSX =
  "https://elections.brussels/sites/default/files/uploads/%C3%89lections/Aper%C3%A7us%20des%20r%C3%A9sultats_2024.xlsx";
const brussels = Object.entries(out).filter(([, m]) => m.region === "bru");
const bruByName = (fr: string) => {
  const n = norm(fr.replace("*", "").replace(/^Ville de /, ""));
  return brussels.find(([nis]) => {
    const g = geoms.find((x) => x.nis === nis);
    return g && (norm(g.name_fr) === n || norm(g.name_nl) === n);
  })?.[0];
};
{
  const buf = await (await fetch(BRU_XLSX, { headers: UA })).arrayBuffer();
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(buf);
  const ws = wb.worksheets[0];
  const cell = (r: number, c: number) => {
    const v = ws.getRow(r).getCell(c).value;
    if (v && typeof v === "object" && "result" in v) return v.result;
    return v;
  };
  const num = (v: unknown) =>
    typeof v === "number" ? v : Number(String(v ?? "").replace(",", "."));
  // Row with the commune names: every second column from C.
  let header = 0;
  for (let r = 1; r < 30 && !header; r++) {
    if (String(cell(r, 3) ?? "").includes("Anderlecht")) header = r;
  }
  const communes: { col: number; nis: string }[] = [];
  for (let c = 3; c < 3 + 19 * 2; c += 2) {
    const name = String(cell(header, c) ?? "");
    const nis = bruByName(name);
    if (nis) communes.push({ col: c, nis });
  }
  const rowOf = (label: string) => {
    for (let r = header; r < header + 20; r++) {
      if (
        String(cell(r, 2) ?? "")
          .trim()
          .startsWith(label)
      )
        return r;
    }
    return 0;
  };
  const rRegistered = rowOf("Électeurs inscrits");
  const rBlank = rowOf("Bulletins blancs");
  const rValid = rowOf("Votes valables");
  const rSeats = rowOf("Membres à élire");
  let r = rowOf("Listes avec élus") + 1;
  while (r < ws.rowCount && !String(cell(r, 3) ?? "").includes("Votes")) r++;
  r++;
  for (const { col, nis } of communes) {
    const m = out[nis];
    m.registered = num(cell(rRegistered, col));
    m.blank = num(cell(rBlank, col));
    m.valid = num(cell(rValid, col));
    m.councilSeats = num(cell(rSeats, col));
    m.lists = [];
  }
  for (; r <= ws.rowCount; r++) {
    const name = String(cell(r, 2) ?? "").trim();
    if (!name) continue;
    if (/^total/i.test(name)) break;
    for (const { col, nis } of communes) {
      const votes = num(cell(r, col));
      if (!Number.isFinite(votes) || String(cell(r, col)).trim() === "-")
        continue;
      out[nis].lists?.push({
        name,
        votes: Math.round(votes),
        seats: num(cell(r, col + 1)) || 0,
        party: detectParty(name),
      });
    }
  }
  for (const [, m] of brussels)
    m.lists?.sort((a, b) => (b.votes ?? 0) - (a.votes ?? 0));
  const sj = out["21014"];
  if (sj) sj.note = "Uitslag van de herverkiezing van februari 2025.";
  console.log(`Brussels: results for ${communes.length} communes`);
}

// ---------- Brussels: mayor and majority (Wikipedia) ----------
{
  const page =
    "Liste des bourgmestres de la région de Bruxelles-Capitale entre 2024 et 2030";
  const wp = await json<{ parse: { wikitext: string } }>(
    `https://fr.wikipedia.org/w/api.php?action=parse&page=${encodeURIComponent(page)}&prop=wikitext&format=json&formatversion=2`,
  );
  const clean = (s: string) =>
    s
      .replace(/<ref[^>]*\/>/g, "")
      .replace(/<ref[^>]*>[\s\S]*?<\/ref>/g, "")
      .replace(/\[\[([^\]|]*\|)?([^\]]*)\]\]/g, "$2")
      .replace(/'''?/g, "")
      .trim();
  const start = wp.parse.wikitext.indexOf("{|");
  const table = wp.parse.wikitext.slice(
    start,
    wp.parse.wikitext.indexOf("\n|}", start),
  );
  let found = 0;
  for (const raw of table.split(/\n\|-/).slice(2)) {
    const cells = raw
      .replace(/^\s*\|+/, "")
      .split("||")
      .map(clean);
    if (cells.length < 5) continue;
    const [commune, mayor, party, , majority] = cells;
    const nis = bruByName(commune);
    if (!nis) continue;
    found++;
    const m = out[nis];
    const partyName = /\(([^)]*)\)\s*$/.exec(party)?.[1] ?? party;
    m.mayor = {
      name: mayor,
      list: party.replace(/\s*\([^)]*\)\s*$/, ""),
      party: detectParty(partyName),
    };
    m.majority = majority
      .split(/\s+\/\s+/)
      .map((x) => x.replace(/\s*\+\s*$/, "").trim())
      .filter(Boolean);
    for (const l of m.lists ?? []) {
      if (m.majority.some((g) => inMajority(g, l))) l.majority = true;
    }
  }
  console.log(`Brussels: mayor/majority for ${found} communes`);
}

// ---------- Wallonia: mayor and majority (UVCW via ODWB) ----------
/** Population per Walloon municipality (UVCW), for the council-size check. */
const walPopulation = new Map<string, number>();
{
  const url =
    "https://www.odwb.be/api/explore/v2.1/catalog/datasets/mandataires-locaux-des-villes-et-communes-de-wallonie/exports/csv?delimiter=%3B&select=nom,ins,population,coalition,detail_prenom,detail_nom,detail_fonction,detail_parti,detail_liste";
  const text = (await (await fetch(url, { headers: UA })).text()).replace(
    /^﻿/,
    "",
  );
  const [head, ...data] = parseCsv(text);
  const col = (k: string) => head.indexOf(k);
  const [cIns, cCoal, cFirst, cLast, cRole, cParty, cList] = [
    "ins",
    "coalition",
    "detail_prenom",
    "detail_nom",
    "detail_fonction",
    "detail_parti",
    "detail_liste",
  ].map(col);
  const titleCase = (s: string) =>
    s.toLowerCase().replace(/(^|[\s'-])\p{L}/gu, (c) => c.toUpperCase());
  let found = 0;
  const executive = new Map<string, Set<string>>();
  for (const row of data) {
    const m = out[row[cIns]];
    if (!m) continue;
    const pop = Number(row[col("population")]);
    if (pop > 0) walPopulation.set(row[cIns], pop);
    const role = row[cRole];
    if (role === "Bourgmestre") {
      // Two rows (titular and acting): keep the first, mention the second.
      const name = `${row[cFirst]} ${titleCase(row[cLast])}`;
      if (m.mayor) m.mayor.acting = name;
      else {
        found++;
        m.mayor = {
          name,
          list: row[cList] || undefined,
          party: detectParty(row[cParty]) ?? detectParty(row[cList]),
        };
      }
    }
    if (role === "Bourgmestre" || role === "Echevin") {
      const set = executive.get(row[cIns]) ?? new Set<string>();
      if (row[cList]) set.add(row[cList]);
      executive.set(row[cIns], set);
    }
    if (row[cCoal] && !m.majority) {
      m.majority = row[cCoal]
        .split(/\s*\/\s*/)
        .map((x) => x.replace(/\s*\+\s*$/, "").trim())
        .filter(Boolean);
    }
  }
  // German-speaking municipalities have no coalition field: use the executive's lists.
  for (const [nis, lists] of executive) {
    if (!out[nis].majority?.length) out[nis].majority = [...lists];
  }
  console.log(`Wallonia: mayor/majority for ${found} communes`);
}

// ---------- Wallonia: results (SPW, elections2024.wallonie.be) ----------
//
// The site's TLS certificate expired on 24 November 2026. The data is public and checked
// below (sums, turnout, council size), so for this one host only we accept the expired
// certificate. Every other source keeps full verification.
{
  const WAL = "https://elections2024.wallonie.be";
  const walGet = async (path: string) => {
    const res = await fetch(`${WAL}${path}`, {
      headers: UA,
      tls: { rejectUnauthorized: false },
    } as RequestInit);
    if (!res.ok) throw new Error(`${res.status} ${WAL}${path}`);
    return res.text();
  };
  const entities: Record<string, string> = {
    amp: "&",
    quot: '"',
    apos: "'",
    nbsp: " ",
    lt: "<",
    gt: ">",
  };
  const decode = (s: string) =>
    s
      .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
      .replace(/&([a-zA-Z]+);/g, (whole, name: string) => {
        if (entities[name]) return entities[name];
        // &Eacute; → É, &egrave; → è, …
        const accent: Record<string, string> = {
          acute: "́",
          grave: "̀",
          circ: "̂",
          uml: "̈",
          cedil: "̧",
        };
        const m = /^([a-zA-Z])(acute|grave|circ|uml|cedil)$/.exec(name);
        return m ? (m[1] + accent[m[2]]).normalize("NFC") : whole;
      });
  const cellsOf = (row: string) =>
    [...row.matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/g)].map((c) =>
      decode(c[1].replace(/<[^>]*>/g, " "))
        .replace(/\s+/g, " ")
        .trim(),
    );
  const int = (s: string | undefined) =>
    s && /\d/.test(s)
      ? Number(s.replace(/\./g, "").replace(/\s/g, ""))
      : Number.NaN;

  // Overview: every municipality with a link to its results.
  const overview = await walGet("/fr/election/CG/");
  const links = [
    ...overview.matchAll(
      /href='\/fr\/resultats-chiffres\/CG\/CGM(\d{5})\/'[\s\S]*?<dt[^>]*>([^<]*)<\/dt>/g,
    ),
  ].map((m) => ({ code: m[1], name: decode(m[2]).trim() }));

  // The site uses some pre-merger codes (e.g. Bastogne 82003, now 82039): match by name.
  const walloon = Object.entries(out).filter(([, m]) => m.region === "wa");
  const nisFor = (code: string, name: string) => {
    if (out[code]?.region === "wa") return code;
    const n = norm(name.replace(/\s*\(\s*/g, " ").replace(/\s*\)\s*/g, ""));
    return walloon.find(([nis]) => {
      const g = geoms.find((x) => x.nis === nis);
      return g && (norm(g.name_fr) === n || norm(g.name_nl) === n);
    })?.[0];
  };

  const problems: string[] = [];
  const seen = new Set<string>();
  let ok = 0;
  for (let i = 0; i < links.length; i += 8) {
    await Promise.all(
      links.slice(i, i + 8).map(async ({ code, name }) => {
        const nis = nisFor(code, name);
        if (!nis) {
          problems.push(`${code} ${name}: no municipality on the map`);
          return;
        }
        if (seen.has(nis)) problems.push(`${nis} ${name}: linked twice`);
        seen.add(nis);
        const html = await walGet(`/fr/resultats-chiffres/CG/CGM${code}/`);
        const counted = /Bureaux dépouillés\s*:\s*(\d+)\/(\d+)/.exec(
          decode(html.replace(/<[^>]*>/g, " ")),
        );
        const tables = [...html.matchAll(/<table[\s\S]*?<\/table>/g)].map((t) =>
          [...t[0].matchAll(/<tr[\s\S]*?<\/tr>/g)].map((r) => cellsOf(r[0])),
        );
        const listTable = tables.find((t) => t[0]?.includes("Liste"));
        // Column positions from the header (there are empty number and logo columns).
        const header = listTable?.[0] ?? [];
        const iName = header.indexOf("Liste");
        const iVotes = header.indexOf("2024");
        const iSeats = header.findIndex((h) => h.startsWith("Si"));
        // "Total" row (2024 column) of the small tables, by their first header.
        const total = (label: string) => {
          const t = tables.find((x) => x[0]?.[0]?.startsWith(label));
          return int(t?.find((r) => r[0] === "Total")?.[1]);
        };
        const registered = total("Inscrits");
        const cast = total("Bulletins");
        const blank = total("Blancs");
        const valid = total("Votes valables");
        // List rows of 2024: number, name, votes 2024, …, seats "26 (0)". Lists that only
        // ran in 2018 have no number and "-" as 2024 votes.
        const lists: LocalList[] = (listTable ?? [])
          .slice(1)
          .filter(
            (r) =>
              r.length === header.length &&
              /^\d+$/.test(r[0]) &&
              r[iVotes] !== "-",
          )
          .map((r) => ({
            name: r[iName],
            nr: Number(r[0]),
            votes: int(r[iVotes]),
            seats: int(r[iSeats]?.split("(")[0]) || 0,
            party: detectParty(r[iName]),
          }))
          .sort((a, b) => (b.votes ?? 0) - (a.votes ?? 0));

        // ---- Checks ----
        const sumVotes = lists.reduce((s, l) => s + (l.votes ?? 0), 0);
        const seats = lists.reduce((s, l) => s + (l.seats ?? 0), 0);
        const issues: string[] = [];
        if (lists.length === 0) issues.push("no lists found");
        if (!counted || counted[1] !== counted[2])
          issues.push(`counting not complete (${counted?.[0] ?? "?"})`);
        if (sumVotes !== valid)
          issues.push(`list votes ${sumVotes} ≠ valid votes ${valid}`);
        if (valid + blank !== cast)
          issues.push(`valid ${valid} + blank ${blank} ≠ cast ${cast}`);
        if (!(cast <= registered))
          issues.push(`cast ${cast} > registered ${registered}`);
        if (seats < 7 || seats > 55 || seats % 2 === 0)
          issues.push(`odd council size: ${seats} seats`);
        if (lists.some((l) => !Number.isFinite(l.votes)))
          issues.push("unreadable vote count");
        if (issues.length) {
          problems.push(`${nis} ${name}: ${issues.join("; ")}`);
          return;
        }
        const m = out[nis];
        m.lists = lists;
        m.valid = valid;
        m.blank = blank;
        m.registered = registered;
        m.councilSeats = seats;
        for (const l of lists) {
          if ((m.majority ?? []).some((g) => inMajority(g, l)))
            l.majority = true;
        }
        ok++;
      }),
    );
  }

  // Council size set by law from the population (Code de la démocratie locale, L1122-3).
  // A soft check: a municipality near a threshold can differ with the reference date.
  const legalSize = (pop: number) => {
    const steps: [number, number][] = [
      [1000, 7],
      [2000, 9],
      [3000, 11],
      [4000, 13],
      [5000, 15],
      [7000, 17],
      [9000, 19],
      [12000, 21],
      [15000, 23],
      [20000, 25],
      [25000, 27],
      [30000, 29],
      [35000, 31],
      [40000, 33],
      [50000, 35],
      [60000, 37],
      [70000, 39],
      [80000, 41],
      [90000, 43],
      [100000, 45],
      [150000, 47],
      [200000, 49],
      [250000, 51],
      [300000, 53],
    ];
    return steps.find(([max]) => pop < max)?.[1] ?? 55;
  };
  const sizeNotes: string[] = [];
  for (const [nis, m] of walloon) {
    const pop = walPopulation.get(nis);
    if (m.councilSeats && pop && legalSize(pop) !== m.councilSeats) {
      sizeNotes.push(
        `${m.name} (${pop} inw.): ${m.councilSeats} zetels, wet zegt ${legalSize(pop)}`,
      );
    }
  }
  const unlinked = walloon
    .filter(([nis]) => !seen.has(nis))
    .map(([, m]) => m.name);

  console.log(
    `Wallonia: results for ${ok} of ${links.length} communes on the site (${walloon.length} Walloon municipalities excl. German-speaking)`,
  );
  if (problems.length)
    console.log(`  FAILED checks:\n  - ${problems.join("\n  - ")}`);
  if (unlinked.length)
    console.log(`  Not on the results site: ${unlinked.join(", ")}`);
  if (sizeNotes.length)
    console.log(
      `  Council size differs from the population scale:\n  - ${sizeNotes.join("\n  - ")}`,
    );
}

// ---------- Majority: parties and seats ----------

for (const m of Object.values(out)) {
  // The mayor's own list without a party in its name ("Liste du Bourgmestre", "IC"):
  // the source records the mayor's party, so that list gets its color.
  if (m.mayor?.party && m.mayor.list) {
    const mayorList = m.lists?.find(
      (l) =>
        l.party === null && m.mayor?.list && sameGroup(m.mayor.list, l.name),
    );
    if (mayorList) mayorList.party = m.mayor.party;
  }
  const parties = new Set<PartyKey>();
  for (const g of m.majority ?? []) {
    const p = detectParty(g);
    if (p) parties.add(p);
  }
  for (const l of m.lists ?? [])
    if (l.majority && l.party) parties.add(l.party);
  if (m.mayor?.party) parties.add(m.mayor.party);
  m.majorityParties = [...parties];
  const seats = (m.lists ?? [])
    .filter((l) => l.majority)
    .reduce((s, l) => s + (l.seats ?? 0), 0);
  if (m.councilSeats && seats * 2 > m.councilSeats) m.majoritySeats = seats;
}

// ---------- Write ----------

const missing = Object.entries(out)
  .filter(([, m]) => !m.mayor)
  .map(([nis, m]) => `${nis} ${m.name}`);
if (missing.length) console.log(`No mayor found: ${missing.join(", ")}`);

writeFileSync(
  "src/lib/local/2024.json",
  JSON.stringify({ fetchedAt: new Date().toISOString(), municipalities: out }),
);
console.log(
  `done: ${Object.keys(out).length} municipalities, ${(JSON.stringify(out).length / 1024).toFixed(0)} KB`,
);
