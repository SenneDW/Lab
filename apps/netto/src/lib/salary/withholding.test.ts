import { describe, expect, it } from "vitest";
import { RATES_2026, WITHHOLDING_JAN_2026 } from "./rates-2026";
import { scaleTax, withholdingTax } from "./withholding";

const nov = RATES_2026.withholding;
const none = { workBonusA: 0, workBonusB: 0 };

// Worked examples published by Securex, recomputed from the official formula.
describe("withholdingTax (Securex examples)", () => {
  it("Sophie: single parent, 1 child (October vs November rules)", () => {
    const input = {
      taxable: 2781.76,
      household: "alleen",
      children: 1,
      ...none,
    } as const;
    expect(withholdingTax(input, WITHHOLDING_JAN_2026).withholding).toBe(397.6);
    expect(withholdingTax(input, nov).withholding).toBe(383.13);
  });

  it("Thomas: partner without income, 4 children, quotient capped", () => {
    const input = {
      taxable: 4346.5,
      household: "eenInkomen",
      children: 4,
      ...none,
    } as const;
    expect(withholdingTax(input, WITHHOLDING_JAN_2026).withholding).toBe(
      115.35,
    );
    expect(withholdingTax(input, nov).withholding).toBe(145.25);
  });

  it("Petra: partner without income, 1 child (January rules)", () => {
    const input = {
      taxable: 3477.2,
      household: "eenInkomen",
      children: 1,
      ...none,
    } as const;
    expect(withholdingTax(input, WITHHOLDING_JAN_2026).withholding).toBe(
      355.18,
    );
  });

  it("Peter: partner with income, fiscal work bonus on part A (January rules)", () => {
    const r = withholdingTax(
      {
        taxable: 2549.21,
        household: "tweeInkomens",
        children: 0,
        workBonusA: 115.17,
        workBonusB: 0,
      },
      WITHHOLDING_JAN_2026,
    );
    expect(r.beforeWorkBonus).toBe(402.07);
    expect(r.withholding).toBe(363.9);
  });
});

describe("withholdingTax", () => {
  it("never goes below zero", () => {
    const r = withholdingTax(
      { taxable: 1200, household: "alleen", children: 3, ...none },
      nov,
    );
    expect(r.withholding).toBe(0);
  });

  it("applies the scale bracket by bracket", () => {
    expect(scaleTax(16710, nov.scale)).toBe(4469.93);
    expect(scaleTax(29500, nov.scale)).toBe(9944.05);
    expect(scaleTax(51050, nov.scale)).toBe(20320.38);
  });
});
