import { describe, expect, it } from "vitest";
import { DEFAULT_INPUT, parseInput, serializeInput } from "./input";
import { monthly } from "./net";
import { convertRaise, raiseReport } from "./raise";
import { RATES_2026 } from "./rates-2026";

const r = RATES_2026;

describe("raiseReport", () => {
  it("adds up: kept + RSZ + withholding + BBSZ = the gross raise", () => {
    const rep = raiseReport({ ...DEFAULT_INPUT, raise: 150 }, r);
    expect(rep.grossRaise).toBe(150);
    expect(rep.kept + rep.rsz + rep.withholding + rep.bbsz).toBeCloseTo(150, 2);
    expect(rep.netAfter - rep.netBefore).toBeCloseTo(rep.kept, 2);
  });

  it("converts a percentage of the current gross", () => {
    const rep = raiseReport(
      { ...DEFAULT_INPUT, gross: 3000, raise: 2, raiseMode: "pct" },
      r,
    );
    expect(rep.grossRaise).toBe(60);
    expect(rep.grossAfter).toBe(3060);
  });

  it("shows the work bonus you lose in the salary trap", () => {
    const rep = raiseReport({ ...DEFAULT_INPUT, gross: 2800, raise: 100 }, r);
    expect(rep.workBonusLost).toBeGreaterThan(20);
    expect(rep.share).toBeLessThan(0.3);
  });

  it("counts holiday pay and the year-end bonus in the yearly gain", () => {
    const rep = raiseReport({ ...DEFAULT_INPUT, raise: 100 }, r);
    expect(rep.keptPerYear).toBeGreaterThan(rep.kept * 12);
    // 12 months + 13th month + 92 % double holiday pay
    expect(rep.grossPerYear).toBe(1392);
    expect(
      raiseReport({ ...DEFAULT_INPUT, raise: 100, status: "arbeider" }, r)
        .grossPerYear,
    ).toBe(1300);
    expect(rep.employerCostPerYear).toBeGreaterThan(100 * 13);
  });

  it("is zero for no raise", () => {
    const rep = raiseReport({ ...DEFAULT_INPUT, raise: 0 }, r);
    expect(rep.kept).toBe(0);
    expect(rep.share).toBe(0);
  });

  it("leaves the current salary itself unchanged", () => {
    const input = { ...DEFAULT_INPUT, raise: 500 };
    expect(raiseReport(input, r).netBefore).toBe(monthly(input, r).net);
  });
});

describe("raise in the URL", () => {
  it("keeps euro and percent raises", () => {
    const eur = { ...DEFAULT_INPUT, raise: 250 };
    expect(parseInput(serializeInput(eur))).toEqual(eur);
    const pct = { ...DEFAULT_INPUT, raise: 3, raiseMode: "pct" as const };
    expect(serializeInput(pct).get("rm")).toBe("p");
    expect(parseInput(serializeInput(pct))).toEqual(pct);
  });
});

describe("convertRaise", () => {
  it("turns an amount into the same percentage, and back", () => {
    const eur = { ...DEFAULT_INPUT, gross: 3000, raise: 150 };
    expect(convertRaise(eur, "pct")).toBe(5);
    const pct = { ...eur, raise: 5, raiseMode: "pct" as const };
    expect(convertRaise(pct, "eur")).toBe(150);
  });

  it("rounds to two decimals for a percent and whole euros", () => {
    const eur = { ...DEFAULT_INPUT, gross: 2964, raise: 150 };
    expect(convertRaise(eur, "pct")).toBe(5.06);
    const pct = { ...eur, raise: 3, raiseMode: "pct" as const };
    expect(convertRaise(pct, "eur")).toBe(89);
  });

  it("keeps the value when the mode doesn't change", () => {
    expect(convertRaise({ ...DEFAULT_INPUT, raise: 120 }, "eur")).toBe(120);
  });
});
