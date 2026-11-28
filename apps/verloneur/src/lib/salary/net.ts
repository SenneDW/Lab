/**
 * Gross to net: puts RSZ, the work bonus, the withholding tax and the special
 * contribution together, per month and per year.
 */
import { bbsz } from "./bbsz";
import { exceptionalRate, exceptionalTax } from "./exceptional";
import type { SalaryInput } from "./input";
import type { Rates } from "./rates-2026";
import { personalSocial, round2 } from "./social";
import { withholdingTax } from "./withholding";

export interface MonthlyResult {
  gross: number;
  /** 13,07 % before the work bonus. */
  rszContribution: number;
  /** Social work bonus (reduces RSZ). */
  workBonus: number;
  rsz: number;
  /** Gross minus RSZ. */
  taxable: number;
  /** Company car benefit: added for the withholding tax, then taken off again. */
  companyCar: number;
  /** Withholding before the fiscal work bonus. */
  withholdingBeforeBonus: number;
  fiscalWorkBonus: number;
  withholding: number;
  bbsz: number;
  /** Your own part of the meal vouchers, withheld from net pay. */
  mealVoucherOwn: number;
  /** Net pay from your salary ("nettoloon" before allowances). */
  salaryNet: number;
  /** Tax-free expense allowances, on top of the net pay. */
  allowances: number;
  /** What lands on your account: net pay plus allowances. */
  net: number;
  /** Total value of the meal vouchers: spendable on food, on top of net. */
  mealVoucherValue: number;
}

/** A missing or broken amount (e.g. input saved before a field existed) counts as 0. */
const amount = (value: number | undefined) =>
  value !== undefined && Number.isFinite(value) ? Math.max(0, value) : 0;

export function monthly(input: SalaryInput, rates: Rates): MonthlyResult {
  const gross = amount(input.gross);
  const social = personalSocial(gross, input.status, rates.social);
  const taxable = round2(gross - social.rsz);
  const working = gross > 0;
  const companyCar = working ? amount(input.companyCar) : 0;
  const allowances = working ? amount(input.allowances) : 0;
  const tax = withholdingTax(
    {
      // The car's benefit in kind is taxed together with the pay (Bijlage III, nr. 14).
      taxable: round2(taxable + companyCar),
      household: input.household,
      children: input.children,
      workBonusA: social.workBonusA,
      workBonusB: social.workBonusB,
    },
    rates.withholding,
  );
  const special = bbsz(social.base, input.household, rates.bbsz);
  const days = working ? amount(input.mealVoucherDays) : 0;
  const mealVoucherOwn = round2(days * rates.mealVouchers.employeeMin);
  // Face value: your own share plus the employer's part, at most € 10.
  const voucherValue = Math.min(
    rates.mealVouchers.employerMax + rates.mealVouchers.employeeMin,
    Math.max(
      rates.mealVouchers.employeeMin,
      amount(input.mealVoucherValue) || 10,
    ),
  );
  // The car itself isn't paid out: its value is added and taken off again, so only
  // the tax on it reaches your net pay.
  const salaryNet = round2(
    taxable - tax.withholding - special - mealVoucherOwn,
  );
  return {
    gross,
    rszContribution: social.contribution,
    workBonus: social.workBonus,
    rsz: social.rsz,
    taxable,
    companyCar,
    withholdingBeforeBonus: tax.beforeWorkBonus,
    fiscalWorkBonus: tax.fiscalWorkBonus,
    withholding: tax.withholding,
    bbsz: special,
    mealVoucherOwn,
    salaryNet,
    allowances,
    net: round2(salaryNet + allowances),
    mealVoucherValue: round2(days * voucherValue),
  };
}

export interface ExtraPayment {
  gross: number;
  rsz: number;
  withholding: number;
  net: number;
  /** Withholding percentage applied. */
  rate: number;
}

