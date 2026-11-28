/**
 * Reads the numbers Verloneur needs from the text of a Belgian payslip (loonbrief),
 * as extracted from a PDF or recognised from a photo. Every social secretariat
 * has its own layout and codes, so this works on the wording of each line, in
 * Dutch and French. Pure: text in, findings out. Nothing leaves the browser.
 */
import type { SalaryInput, Status } from "../salary/input";

/** One value found on the payslip, with the line it came from (shown for review). */
export interface Finding {
  field:
    | "gross"
    | "status"
    | "companyCar"
    | "mealVoucherDays"
    | "mealVoucherValue"
    | "ecoVouchers"
    | "allowances"
    | "children";
  value: number | Status;
  /** Dutch description for the review list. */
  label: string;
  /** The payslip line(s) the value came from. */
  source: string[];
}

/** The payslip's own amounts, to compare line by line with the calculation. */
export interface PayslipLines {
  /** Personal RSZ before the work bonus. */
  rsz?: number;
  workBonus?: number;
  /** Taxable pay ("belastbaar"). */
  taxable?: number;
  /** Withholding tax before the fiscal work bonus. */
  withholding?: number;
  fiscalWorkBonus?: number;
  bbsz?: number;
}

export interface ParsedPayslip {
  /** The payslip's own amounts per line. */
  lines: PayslipLines;
  findings: Finding[];
  /** The values to fill in, from the findings. */
  values: Partial<SalaryInput>;
  /** Net pay on the payslip, to compare with Verloneur's result. */
  payslipNet?: number;
  /** Gross on the payslip ("totaal bruto"), which can differ from the base salary. */
  payslipGross?: number;
}

/**
 * A Belgian amount: 2.964,00 · 2 964,00 · -387,40 · 387,40- · € 1.234,5.
 * Text recognition sometimes reads the decimal comma as a dot (943.09), so a
 * dot followed by exactly two digits counts too; a date (01.11.2026) doesn't.
 */
const AMOUNT =
  /(-\s?)?(\d{1,3}(?:[.,\s  ]\d{3})+|\d+)(?:,(\d{1,2})|\.(\d{2}))(?![\d.,]\d)(?!\d)(\s?-)?/g;

/** Every amount on a line, in order. */
export function amounts(line: string): number[] {
  const found: number[] = [];
  for (const m of line.matchAll(AMOUNT)) {
    const whole = m[2].replace(/[.,\s  ]/g, "");
    const decimals = (m[3] ?? m[4]).padEnd(2, "0");
    const value = Number(`${whole}.${decimals}`);
    found.push(m[1] || m[5] ? -value : value);
  }
  return found;
}

/** The amount column is the last one on the line. */
const lastAmount = (line: string) => amounts(line).at(-1);

const has = (line: string, ...patterns: RegExp[]) =>
  patterns.every((p) => p.test(line));

const BASE_SALARY =
  /basis\s*-?\s*(maand)?\s*(loon|wedde|bezoldiging)|maandloon|maandwedde|salaire\s+(mensuel\s+)?de\s+base|r[ée]mun[ée]ration\s+de\s+base|appointements?\s+de\s+base/i;
const TOTAL_GROSS =
  /totaal\s+bruto|bruto\s*totaal|^bruto(loon)?\b|total\s+brut|brut\s+total|^\s*brut\b/i;
const NET =
  /netto\s*(loon|te\s+betalen|bedrag|uit\s+te\s+betalen)?\b|te\s+betalen\s+bedrag|net\s+[àa]\s+payer|salaire\s+net|montant\s+net|r[ée]mun[ée]ration\s+nette/i;
const CAR =
  /(voordeel|vaa|v\.a\.a\.|avantage|atn|a\.t\.n\.).*(wagen|auto|voertuig|voiture|v[ée]hicule)|(bedrijfs|firma)wagen.*voordeel/i;
const MEAL = /maaltijd\s*-?\s*ch[eè]que|ch[eè]ques?\s*-?\s*repas/i;
const OWN_SHARE =
  /werknemer|persoonlijk|eigen|bijdrage|inhouding|travailleur|quote[\s-]?part|personnel|retenue/i;
const ECO = /[eé]co\s*-?\s*ch[eè]que/i;
const ALLOWANCE =
  /onkost|vergoed|forfait|thuiswerk|telewerk|internet|\bgsm\b|telefoon|parking|garage|standplaats|carwash|bureau|indemnit|frais|t[ée]l[ée]travail|remboursement/i;
