/**
 * What a raise brings in, starting from your current salary: per month, per
 * year (holiday pay and year-end bonus grow with it), where the rest goes, and
 * what it costs your employer.
 */
import type { RaiseMode, SalaryInput } from "./input";
import { monthly, yearly } from "./net";
import type { Rates } from "./rates-2026";
import { round2 } from "./social";

export interface RaiseReport {
  /** The raise in euro gross per month (a percentage is converted). */
  grossRaise: number;
  grossBefore: number;
  grossAfter: number;
  /** What lands on your account each month, before and after. */
  netBefore: number;
  netAfter: number;
  /** Extra net per month. */
  kept: number;
  /** Share of the gross raise you keep (0–1). */
  share: number;
  /** Where the rest of the raise goes, per month (positive = more withheld). */
  rsz: number;
  /** Work bonus you lose because your wage is higher (part of the extra RSZ). */
  workBonusLost: number;
  withholding: number;
  bbsz: number;
  /** Extra gross per year: 12 months, the year-end bonus and (bedienden) holiday pay. */
  grossPerYear: number;
  /** Extra net per year, holiday pay and year-end bonus included. */
  keptPerYear: number;
  /** What the raise costs your employer per year (estimate). */
  employerCostPerYear: number;
}

export function raiseReport(input: SalaryInput, rates: Rates): RaiseReport {
  const raiseValue = Number.isFinite(input.raise)
    ? Math.max(0, input.raise)
    : 0;
  const grossRaise = round2(
    input.raiseMode === "pct" ? (input.gross * raiseValue) / 100 : raiseValue,
  );
  const after = { ...input, gross: input.gross + grossRaise };

  const m0 = monthly(input, rates);
  const m1 = monthly(after, rates);
  const y0 = yearly(input, rates);
  const y1 = yearly(after, rates);

  const kept = round2(m1.net - m0.net);
  return {
    grossRaise,
    grossBefore: m0.gross,
    grossAfter: m1.gross,
    netBefore: m0.net,
    netAfter: m1.net,
    kept,
    share: grossRaise > 0 ? kept / grossRaise : 0,
    rsz: round2(m1.rsz - m0.rsz),
    workBonusLost: round2(m0.workBonus - m1.workBonus),
    withholding: round2(m1.withholding - m0.withholding),
    bbsz: round2(m1.bbsz - m0.bbsz),
    // Holiday pay of arbeiders comes from a holiday fund and isn't counted.
    grossPerYear: round2(
      grossRaise *
        (13 + (input.status === "arbeider" ? 0 : rates.holidayPay.share)),
    ),
    keptPerYear: round2(y1.total - y0.total),
    employerCostPerYear: round2(y1.employerCost - y0.employerCost),
  };
}

/**
 * The same raise in the other unit, so switching between "bedrag per maand" and
 * "percentage" keeps what you entered: € 150 on € 3.000 becomes 5 %, and back
 * (two decimals for a percentage, whole euros for an amount).
 */
export function convertRaise(input: SalaryInput, to: RaiseMode): number {
  if (input.raiseMode === to) return input.raise;
  const raise = Number.isFinite(input.raise) ? Math.max(0, input.raise) : 0;
  if (!(input.gross > 0)) return to === "pct" ? 0 : raise;
  return to === "pct"
    ? Math.round((raise / input.gross) * 10000) / 100
    : Math.round((input.gross * raise) / 100);
}