export interface YearlyResult {
  /** 12 × what lands on your account each month (allowances included). */
  salaries: number;
  /** Double holiday pay (bedienden; arbeiders get it from a holiday fund). */
  holidayPay: ExtraPayment | null;
  /** 13th month, if your sector or contract grants one. */
  yearEndBonus: ExtraPayment;
  mealVouchers: number;
  ecoVouchers: number;
  /** Tax-free allowances over the year (already inside salaries). */
  allowances: number;
  /** You have a company car: its own cost isn't in employerCost. */
  companyCar: boolean;
  /** Everything you receive in a year, vouchers included. */
  total: number;
  /** What you cost your employer in a year (estimate, without the car itself). */
  employerCost: number;
}

export function yearly(input: SalaryInput, rates: Rates): YearlyResult {
  const m = monthly(input, rates);
  // Normal taxable pay for the year, the car included: picks the bracket.
  const annualTaxable = round2((m.taxable + m.companyCar) * 12);
  const rszRate = rates.social.rate;
  const arbeider = input.status === "arbeider";

  const pay = (
    gross: number,
    rszBase: number,
    kind: "holidayPay" | "bonus",
  ): ExtraPayment => {
    const rsz = round2(rszBase * rszRate);
    const rate = exceptionalRate(
      kind,
      annualTaxable,
      input.children,
      rates.exceptional,
    );
    const withholding = exceptionalTax(gross - rsz, rate);
    return {
      gross,
      rsz,
      withholding,
      net: round2(gross - rsz - withholding),
      rate,
    };
  };

  const holidayGross = round2(m.gross * rates.holidayPay.share);
  const holidayPay = arbeider
    ? null
    : pay(holidayGross, m.gross * rates.holidayPay.rszShare, "holidayPay");
  const yearEndBonus = pay(
    m.gross,
    arbeider ? m.gross * rates.social.arbeiderBase : m.gross,
    "bonus",
  );
  const mealVouchers = round2(m.mealVoucherValue * 12);
  const ecoVouchers = m.gross > 0 ? input.ecoVouchers : 0;
  const salaries = round2(m.net * 12);

  const employerRate = rates.employer[input.status];
  // Holiday pay carries no employer RSZ; for arbeiders it is inside the 30,57 %.
  const employerCost = round2(
    m.gross * 13 * (1 + employerRate) +
      (holidayPay?.gross ?? 0) +
      // Employer part of the vouchers: their value minus your own share.
      12 * (m.mealVoucherValue - m.mealVoucherOwn) +
      ecoVouchers +
      12 * m.allowances,
  );

  return {
    salaries,
    holidayPay,
    yearEndBonus,
    mealVouchers,
    ecoVouchers,
    allowances: round2(12 * m.allowances),
    companyCar: m.companyCar > 0,
    total: round2(
      salaries +
        (holidayPay?.net ?? 0) +
        yearEndBonus.net +
        mealVouchers +
        ecoVouchers,
    ),
    employerCost,
  };
}

export interface CurvePoint {
  gross: number;
  net: number;
  /** Share of the next € 100 gross you keep (0–1). */
  kept: number;
}

/** Net pay and what you keep of € 100 extra, over a range of gross wages. */
export function curve(
  input: SalaryInput,
  rates: Rates,
  { from = 1000, to = 8000, step = 50, delta = 100 } = {},
): CurvePoint[] {
  const points: CurvePoint[] = [];
  for (let gross = from; gross <= to; gross += step) {
    const net = monthly({ ...input, gross }, rates).net;
    const next = monthly({ ...input, gross: gross + delta }, rates).net;
    points.push({ gross, net, kept: round2(next - net) / delta });
  }
  return points;
}

/** What you keep of a raise of `raise` gross per month. */
export function raiseEffect(input: SalaryInput, rates: Rates, raise: number) {
  const before = monthly(input, rates).net;
  const after = monthly({ ...input, gross: input.gross + raise }, rates).net;
  const kept = round2(after - before);
  return { before, after, kept, share: raise > 0 ? kept / raise : 0 };
}
