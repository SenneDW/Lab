import { describe, expect, it } from "vitest";
import { RATES_2026 } from "./rates-2026";
import { personalSocial } from "./social";

const rates = RATES_2026.social;

describe("personalSocial", () => {
  it("charges 13,07 % without work bonus above the thresholds", () => {
    const r = personalSocial(3500, "bediende", rates);
    expect(r.contribution).toBe(457.45);
    expect(r.workBonus).toBe(0);
    expect(r.rsz).toBe(457.45);
  });

  it("phases out part A between the thresholds (bediende)", () => {
    const r = personalSocial(3000, "bediende", rates);
    expect(r.workBonusA).toBe(110.54);
    expect(r.workBonusB).toBe(0);
    expect(r.rsz).toBe(281.56);
  });

  it("never reduces RSZ below zero at low wages", () => {
    const r = personalSocial(2000, "bediende", rates);
    expect(r.workBonusA).toBe(127.54);
    expect(r.workBonusB).toBe(133.86);
    expect(r.workBonus).toBe(r.contribution);
    expect(r.rsz).toBe(0);
  });

  it("computes RSZ on 108 % for arbeiders", () => {
    const r = personalSocial(4000, "arbeider", rates);
    expect(r.base).toBe(4320);
    expect(r.rsz).toBe(564.62);
  });

  it("gives no work bonus without a wage", () => {
    expect(personalSocial(0, "bediende", rates).workBonus).toBe(0);
  });
});
