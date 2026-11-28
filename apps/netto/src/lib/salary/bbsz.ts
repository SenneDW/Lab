/**
 * Monthly withholding of the special social security contribution (bijzondere
 * bijdrage voor de sociale zekerheid). Computed on the gross pay subject to RSZ
 * (108 % for arbeiders). The final amount is settled with the tax assessment.
 */
import type { Household } from "./input";
import { round2 } from "./social";

/** One step: from `from`, pay `base` + `rate` × (S − from), between `min` and `max`. */
export interface BbszStep {
  from: number;
  base: number;
  rate: number;
  min?: number;
  max: number;
}

export type BbszRates = Record<Household, readonly BbszStep[]>;

export function bbsz(wage: number, household: Household, rates: BbszRates) {
  const steps = rates[household];
  let step: BbszStep | undefined;
  for (const s of steps) if (wage >= s.from) step = s;
  if (!step) return 0;
  const amount = step.base + step.rate * (wage - step.from);
  return round2(Math.min(step.max, Math.max(step.min ?? 0, amount)));
}
