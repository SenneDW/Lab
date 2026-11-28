import { describe, expect, it } from "vitest";
import { bbsz } from "./bbsz";
import { RATES_2026 } from "./rates-2026";

const rates = RATES_2026.bbsz;

describe("bbsz", () => {
  it("is zero below the first threshold", () => {
    expect(bbsz(1900, "alleen", rates)).toBe(0);
    expect(bbsz(1000, "tweeInkomens", rates)).toBe(0);
  });

  it("charges a flat € 5,15 for low two-income households", () => {
    expect(bbsz(1500, "tweeInkomens", rates)).toBe(5.15);
  });

  it("follows the single scale", () => {
    expect(bbsz(3500, "alleen", rates)).toBe(24.74);
    expect(bbsz(3737, "alleen", rates)).toBe(27.35);
    expect(bbsz(6038.82, "alleen", rates)).toBe(60.94);
  });

  it("caps per household type", () => {
    expect(bbsz(20000, "alleen", rates)).toBe(60.94);
    expect(bbsz(20000, "tweeInkomens", rates)).toBe(51.64);
    expect(bbsz(20000, "eenInkomen", rates)).toBe(60.94);
  });
});
