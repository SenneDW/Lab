import { describe, expect, it } from "vitest";
import { DEFAULT_INPUT } from "./input";
import { curve, monthly, raiseEffect, yearly } from "./net";
import { RATES_2026 } from "./rates-2026";

const r = RATES_2026;

describe("monthly", () => {
  it("computes a single bediende at € 3.500", () => {
    const m = monthly(DEFAULT_INPUT, r);
    expect(m.rsz).toBe(457.45);
    expect(m.taxable).toBe(3042.55);
    expect(m.withholding).toBe(608.94);
    expect(m.bbsz).toBe(24.74);
    expect(m.net).toBe(2408.87);
  });

  it("deducts your own part of the meal vouchers", () => {
    const m = monthly({ ...DEFAULT_INPUT, mealVoucherDays: 20 }, r);
    expect(m.mealVoucherOwn).toBe(21.8);
    expect(m.net).toBe(2387.07);
    expect(m.mealVoucherValue).toBe(200);
  });

  it("returns zero for zero gross", () => {
    expect(
      monthly({ ...DEFAULT_INPUT, gross: 0, mealVoucherDays: 20 }, r).net,
    ).toBe(0);
  });

  it("net never falls when gross rises", () => {
    for (const status of ["bediende", "arbeider"] as const)
      for (const household of [
        "alleen",
        "tweeInkomens",
        "eenInkomen",
      ] as const) {
        let previous = -1;
        for (let gross = 0; gross <= 10000; gross += 10) {
          const net = monthly(
            { ...DEFAULT_INPUT, gross, status, household },
            r,
          ).net;
          expect(net).toBeGreaterThanOrEqual(previous - 0.01);
          previous = net;
        }
      }
  });
});

describe("curve and raise", () => {
  it("shows the salary trap where the work bonus phases out", () => {
    const points = curve(DEFAULT_INPUT, r);
    const inTrap = points.find((p) => p.gross === 2500);
    const above = points.find((p) => p.gross === 4500);
    expect(inTrap && above && inTrap.kept < above.kept).toBe(true);
  });

  it("keeps roughly half of a raise at € 3.500", () => {
    const e = raiseEffect(DEFAULT_INPUT, r, 100);
    expect(e.share).toBeGreaterThan(0.4);
    expect(e.share).toBeLessThan(0.55);
  });
});

describe("yearly", () => {
  it("adds holiday pay and a 13th month for bedienden", () => {
    const y = yearly(DEFAULT_INPUT, r);
    expect(y.holidayPay?.gross).toBe(3220);
    expect(y.yearEndBonus.gross).toBe(3500);
    expect(y.total).toBeGreaterThan(y.salaries + 3000);
  });

  it("leaves holiday pay out for arbeiders (paid by a holiday fund)", () => {
    expect(
      yearly({ ...DEFAULT_INPUT, status: "arbeider" }, r).holidayPay,
    ).toBeNull();
  });
});

describe("missing fields", () => {
  it("treats amounts missing from older saved input as 0 instead of NaN", () => {
    const { companyCar: _car, allowances: _allow, ...old } = DEFAULT_INPUT;
    const input = { ...old, gross: 2950 } as typeof DEFAULT_INPUT;
    const full = monthly({ ...DEFAULT_INPUT, gross: 2950 }, RATES_2026);
    expect(monthly(input, RATES_2026).net).toBe(full.net);
    expect(Number.isFinite(raiseEffect(input, RATES_2026, 100).kept)).toBe(
      true,
    );
  });
});
