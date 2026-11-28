/**
 * Fetches a photo and a short bio for every government member from Dutch Wikipedia and
 * bundles them into one file. Photos stay on Wikimedia Commons; the card links back to
 * the article for attribution. One batched request per 20 names, to stay within the
 * Wikimedia rate limits.
 *
 *   bun scripts/build-ministers.ts
 *
 * Output: src/lib/ministers.json
 */
import { writeFileSync } from "node:fs";
import { governments, type MinisterInfo } from "../src/lib/governments";

/** Article titles that differ from the name (disambiguation). */
const TITLES: Record<string, string> = {
  "Frank Vandenbroucke": "Frank Vandenbroucke (politicus)",
};

/**
 * Hand-picked photos, for when the article's lead image is a distant or busy shot that
 * does not work as a small round portrait. `file` swaps in another Wikimedia Commons
 * photo; `focus` zooms in on the face (percentages of the image, see MinisterInfo).
 * Checked by eye in November 2026.
 */
const PHOTOS: Record<
  string,
  { file?: string; focus?: NonNullable<MinisterInfo["focus"]> }
> = {
  "Matthias Diependaele": { file: "Matthias Diependaele (2023).jpg" },
  "Melissa Depraetere": {
    file: "Melissa DEPRAETERE EYCS 25Nov24 (cropped).jpg",
    focus: { x: 36, y: 22, zoom: 1.5 },
  },
  "Annick De Ridder": { file: "ADR Scheldekaaien (cropped).jpg" },
  "Jacqueline Galant": {
    file: "Jacqueline Galant - ANA (All Nippon Airways) inaugural flight to Brussels (22513700855) (cropped).jpg",
  },
  "Karine Lalieux": {
    file: "EU2024BE 240111 Karine Lalieux (53456185902) (cropped).jpg",
  },
  "Jo Brouns": { file: "Jo Brouns - Vlaams Minister (cropped).jpg" },
  "Adrien Dolimont": { focus: { x: 59, y: 30, zoom: 3.2 } },
  "Yves Coppieters": { focus: { x: 53, y: 32, zoom: 2 } },
  "Elke Van den Brandt": { focus: { x: 49, y: 27, zoom: 1.8 } },
};

type Page = {
  title: string;
  missing?: string;
  description?: string;
  extract?: string;
  thumbnail?: { source: string };
  pageprops?: { disambiguation?: string };
};

const UA = "formateur-build/1.0 (static site build)";
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function get(url: string): Promise<unknown> {
  for (let attempt = 0; attempt < 6; attempt++) {
    const res = await fetch(url, { headers: { "User-Agent": UA } });
    if (res.ok) return res.json();
    const wait = Number(res.headers.get("retry-after") ?? 0) * 1000 || 20_000;
    console.warn(`HTTP ${res.status}, retrying in ${wait / 1000}s`);
    await sleep(wait);
  }
  throw new Error(`Gave up on ${url}`);
}

const names = [
  ...new Set(
    Object.values(governments).flatMap((g) => g?.members.map((m) => m.name)),
  ),
].filter((x): x is string => Boolean(x));

const out: Record<string, MinisterInfo> = {};
for (let i = 0; i < names.length; i += 20) {
  const batch = names.slice(i, i + 20);
  const titles = batch.map((n) => TITLES[n] ?? n);
  const params = new URLSearchParams({
    action: "query",
    format: "json",
    formatversion: "2",
    redirects: "1",
    prop: "extracts|pageimages|description|pageprops",
    exintro: "1",
    explaintext: "1",
    exsentences: "2",
    exlimit: "20",
    piprop: "thumbnail",
    pithumbsize: "240",
    pilimit: "20",
    ppprop: "disambiguation",
    titles: titles.join("|"),
  });
  const data = (await get(`https://nl.wikipedia.org/w/api.php?${params}`)) as {
    query: {
      pages: Page[];
      redirects?: { from: string; to: string }[];
      normalized?: { from: string; to: string }[];
    };
  };
  const alias = new Map<string, string>();
  for (const r of [
    ...(data.query.normalized ?? []),
    ...(data.query.redirects ?? []),
  ])
    alias.set(r.from, r.to);
  const byTitle = new Map(data.query.pages.map((p) => [p.title, p]));

  batch.forEach((name, j) => {
    let t = titles[j];
    while (alias.has(t)) t = alias.get(t) as string;
    const p = byTitle.get(t);
    if (
      !p ||
      p.missing !== undefined ||
      p.pageprops?.disambiguation !== undefined
    ) {
      console.warn(
        `✗ ${name}: ${p ? "missing or disambiguation" : "not found"}`,
      );
      return;
    }
    out[name] = {
      description: p.description,
      bio: (p.extract ?? "").replace(/\s+/g, " ").trim(),
      photo: p.thumbnail?.source.split("?")[0],
      url: `https://nl.wikipedia.org/wiki/${encodeURIComponent(p.title.replaceAll(" ", "_"))}`,
    };
    console.log(`✓ ${name}${p.thumbnail ? "" : " (geen foto)"}`);
  });
  await sleep(2000);
}

// Swap in the hand-picked photos, at a larger size so a zoomed-in face stays sharp.
const fileOf = (name: string) => {
  const o = PHOTOS[name];
  if (o.file) return `File:${o.file}`;
  const m = out[name]?.photo?.match(/\/thumb\/\w\/\w\w\/([^/]+)\//);
  return m ? `File:${decodeURIComponent(m[1]).replaceAll("_", " ")}` : null;
};
const picked = Object.keys(PHOTOS).filter((n) => out[n] && fileOf(n));
const info = (await get(
  `https://commons.wikimedia.org/w/api.php?${new URLSearchParams({
    action: "query",
    format: "json",
    formatversion: "2",
    prop: "imageinfo",
    iiprop: "url",
    iiurlwidth: "480",
    titles: picked.map(fileOf).join("|"),
  })}`,
)) as {
  query: {
    pages: { title: string; imageinfo?: { thumburl: string }[] }[];
    normalized?: { from: string; to: string }[];
  };
};
const norm = new Map(info.query.normalized?.map((r) => [r.from, r.to]));
for (const name of picked) {
  const file = fileOf(name) as string;
  const page = info.query.pages.find(
    (p) => p.title === (norm.get(file) ?? file),
  );
  const url = page?.imageinfo?.[0]?.thumburl;
  if (!url) {
    console.warn(`✗ photo for ${name}: ${file} not found`);
    continue;
  }
  out[name].photo = url.split("?")[0];
  if (PHOTOS[name].focus) out[name].focus = PHOTOS[name].focus;
  console.log(`✓ photo for ${name}`);
}

writeFileSync("src/lib/ministers.json", `${JSON.stringify(out, null, 2)}\n`);
console.log(`${Object.keys(out).length}/${names.length} written`);
