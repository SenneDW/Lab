import { describe, expect, it } from "vitest";
import { evaluate, minimalCoalitions, sameSet } from "./coalition";
import { parliaments } from "./elections";
import { chamberPoll, polledChamber } from "./polls";

describe("Chamber poll", () => {
  it("projects all 150 seats, each party once", () => {
    const sum = chamberPoll.seats.reduce((s, r) => s + r.seats, 0);
    expect(sum).toBe(parliaments.kamer.total);
    const ids = chamberPoll.seats.map((s) => s.party);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("leaves Arizona at 72 seats, 4 short", () => {
    const r = evaluate(
      polledChamber,
      new Set(["nva", "mr", "engages", "vooruit", "cdv"]),
    );
    expect(r.seats).toBe(72);
    expect(r.short).toBe(4);
    expect(r.ok).toBe(false);
  });

  it("finds Arizona plus Groen among the six-party majorities", () => {
    const list = minimalCoalitions(polledChamber, {
      exclude: polledChamber.cordon,
      maxParties: 6,
    });
    const lists = ["nva", "mr", "engages", "vooruit", "cdv", "groen"];
    expect(list.find((s) => sameSet(s.lists, lists))?.seats).toBe(76);
  });
});