/** Things that look like an allowance but are pay, a deduction or a premium. */
const NOT_ALLOWANCE =
  /vakantie|eindejaar|ziekte|opzeg|ontslag|werkloos|premie|overuren|ploeg|voorheffing|bijdrage|rsz|sociale|woon\s*-?\s*werk|verplaatsing|kilometer|cong[ée]|maladie|pr[ée]avis|pr[ée]compte|cotisation|prime|d[ée]placement|domicile/i;
const RSZ_LINE =
  /bijdrage\s+(voor\s+)?(de\s+)?sociale\s+zekerheid|\brsz\b|\bonss\b|cotisation\s+(personnelle|sociale|travailleur)/i;
const SPECIAL = /bijzondere|sp[ée]ciale|\bbbsz\b|\bcss\b/i;
const WORK_BONUS = /werkbonus|bonus\s+[àa]\s+l.emploi|bonus\s+emploi/i;
const REDUCTION = /vermindering|r[ée]duction|verminderd/i;
const WITHHOLDING = /voorheffing|pr[ée]compte\s+professionnel/i;
const TAXABLE = /^\s*(\d+\s+)?belastbaar|imposable/i;
const VOUCHER_VALUE = /waarde|nominaal|nominale|valeur|zichtwaarde/i;
const EMPLOYER_SHARE = /werkgever|patronal|employeur/i;
const ARBEIDER = /\barbeider|\bouvrier/i;
const BEDIENDE = /\bbediende|\bemploy[ée]/i;
const CHILDREN =
  /kinderen\s+ten\s+laste\D{0,12}(\d{1,2})|enfants?\s+[àa]\s+charge\D{0,12}(\d{1,2})/i;

/** Own share per meal voucher (2026); the count is the deduction divided by it. */
const MEAL_OWN_SHARE = 1.09;

