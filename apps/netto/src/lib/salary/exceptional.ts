/**
 * Withholding on holiday pay and the year-end bonus: a flat percentage chosen by
 * the annual taxable income, with a reduction for dependent children.
 */
import { round2 } from "./social";

export interface ExceptionalBracket {
  /** Up to and including this annual taxable income. */
  upTo: number;
  holidayPay: number;
  bonus: number;
}

export interface ExceptionalRates {
  brackets: readonly ExceptionalBracket[];
  /** Index = children: reduction of the percentage, and the income up to which it applies. */
  childReduction: readonly { share: number; upTo: number }[];
}

export function exceptionalRate(
  kind: "holidayPay" | "bonus",
  annualTaxable: number,
  children: number,
  rates: ExceptionalRates,
): number {
  const bracket =
    rates.brackets.find((b) => annualTaxable <= b.upTo) ??
    rates.brackets[rates.brackets.length - 1];
  let rate = bracket[kind];
  if (children > 0) {
    const table = rates.childReduction;
    const row = table[Math.min(children, table.length - 1)];
    if (annualTaxable <= row.upTo) rate *= 1 - row.share;
  }
  return rate;
}

/** Withholding on an exceptional payment, rounded to the cent. */
export const exceptionalTax = (amount: number, rate: number) =>
  round2(amount * rate);
