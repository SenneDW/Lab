/**
 * Addresses of every site in the Lab (`@lab/shared/lab-urls`).
 *
 * In `next dev` the links between apps point to localhost, so you can click from one app to
 * another without leaving your machine. Each app's `dev` script uses the port listed here.
 * Canonical URLs, metadata and Open Graph images keep the live address: use `liveUrl` there.
 */

// The shared package has no Node types; Next inlines this value at build time.
declare const process: { env: { NODE_ENV?: string } };

export const labSites = {
  lab: { host: "lab.sennedewever.be", port: 3000 },
  formateur: { host: "formateur.sennedewever.be", port: 3001 },
  hypotheur: { host: "hypotheur.sennedewever.be", port: 3002 },
  // In its own repo, on its own domain (homepage and app on one address); 3004 is its `bun dev` port.
  eetfestijn: { host: "eetfestijn.app", port: 3004 },
  // The card game lives in its own repo; 5180 is its Vite dev server.
  lutgarden: { host: "lutgarden.sennedewever.be", port: 5180 },
} as const;

export type LabSite = keyof typeof labSites;

/** The live address, e.g. `https://formateur.sennedewever.be`. */
export function liveUrl(site: LabSite): string {
  return `https://${labSites[site].host}`;
}

/** Where a link to `site` should go: localhost in development, the live address otherwise. */
export function labUrl(
  site: LabSite,
  dev = process.env.NODE_ENV === "development",
): string {
  return dev ? `http://localhost:${labSites[site].port}` : liveUrl(site);
}
