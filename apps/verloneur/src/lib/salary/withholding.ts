/**
 * Monthly professional withholding tax (bedrijfsvoorheffing) on normal pay:
 * the FOD Financiën key formula (Bijlage III KB/WIB 92). Pure functions,
 * rates come in as data, see rates-2026.ts.
 */
import type { Household } from "./input";
import { round2 } from "./social";

export interface Bracket {
  /** Lower bound of the bracket (taxable net annual income). */
  from: number;
  rate: number;
}

export interface WithholdingRates {
  /** Flat-rate professional costs: share of income, up to a maximum. */
  costs: { rate: number; max: number };
  /** Progressive scale on the taxable net annual income. */
  scale: readonly Bracket[];
  /** Tax on the tax-free amount, deducted once (or twice with the marriage quotient). */
  taxFreeReduction: number;
  /** Marriage quotient: share attributed to a partner without income, up to a maximum. */
  quotient: { rate: number; max: number };
  /** Annual reduction by number of dependent children (index = children). */
  children: readonly number[];
  /** Per child beyond the table. */
  childExtra: number;
  /** Single parent with dependent children. */
  singleParent: number;
  /** Fiscal work bonus: share of the social work bonus parts A and B. */
  fiscalWorkBonus: { a: number; b: number };
}

/**
 * Tax from the progressive scale. Like the official table, every bracket's tax is
 * rounded to the cent (4.469,93 at 16.710; 9.944,05 at 29.500; 20.320,38 at 51.050).
 */
export function scaleTax(income: number, scale: readonly Bracket[]): number {
  let tax = 0;
  for (let i = 0; i < scale.length; i++) {
    const { from, rate } = scale[i];
    const to = scale[i + 1]?.from ?? Number.POSITIVE_INFINITY;
    if (income <= from) break;
    tax = round2(tax + round2((Math.min(income, to) - from) * rate));
  }
  return tax;
}

export function childReduction(children: number, rates: WithholdingRates) {
  if (children <= 0) return 0;
  const last = rates.children.length - 1;
  if (children <= last) return rates.children[children];
  return rates.children[last] + (children - last) * rates.childExtra;
}

export interface WithholdingInput {
  /** Monthly taxable pay: gross minus personal RSZ (after the work bonus). */
  taxable: number;
  household: Household;
  children: number;
  /** Social work bonus parts actually granted this month. */
  workBonusA: number;
  workBonusB: number;
}

export interface WithholdingResult {
  /** Monthly withholding before the fiscal work bonus. */
  beforeWorkBonus: number;
  /** Reduction for the fiscal work bonus. */
  fiscalWorkBonus: number;
  /** What is withheld this month. */
  withholding: number;
}

export function withholdingTax(
  input: WithholdingInput,
  rates: WithholdingRates,
): WithholdingResult {
  const annual = round2(input.taxable * 12);
  const costs = round2(Math.min(annual * rates.costs.rate, rates.costs.max));
  const net = round2(annual - costs);

  let basic: number;
  if (input.household === "eenInkomen") {
    const attributed = round2(
      Math.min(net * rates.quotient.rate, rates.quotient.max),
    );
    basic =
      scaleTax(attributed, rates.scale) +
      scaleTax(round2(net - attributed), rates.scale) -
      2 * rates.taxFreeReduction;
  } else {
    basic = scaleTax(net, rates.scale) - rates.taxFreeReduction;
  }

  let reductions = childReduction(input.children, rates);
  // A single person with dependent children counts as a single parent.
  if (input.household === "alleen" && input.children > 0)
    reductions += rates.singleParent;

  const annualTax = Math.max(0, round2(basic - reductions));
  const beforeWorkBonus = round2(annualTax / 12);
  const fiscalWorkBonus = round2(
    input.workBonusA * rates.fiscalWorkBonus.a +
      input.workBonusB * rates.fiscalWorkBonus.b,
  );
  return {
    beforeWorkBonus,
    fiscalWorkBonus: Math.min(fiscalWorkBonus, beforeWorkBonus),
    withholding: Math.max(0, round2(beforeWorkBonus - fiscalWorkBonus)),
  };
}
