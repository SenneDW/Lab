/**
 * Keeps the hub and its projects in step. Run from the hub root:
 *
 *   bun scripts/sync.ts          copy shared files and project images
 *   bun scripts/sync.ts --check  only report what is out of date (exit 1 if anything is)
 *
 * 1. shared/ → every project (and the Lab site). Each project deploys on its own on
 *    Vercel, so these are real copies, not symlinks: a symlink pointing outside a repo
 *    breaks its build. Edit the file in shared/, run this, commit in each project.
 * 2. <project>/docs → site/public/projecten/<slug>/ (hero + screenshots), so the Lab
 *    site builds without the submodules being checked out.
 * 3. <project>/lab-docs → the hub's docs/ folder, a link (a junction on Windows, no admin
 *    needed), so every project sees the same rules. The link is gitignored in each project:
 *    it only exists on a machine that has the hub, and Vercel never needs it.
 */
import {
  copyFileSync,
  existsSync,
  lstatSync,
  mkdirSync,
  readFileSync,
  symlinkSync,
} from "node:fs";
import { dirname, join, relative } from "node:path";
import { projects } from "../site/src/lib/projects";

const root = join(import.meta.dir, "..");
const check = process.argv.includes("--check");

/** Files in shared/ and where they go inside each app. `projectsOnly`: skip the Lab site. */
const SHARED: { file: string; to: string; projectsOnly?: boolean }[] = [
  { file: "theme-store.ts", to: "src/lib/theme-store.ts" },
  { file: "theme-store.test.ts", to: "src/lib/theme-store.test.ts" },
  { file: "lab-link.tsx", to: "src/components/lab-link.tsx", projectsOnly: true },
];

const apps = [...projects.map((p) => p.folder), "site"];

const pairs: { from: string; to: string }[] = [];
for (const app of apps) {
  for (const s of SHARED) {
    if (s.projectsOnly && app === "site") continue;
    pairs.push({ from: join(root, "shared", s.file), to: join(root, app, s.to) });
  }
}
for (const p of projects) {
  const docs = join(root, p.folder, "docs");
  const out = join(root, "site", "public", "projecten", p.slug);
  for (const file of ["hero.svg", ...p.screenshots.map((s) => join("screenshots", s.file))]) {
    pairs.push({ from: join(docs, file), to: join(out, file.replace(/^screenshots[\\/]/, "")) });
  }
}

const same = (a: string, b: string) =>
  existsSync(b) && readFileSync(a).equals(readFileSync(b));

let stale = 0;
let missing = 0;
for (const { from, to } of pairs) {
  if (!existsSync(from)) {
    console.warn(`ontbreekt: ${relative(root, from)} (submodule niet uitgecheckt?)`);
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

const docs = join(root, "docs");
for (const p of projects) {
  const link = join(root, p.folder, "lab-docs");
  if (!existsSync(join(root, p.folder))) continue;
  let present = false;
  try {
    present = lstatSync(link).isSymbolicLink() || existsSync(link);
  } catch {}
  if (present) continue;
  stale++;
  if (check) {
    console.log(`geen koppeling: ${relative(root, link)}`);
  } else {
    symlinkSync(docs, link, "junction");
    console.log(`gekoppeld: ${relative(root, link)} → docs`);
  }
}

console.log(
  stale === 0
    ? "Alles is up-to-date."
    : check
      ? `${stale} bestand(en) verouderd. Draai: bun scripts/sync.ts`
      : `${stale} bestand(en) bijgewerkt. Vergeet niet te committen in de projecten die veranderd zijn.`,
);
if (missing > 0 || (check && stale > 0)) process.exit(1);
