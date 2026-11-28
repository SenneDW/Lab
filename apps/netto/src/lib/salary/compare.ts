/**
 * "Opslag of extra's?": what an employer budget of € X per month puts in your
 * pocket, as a raise, as meal vouchers or as eco vouchers.
 */
import type { SalaryInput } from "./input";
import { raiseEffect } from "./net";
import type { Rates } from "./rates-2026";
import { round2 } from "./social";

/** Working days assumed when someone gets no meal vouchers yet. */
export const DEFAULT_WORK_DAYS = 20;

export interface Option {
  id: "raise" | "mealVouchers" | "ecoVouchers";
  /** What the employer actually spends per month (may be less than the budget). */
  cost: number;
  /** What you get per month, net. */
  net: number;
  /** The option can't absorb the whole budget. */
  capped: boolean;
  /** Gross raise, for the raise option. */
  grossRaise?: number;
  /** Extra vouchers per month, for the meal voucher option. */
  vouchers?: number;
}

export function compareOptions(
  input: SalaryInput,
  rates: Rates,
  budget: number,
): Option[] {
  const employerRate = rates.employer[input.status];

  // A raise: the budget covers gross pay plus the employer's contributions.
  const grossRaise = round2(budget / (1 + employerRate));
  const raise: Option = {
    id: "raise",
    cost: budget,
    net: raiseEffect(input, rates, grossRaise).kept,
    capped: false,
    grossRaise,
  };

  // Meal vouchers: only room if you don't get them yet (we assume the maximum).
  const { employerMax } = rates.mealVouchers;
  const room = input.mealVoucherDays > 0 ? 0 : DEFAULT_WORK_DAYS;
  const vouchers = Math.min(room, Math.floor(budget / employerMax));
  const meal: Option = {
    id: "mealVouchers",
    cost: round2(vouchers * employerMax),
    // You get € 10 per voucher and pay € 1,09 yourself: € 8,91 net each.
    net: round2(vouchers * employerMax),
    capped: vouchers * employerMax < budget - employerMax,
    vouchers,
  };

  // Eco vouchers: up to € 250 a year, tax-free.
  const ecoRoom = Math.max(0, rates.ecoVouchers.maxPerYear - input.ecoVouchers);
  const ecoMonthly = round2(Math.min(budget, ecoRoom / 12));
  const eco: Option = {
    id: "ecoVouchers",
    cost: ecoMonthly,
    net: ecoMonthly,
    capped: ecoMonthly < budget,
  };

  return [raise, meal, eco];
}

/** Fill the tax-free options first, put what's left in a raise. */
export function bestMix(input: SalaryInput, rates: Rates, budget: number) {
  const [, meal, eco] = compareOptions(input, rates, budget);
  const vouchers = Math.min(meal.cost, budget);
  const ecoPart = Math.min(eco.cost, budget - vouchers);
  const rest = round2(budget - vouchers - ecoPart);
  const grossRaise = round2(rest / (1 + rates.employer[input.status]));
  const raiseNet = rest > 0 ? raiseEffect(input, rates, grossRaise).kept : 0;
  return {
    mealVouchers: vouchers,
    ecoVouchers: ecoPart,
    grossRaise,
    raiseNet,
    net: round2(vouchers + ecoPart + raiseNet),
  };
}
