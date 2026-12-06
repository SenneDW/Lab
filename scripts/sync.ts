/**
 * Copies each project's README images into the Lab site. Run from the repo root:
 *
 *   bun scripts/sync.ts          copy what changed
 *   bun scripts/sync.ts --check  only report what is out of date (exit 1 if anything is)
 *
 * apps/<project>/docs (hero + screenshots) → apps/site/public/projecten/<slug>/. Next.js only
 * serves files from the site's own public/ folder, so these are real, committed copies.
 * A project in its own repo (no `folder`, such as Lutgarden) is skipped: its images are put in
 * public/projecten/<slug>/ by hand, and this script only checks that they are there.
 * Shared code doesn't need syncing: it is the @lab/shared workspace package.
 */
import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { projects } from "../apps/site/src/lib/projects";

const root = join(import.meta.dir, "..");
const check = process.argv.includes("--check");

let stale = 0;
let missing = 0;

const pairs: { from: string; to: string }[] = [];
for (const p of projects) {
  const out = join(root, "apps", "site", "public", "projecten", p.slug);
  if (!p.folder) {
    for (const file of ["hero.svg", ...p.screenshots.map((s) => s.file)]) {
      if (existsSync(join(out, file))) continue;
      console.warn(`ontbreekt: ${relative(root, join(out, file))}`);
      missing++;
    }
    console.log(`overgeslagen: ${p.slug} (eigen repo, beelden staan al in de site)`);
    continue;
  }
  const docs = join(root, p.folder, "docs");
  for (const file of ["hero.svg", ...p.screenshots.map((s) => join("screenshots", s.file))]) {
    pairs.push({ from: join(docs, file), to: join(out, file.replace(/^screenshots[\\/]/, "")) });
  }
}

const same = (a: string, b: string) =>
  existsSync(b) && readFileSync(a).equals(readFileSync(b));

for (const { from, to } of pairs) {
  if (!existsSync(from)) {
    console.warn(`ontbreekt: ${relative(root, from)}`);
    missing++;
    continue;
  }
  if (same(from, to)) continue;
  stale++;
  if (check) {
    console.log(`verouderd: ${relative(root, to)}`);
  } else {
    mkdirSync(dirname(to), { recursive: true });
    copyFileSync(from, to);
    console.log(`bijgewerkt: ${relative(root, to)}`);
  }
}

console.log(
  stale === 0
    ? "Alles is up-to-date."
    : check
      ? `${stale} bestand(en) verouderd. Draai: bun scripts/sync.ts`
      : `${stale} bestand(en) bijgewerkt.`,
);
if (missing > 0 || (check && stale > 0)) process.exit(1);
