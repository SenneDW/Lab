import { describe, expect, it } from "vitest";
import { DEFAULT_INPUT, parseInput, serializeInput } from "./input";
import { monthly } from "./net";
import { RATES_2026, type Rates, WITHHOLDING_JAN_2026 } from "./rates-2026";

/**
 * A real payslip (July or August 2026): bediende, single, € 2.964 gross, 15 meal
 * vouchers, a company car (€ 138,90 benefit in kind) and € 250 tax-free allowances.
 * Its work bonus only matches the July–August table, so these rates use that one.
 */
const julyAugust: Rates = {
  ...RATES_2026,
  social: {
    ...RATES_2026.social,
    workBonus: {
      ...RATES_2026.social.workBonus,
      bediende: {
        ...RATES_2026.social.workBonus.bediende,
        a: { threshold: 2937.93, max: 127.54, coefficient: 0.3196 },
      },
    },
  },
  withholding: {
    ...WITHHOLDING_JAN_2026,
    fiscalWorkBonus: { a: 0.3314, b: 0.63 },
  },
};

const input = {
  ...DEFAULT_INPUT,
  gross: 2964,
  mealVoucherDays: 15,
  companyCar: 138.9,
  allowances: 250,
};

describe("real payslip, July–August 2026", () => {
  const m = monthly(input, julyAugust);

  it("matches the payslip line by line", () => {
    expect(m.workBonus).toBe(119.21);
    expect(m.fiscalWorkBonus).toBe(39.51);
    expect(m.bbsz).toBe(18.84);
    expect(m.mealVoucherOwn).toBe(16.35);
    // The payslip rounds RSZ to 387,40 (taxable 2.695,81): one cent.
    expect(m.rszContribution).toBeCloseTo(387.4, 1);
    expect(m.taxable).toBeCloseTo(2695.81, 1);
  });

  it("taxes the company car with the pay", () => {
    // The official formula on 2.695,82 + 138,90. The payslip withholds 506,41:
    // € 17,86 less, likely a reduction not visible on it (e.g. 30 % of a personal
    // group insurance contribution).
    expect(m.withholdingBeforeBonus).toBe(524.27);
  });

  it("adds the allowances to what lands on your account", () => {
    expect(m.net).toBe(Math.round((m.salaryNet + 250) * 100) / 100);
  });
});

describe("company car and allowances", () => {
  it("costs you only the tax on the car's value", () => {
    const without = monthly({ ...input, companyCar: 0 }, RATES_2026);
    const withCar = monthly(input, RATES_2026);
    const extraTax = withCar.withholding - without.withholding;
    expect(extraTax).toBeGreaterThan(50);
    expect(withCar.net).toBeCloseTo(without.net - extraTax, 2);
  });

  it("passes allowances through untaxed", () => {
    const a = monthly({ ...input, allowances: 0 }, RATES_2026);
    const b = monthly(input, RATES_2026);
    expect(b.withholding).toBe(a.withholding);
    expect(b.net - a.net).toBeCloseTo(250, 2);
  });

  it("travels in the URL", () => {
    const params = serializeInput(input);
    expect(params.get("v")).toBe("138.9");
    expect(params.get("o")).toBe("250");
    expect(parseInput(params)).toEqual(input);
  });
});
