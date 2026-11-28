import { describe, expect, it } from "vitest";
import { evaluate, majorityOf, minimalCoalitions, sameSet } from "./coalition";
import { parliamentOrder, parliaments } from "./elections";
import { results } from "./results";

describe("election data", () => {
  it.each(parliamentOrder)("%s: seats add up to the total", (id) => {
    const p = parliaments[id];
    expect(p.results.reduce((s, r) => s + r.seats, 0)).toBe(p.total);
    if (p.groups) {
      for (const [group, g] of Object.entries(p.groups)) {
        const sum = p.results
          .filter((r) => r.group === group)
          .reduce((s, r) => s + r.seats, 0);
        expect(sum).toBe(g.total);
      }
    }
  });
});

describe("seats match the official results (IBZ)", () => {
  it.each(parliamentOrder)("%s", (id) => {
    const official = Object.fromEntries(
      results[id].lists.filter((l) => l.seats > 0).map((l) => [l.p, l.seats]),
    );
    const ours: Record<string, number> = {};
    for (const r of parliaments[id].results) {
      ours[r.party] = (ours[r.party] ?? 0) + r.seats;
    }
    expect(ours).toEqual(official);
  });
});

describe("majorityOf", () => {
  it("is more than half", () => {
    expect(majorityOf(150)).toBe(76);
    expect(majorityOf(124)).toBe(63);
    expect(majorityOf(75)).toBe(38);
    expect(majorityOf(89)).toBe(45);
  });
});

describe("evaluate", () => {
  it("Arizona has 82 of 150 seats", () => {
    const r = evaluate(
      parliaments.kamer,
      new Set(["nva", "mr", "engages", "vooruit", "cdv"]),
    );
    expect(r.seats).toBe(82);
    expect(r.ok).toBe(true);
  });

  it("Vivaldi has exactly 76", () => {
    const r = evaluate(
      parliaments.kamer,
      new Set(["ps", "mr", "ecolo", "openvld", "vooruit", "cdv", "groen"]),
    );
    expect(r.seats).toBe(76);
    expect(r.ok).toBe(true);
  });

  it("Brussels needs a majority in both language groups", () => {
    // 20+16+15 = 51 of 89 overall, but no Dutch-speaking party.
    const r = evaluate(
      parliaments.brussels,
      new Set(["mr:fr", "ps:fr", "ptb:fr"]),
    );
    expect(r.seats).toBe(51);
    expect(r.short).toBe(0);
    expect(r.ok).toBe(false);
    expect(r.groups.find((g) => g.group === "nl")?.ok).toBe(false);
  });

  it("every preset reaches a majority (except historic ones)", () => {
    for (const id of parliamentOrder) {
      const p = parliaments[id];
      for (const preset of p.presets.filter((x) => x.actual)) {
        expect(evaluate(p, new Set(preset.parties)).ok).toBe(true);
      }
    }
  });
});

describe("minimalCoalitions", () => {
  it("finds the Flemish government among the smallest coalitions", () => {
    const list = minimalCoalitions(parliaments.vlaams, { exclude: ["vb"] });
    expect(list.some((s) => sameSet(s.lists, ["nva", "vooruit", "cdv"]))).toBe(
      true,
    );
    // Every suggestion really is minimal.
    for (const s of list) {
      for (const id of s.lists) {
        const without = new Set(s.lists.filter((x) => x !== id));
        expect(evaluate(parliaments.vlaams, without).ok).toBe(false);
      }
    }
  });

  it("leaves out excluded parties", () => {
    const list = minimalCoalitions(parliaments.kamer, { exclude: ["vb"] });
    expect(list.every((s) => !s.lists.includes("vb"))).toBe(true);
    expect(list.length).toBeGreaterThan(0);
  });
});
