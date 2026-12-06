/**
 * Who is on the Lab right now (`@lab/shared/presence`): the rules both sides share.
 *
 * Every open, visible tab of a Lab site sends a heartbeat to the Lab site's
 * `/api/presence` every {@link PRESENCE_INTERVAL_MS}. A tab counts as online until
 * {@link PRESENCE_TTL_MS} after its last heartbeat. The only thing sent is the site and a
 * random id for the tab, kept in sessionStorage: no cookie, nothing about the person.
 */
import { type LabSite, labSites } from "./lab-urls";

/** How often an open tab says it is still there. */
export const PRESENCE_INTERVAL_MS = 30_000;

/** How long after its last heartbeat a tab still counts: two missed beats and it's gone. */
export const PRESENCE_TTL_MS = 75_000;

export type Heartbeat = {
  site: LabSite;
  /** Random per tab; not tied to a person. */
  id: string;
  /** The tab was hidden or closed: stop counting it right away. */
  leave: boolean;
};

export type OnlineCount = {
  total: number;
  sites: Partial<Record<LabSite, number>>;
};

const ID_PATTERN = /^[a-z0-9-]{8,40}$/;

function isLabSite(value: unknown): value is LabSite {
  return typeof value === "string" && Object.hasOwn(labSites, value);
}

/** A heartbeat from an untrusted request body, or null when it isn't one. */
export function parseHeartbeat(body: unknown): Heartbeat | null {
  if (typeof body !== "object" || body === null) return null;
  const { site, id, leave } = body as Record<string, unknown>;
  if (!isLabSite(site)) return null;
  if (typeof id !== "string" || !ID_PATTERN.test(id)) return null;
  return { site, id, leave: leave === true };
}

/** The key a tab is stored under: `formateur:<id>`. */
export function presenceMember({ site, id }: Pick<Heartbeat, "site" | "id">) {
  return `${site}:${id}`;
}

/** Counts the stored tabs per site. Members that aren't `site:id` are skipped. */
export function countOnline(members: readonly string[]): OnlineCount {
  const sites: Partial<Record<LabSite, number>> = {};
  let total = 0;
  for (const member of members) {
    const site = member.slice(0, member.indexOf(":"));
    if (!isLabSite(site)) continue;
    sites[site] = (sites[site] ?? 0) + 1;
    total++;
  }
  return { total, sites };
}

/** Whether a request from `origin` may send heartbeats: a Lab site, or localhost in dev. */
export function isLabOrigin(origin: string | null, dev: boolean): boolean {
  if (!origin) return false;
  let url: URL;
  try {
    url = new URL(origin);
  } catch {
    return false;
  }
  if (dev && url.hostname === "localhost") return true;
  return (
    url.protocol === "https:" &&
    Object.values(labSites).some((s) => s.host === url.hostname)
  );
}
