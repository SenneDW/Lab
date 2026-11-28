import { describe, expect, it } from "vitest";
import { bestMix, compareOptions } from "./compare";
import { DEFAULT_INPUT } from "./input";
import { RATES_2026 } from "./rates-2026";

describe("compareOptions", () => {
  it("turns € 100 of employer budget into a smaller net raise", () => {
    const [raise] = compareOptions(DEFAULT_INPUT, RATES_2026, 100);
    expect(raise.grossRaise).toBe(80);
    expect(raise.net).toBeGreaterThan(30);
    expect(raise.net).toBeLessThan(40);
  });

  it("gives meal vouchers nearly euro for euro, up to 20 a month", () => {
    const [, meal] = compareOptions(DEFAULT_INPUT, RATES_2026, 100);
    expect(meal.vouchers).toBe(11);
    expect(meal.net).toBe(98.01);
    const [, big] = compareOptions(DEFAULT_INPUT, RATES_2026, 500);
    expect(big.vouchers).toBe(20);
    expect(big.capped).toBe(true);
  });

  it("has no room for meal vouchers if you already get them", () => {
    const [, meal] = compareOptions(
      { ...DEFAULT_INPUT, mealVoucherDays: 20 },
      RATES_2026,
      100,
    );
    expect(meal.net).toBe(0);
  });

  it("caps eco vouchers at € 250 a year", () => {
    const [, , eco] = compareOptions(DEFAULT_INPUT, RATES_2026, 100);
    expect(eco.net).toBe(20.83);
    expect(eco.capped).toBe(true);
  });
});

describe("bestMix", () => {
  it("beats a plain raise", () => {
    const [raise] = compareOptions(DEFAULT_INPUT, RATES_2026, 300);
    const mix = bestMix(DEFAULT_INPUT, RATES_2026, 300);
    expect(mix.net).toBeGreaterThan(raise.net);
    expect(mix.mealVouchers + mix.ecoVouchers).toBeLessThanOrEqual(300);
  });
});
