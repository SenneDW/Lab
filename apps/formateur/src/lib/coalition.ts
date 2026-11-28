import type { Group, Parliament, PartyId, Seat } from "./elections";

/** Smallest number of seats that is more than half. */
export const majorityOf = (total: number) => Math.floor(total / 2) + 1;

const key = (s: Seat) => (s.group ? `${s.party}:${s.group}` : s.party);

/** One selectable list: a party, and in Brussels also its language group. */
export const listId = key;

export type GroupCheck = {
  group: Group;
  name: string;
  seats: number;
  total: number;
  needed: number;
  ok: boolean;
};

export type CoalitionResult = {
  seats: number;
  total: number;
  needed: number;
  /** Seats short of a majority (0 when there is one). */
  short: number;
  /** Majority in the parliament and, in Brussels, in both language groups. */
  ok: boolean;
  groups: GroupCheck[];
};

export function evaluate(
  parliament: Parliament,
  selected: ReadonlySet<string>,
): CoalitionResult {
  const chosen = parliament.results.filter((s) => selected.has(key(s)));
  const seats = chosen.reduce((sum, s) => sum + s.seats, 0);
  const needed = majorityOf(parliament.total);
  const groups: GroupCheck[] = parliament.groups
    ? (
        Object.entries(parliament.groups) as [
          Group,
          { name: string; total: number },
        ][]
      ).map(([group, g]) => {
        const groupSeats = chosen
          .filter((s) => s.group === group)
          .reduce((sum, s) => sum + s.seats, 0);
        const groupNeeded = majorityOf(g.total);
        return {
          group,
          name: g.name,
          seats: groupSeats,
          total: g.total,
          needed: groupNeeded,
          ok: groupSeats >= groupNeeded,
        };
      })
    : [];
  return {
    seats,
    total: parliament.total,
    needed,
    short: Math.max(0, needed - seats),
    ok: seats >= needed && groups.every((g) => g.ok),
    groups,
  };
}

export type Suggestion = { lists: string[]; seats: number };

/**
 * Every minimal winning coalition: it has a majority (in Brussels also in both language
 * groups), and dropping any one party loses it. Sorted by fewest parties, then fewest seats.
 */
export function minimalCoalitions(
  parliament: Parliament,
  { exclude = [] as PartyId[], maxParties = 6 } = {},
): Suggestion[] {
  const lists = parliament.results.filter((s) => !exclude.includes(s.party));
  const ids = lists.map(key);
  const out: Suggestion[] = [];
  for (let mask = 1; mask < 1 << lists.length; mask++) {
    const chosen = ids.filter((_, i) => mask & (1 << i));
    if (chosen.length > maxParties) continue;
    const set = new Set(chosen);
    const result = evaluate(parliament, set);
    if (!result.ok) continue;
    const minimal = chosen.every((id) => {
      const without = new Set(set);
      without.delete(id);
      return !evaluate(parliament, without).ok;
    });
    if (minimal) out.push({ lists: chosen, seats: result.seats });
  }
  return out.sort(
    (a, b) => a.lists.length - b.lists.length || a.seats - b.seats,
  );
}

/** Seats of a list, by its id. */
export const seatsOf = (parliament: Parliament, id: string) =>
  parliament.results.find((s) => key(s) === id)?.seats ?? 0;

/** Same set of lists, in any order. */
export const sameSet = (a: Iterable<string>, b: Iterable<string>) => {
  const sa = new Set(a);
  const sb = new Set(b);
  return sa.size === sb.size && [...sa].every((x) => sb.has(x));
};