export function parsePayslip(text: string): ParsedPayslip {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.replace(/\s+/g, " ").trim())
    .filter(Boolean);
  const findings: Finding[] = [];

  // Gross: the full-time base salary if the payslip states it (a month with
  // unpaid days has a lower "totaal bruto"), otherwise the total gross.
  const baseLine = lines.find((l) => BASE_SALARY.test(l) && amounts(l).length);
  const totalLine = lines.find(
    (l) => TOTAL_GROSS.test(l) && !NET.test(l) && amounts(l).length,
  );
  const payslipGross = totalLine ? lastAmount(totalLine) : undefined;
  if (baseLine) {
    const value = amounts(baseLine)[0];
    if (value > 0)
      findings.push({
        field: "gross",
        value,
        label: "Brutoloon per maand (basisloon)",
        source: [baseLine],
      });
  } else if (totalLine && payslipGross && payslipGross > 0) {
    findings.push({
      field: "gross",
      value: payslipGross,
      label: "Brutoloon per maand (totaal bruto)",
      source: [totalLine],
    });
  }

  // Statuut: holiday pay lines often say "bediende" or "arbeider".
  const arbeider = lines.find((l) => ARBEIDER.test(l));
  const bediende = lines.find((l) => BEDIENDE.test(l));
  if (arbeider || bediende)
    findings.push({
      field: "status",
      value: arbeider ? "arbeider" : "bediende",
      label: "Statuut",
      source: [(arbeider ?? bediende) as string],
    });

  // Company car: listed twice (added, then taken off); take the amount once.
  const carLines = lines.filter((l) => CAR.test(l) && amounts(l).length);
  if (carLines.length) {
    const value = Math.max(
      ...carLines.map((l) => Math.abs(lastAmount(l) ?? 0)),
    );
    if (value > 0)
      findings.push({
        field: "companyCar",
        value,
        label: "Bedrijfswagen (voordeel van alle aard)",
        source: carLines,
      });
  }

  // Meal vouchers: the own share withheld, divided by € 1,09 per voucher.
  const mealLine = lines.find(
    (l) =>
      has(l, MEAL, OWN_SHARE) && !EMPLOYER_SHARE.test(l) && amounts(l).length,
  );
  if (mealLine) {
    const count = Math.round(
      Math.abs(lastAmount(mealLine) ?? 0) / MEAL_OWN_SHARE,
    );
    if (count >= 1 && count <= 23)
      findings.push({
        field: "mealVoucherDays",
        value: count,
        label: "Maaltijdcheques deze maand",
        source: [mealLine],
      });
  }

  // The value per voucher, when the payslip states it or the employer's part.
  const mealCount = findings.find((f) => f.field === "mealVoucherDays")
    ?.value as number | undefined;
  const valueLine = lines.find(
    (l) => MEAL.test(l) && VOUCHER_VALUE.test(l) && amounts(l).length,
  );
  const employerLine = lines.find(
    (l) => MEAL.test(l) && EMPLOYER_SHARE.test(l) && amounts(l).length,
  );
  let voucherValue: number | undefined;
  let voucherSource: string | undefined;
  if (valueLine) {
    voucherValue = amounts(valueLine).find((a) => a > 1.09 && a <= 10);
    voucherSource = valueLine;
  } else if (employerLine && mealCount) {
    const part = Math.abs(lastAmount(employerLine) ?? 0) / mealCount;
    voucherValue = Math.round((part + MEAL_OWN_SHARE) * 100) / 100;
    voucherSource = employerLine;
  }
  if (voucherValue && voucherValue > MEAL_OWN_SHARE && voucherValue <= 10)
    findings.push({
      field: "mealVoucherValue",
      value: voucherValue,
      label: "Waarde per maaltijdcheque",
      source: [voucherSource as string],
    });

  const ecoLine = lines.find((l) => ECO.test(l) && amounts(l).length);
  if (ecoLine) {
    const value = Math.abs(lastAmount(ecoLine) ?? 0);
    if (value > 0)
      findings.push({
        field: "ecoVouchers",
        value: Math.min(value, 250),
        label: "Ecocheques",
        source: [ecoLine],
      });
  }

  // Tax-free allowances: positive amounts on expense lines, the car excluded.
  const allowanceLines = lines.filter(
    (l) =>
      ALLOWANCE.test(l) &&
      !NOT_ALLOWANCE.test(l) &&
      !CAR.test(l) &&
      !MEAL.test(l) &&
      (lastAmount(l) ?? 0) > 0,
  );
  if (allowanceLines.length) {
    const total = allowanceLines.reduce(
      (sum, l) => sum + (lastAmount(l) ?? 0),
      0,
    );
    findings.push({
      field: "allowances",
      value: Math.round(total * 100) / 100,
      label: "Onkostenvergoedingen samen",
      source: allowanceLines,
    });
  }

  for (const l of lines) {
    const m = l.match(CHILDREN);
    const n = m ? Number(m[1] ?? m[2]) : Number.NaN;
    if (Number.isFinite(n) && n <= 10) {
      findings.push({
        field: "children",
        value: n,
        label: "Kinderen ten laste",
        source: [l],
      });
      break;
    }
  }

  // Net pay: the last net line (the total at the bottom).
  const netLine = lines.filter((l) => NET.test(l) && amounts(l).length).at(-1);
  const payslipNet = netLine ? lastAmount(netLine) : undefined;

  // The payslip's own amounts, for the line-by-line comparison.
  const abs = (line?: string) => {
    const a = line ? lastAmount(line) : undefined;
    return a === undefined ? undefined : Math.abs(a);
  };
  const payslipLines: PayslipLines = {
    rsz: abs(
      lines.find(
        (l) => RSZ_LINE.test(l) && !SPECIAL.test(l) && !WORK_BONUS.test(l),
      ),
    ),
    workBonus: abs(
      lines.find(
        (l) => WORK_BONUS.test(l) && !REDUCTION.test(l) && !WITHHOLDING.test(l),
      ),
    ),
    taxable: abs(lines.find((l) => TAXABLE.test(l))),
    withholding: abs(
      lines.find((l) => WITHHOLDING.test(l) && !REDUCTION.test(l)),
    ),
    fiscalWorkBonus: abs(
      lines.find(
        (l) => REDUCTION.test(l) && (WORK_BONUS.test(l) || WITHHOLDING.test(l)),
      ),
    ),
    bbsz: abs(lines.find((l) => SPECIAL.test(l) && amounts(l).length)),
  };

  const values: Partial<SalaryInput> = {};
  for (const f of findings) Object.assign(values, { [f.field]: f.value });

  return {
    lines: payslipLines,
    findings,
    values,
    payslipNet: payslipNet && payslipNet > 0 ? payslipNet : undefined,
    payslipGross,
  };
}
