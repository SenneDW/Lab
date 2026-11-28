/**
 * What someone fills in, and how it travels in the URL so a shared link shows
 * exactly the same calculation.
 */

export type Status = "bediende" | "arbeider";

/**
 * Household for the withholding tax and the special social security contribution:
 * - alleen: single (or the partner's income doesn't matter for the scale)
 * - tweeInkomens: married or legally cohabiting, the partner also earns
 * - eenInkomen: married or legally cohabiting, the partner has (almost) no income
 */
export type Household = "alleen" | "tweeInkomens" | "eenInkomen";

/** How the raise is entered: euro gross per month, or a percentage of the gross. */
export type RaiseMode = "eur" | "pct";

export interface SalaryInput {
  /** Gross monthly wage for a full month, in euro. */
  gross: number;
  status: Status;
  household: Household;
  /** Dependent children (a child with a disability counts as two). */
  children: number;
  /** Meal vouchers received per month (roughly the days worked). 0 = none. */
  mealVoucherDays: number;
  /** Face value of one meal voucher (at most € 10); your own share is € 1,09 of it. */
  mealVoucherValue: number;
  /** Eco vouchers per year, in euro. */
  ecoVouchers: number;
  /**
   * Company car: the benefit in kind (voordeel van alle aard) per month, as on the
   * payslip. Taxed with the pay, then taken off the net again. 0 = no car.
   */
  companyCar: number;
  /** Tax-free expense allowances per month (home office, internet, parking…). */
  allowances: number;
  /** The raise to look at: euro gross per month, or percent (see raiseMode). */
  raise: number;
  raiseMode: RaiseMode;
}

export const DEFAULT_INPUT: SalaryInput = {
  gross: 3500,
  status: "bediende",
  household: "alleen",
  children: 0,
  mealVoucherDays: 0,
  mealVoucherValue: 10,
  ecoVouchers: 0,
  companyCar: 0,
  allowances: 0,
  raise: 100,
  raiseMode: "eur",
};

export const LIMITS = {
  gross: { min: 0, max: 20000 },
  children: { min: 0, max: 10 },
  mealVoucherDays: { min: 0, max: 23 },
  mealVoucherValue: { min: 2, max: 10 },
  ecoVouchers: { min: 0, max: 250 },
  companyCar: { min: 0, max: 2000 },
  allowances: { min: 0, max: 2000 },
  raiseEur: { min: 0, max: 5000 },
  raisePct: { min: 0, max: 50 },
} as const;

const clamp = (n: number, min: number, max: number) =>
  Math.min(max, Math.max(min, n));

const num = (value: string | null, fallback: number) => {
  if (value === null || value.trim() === "") return fallback;
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
};

/** Short keys keep shared links readable: ?b=3500&s=a&g=1&k=2&m=20&e=250&v=139&o=250 */
export function parseInput(params: URLSearchParams): SalaryInput {
  const d = DEFAULT_INPUT;
  const household = params.get("g");
  return {
    gross: clamp(
      num(params.get("b"), d.gross),
      LIMITS.gross.min,
      LIMITS.gross.max,
    ),
    status: params.get("s") === "a" ? "arbeider" : "bediende",
    household:
      household === "2"
        ? "tweeInkomens"
        : household === "1"
          ? "eenInkomen"
          : "alleen",
    children: Math.round(
      clamp(
        num(params.get("k"), d.children),
        LIMITS.children.min,
        LIMITS.children.max,
      ),
    ),
    mealVoucherDays: Math.round(
      clamp(
        num(params.get("m"), d.mealVoucherDays),
        LIMITS.mealVoucherDays.min,
        LIMITS.mealVoucherDays.max,
      ),
    ),
    mealVoucherValue: clamp(
      num(params.get("w"), d.mealVoucherValue),
      LIMITS.mealVoucherValue.min,
      LIMITS.mealVoucherValue.max,
    ),
    ecoVouchers: clamp(
      num(params.get("e"), d.ecoVouchers),
      LIMITS.ecoVouchers.min,
      LIMITS.ecoVouchers.max,
    ),
    companyCar: clamp(
      num(params.get("v"), d.companyCar),
      LIMITS.companyCar.min,
      LIMITS.companyCar.max,
    ),
    raiseMode: params.get("rm") === "p" ? "pct" : "eur",
    raise: (() => {
      const pct = params.get("rm") === "p";
      const limit = pct ? LIMITS.raisePct : LIMITS.raiseEur;
      return clamp(
        num(params.get("r"), pct ? 3 : d.raise),
        limit.min,
        limit.max,
      );
    })(),
    allowances: clamp(
      num(params.get("o"), d.allowances),
      LIMITS.allowances.min,
      LIMITS.allowances.max,
    ),
  };
}

/** Only what differs from the default, so the plain URL stays plain. */
export function serializeInput(input: SalaryInput): URLSearchParams {
  const d = DEFAULT_INPUT;
  const p = new URLSearchParams();
  if (input.gross !== d.gross) p.set("b", String(Math.round(input.gross)));
  if (input.status !== d.status) p.set("s", "a");
  if (input.household !== d.household)
    p.set("g", input.household === "tweeInkomens" ? "2" : "1");
  if (input.children !== d.children) p.set("k", String(input.children));
  if (input.mealVoucherDays !== d.mealVoucherDays)
    p.set("m", String(input.mealVoucherDays));
  if (input.mealVoucherValue !== d.mealVoucherValue)
    p.set("w", String(input.mealVoucherValue));
  if (input.ecoVouchers !== d.ecoVouchers)
    p.set("e", String(input.ecoVouchers));
  if (input.companyCar !== d.companyCar) p.set("v", String(input.companyCar));
  if (input.raiseMode === "pct") p.set("rm", "p");
  if (input.raise !== d.raise || input.raiseMode === "pct")
    p.set("r", String(input.raise));
  if (input.allowances !== d.allowances) p.set("o", String(input.allowances));
  return p;
}
