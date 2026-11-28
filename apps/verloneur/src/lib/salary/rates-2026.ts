/**
 * Every rate Verloneur uses for 2026, with its source. A new year (or a new legal
 * period) is a new object like this one; the functions in this folder stay the same.
 *
 * Withholding tax: the rules in force from 1 November 2026 (KB 27 September 2026).
 * Work bonus: the amounts in force from 1 September 2026.
 */
import type { BbszRates } from "./bbsz";
import type { ExceptionalRates } from "./exceptional";
import type { SocialRates } from "./social";
import type { WithholdingRates } from "./withholding";

export const SOURCES = {
  rsz: "https://www.socialsecurity.be/employer/instructions/dmfa/nl/latest/instructions/socialsecuritycontributions/contributions.html",
  workBonus:
    "https://www.socialsecurity.be/employer/instructions/dmfa/nl/latest/instructions/deductions/workers_reductions/workbonus.html",
  withholding:
    "https://financien.belgium.be/nl/ondernemingen/personeel_en_loon/bedrijfsvoorheffing/berekening",
  withholdingNovember:
    "https://www.ejustice.just.fgov.be/eli/besluit/2026/09/27/2026007167/staatsblad",
  fiscalWorkBonus:
    "https://www.ejustice.just.fgov.be/eli/besluit/2026/07/24/2026005690/staatsblad",
  bbsz: "https://www.socialsecurity.be/employer/instructions/dmfa/nl/latest/instructions/special_contributions/other_specialcontributions/specialsocialsecuritycontribution.html",
  exceptional:
    "https://www.securex.be/nl/lex4you/werkgever/actuele-bedragen/fiscale-bedragen/vakantiegeld-en-uitzonderlijke-vergoedingen-(rijksinwoners)",
  mealVouchers:
    "https://www.securex.be/nl/lex4you/werkgever/nieuws/kan-je-het-bedrag-van-de-maaltijdcheques-al-verhogen-naar-10-euro",
  ecoVouchers: "https://werk.belgie.be/nl/themas/verloning/ecocheques",
  employer:
    "https://www.securex.be/nl/lex4you/werkgever/themas/verlonen/sociale-loonlasten-rsz/patronale-basisbijdragen",
} as const;

const social: SocialRates = {
  rate: 0.1307,
  arbeiderBase: 1.08,
  workBonus: {
    bediende: {
      a: { threshold: 2937.93, max: 127.54, coefficient: 0.2739 },
      b: { threshold: 2300.62, max: 171.99, coefficient: 0.2699 },
    },
    arbeider: {
      a: { threshold: 2937.93, max: 137.74, coefficient: 0.2958 },
      b: { threshold: 2300.62, max: 185.75, coefficient: 0.2915 },
    },
  },
};

const scale = [
  { from: 0, rate: 0.2675 },
  { from: 16710, rate: 0.428 },
  { from: 29500, rate: 0.4815 },
  { from: 51050, rate: 0.535 },
] as const;

const withholding: WithholdingRates = {
  costs: { rate: 0.3, max: 6070 },
  scale,
  // Tax on a tax-free amount of € 11.550.
  taxFreeReduction: 3089.63,
  // € 11.780 unless both partners are 66 or older (€ 12.790); the formula's default.
  quotient: { rate: 0.3, max: 11780 },
  children: [0, 684, 1644, 4344, 7488, 10884, 14292, 17712, 21492],
  childExtra: 3780,
  singleParent: 636,
  fiscalWorkBonus: { a: 0.3314, b: 0.63 },
};

/** Withholding rules from 1 January to 31 October 2026, kept to test the formula. */
export const WITHHOLDING_JAN_2026: WithholdingRates = {
  ...withholding,
  taxFreeReduction: 2987.98,
  quotient: { rate: 0.3, max: 13790 },
  children: [0, 624, 1656, 4404, 7620, 11100, 14592, 18120, 21996],
  childExtra: 3864,
  singleParent: 624,
  fiscalWorkBonus: { a: 0.3314, b: 0.5254 },
};

const bbsz: BbszRates = {
  alleen: [
    { from: 1945.38, base: 0, rate: 0.0422, max: 10.33 },
    { from: 2190.18, base: 10.33, rate: 0.011, max: 27.35 },
    { from: 3737, base: 27.35, rate: 0.0338, max: 39.61 },
    { from: 4100, base: 39.61, rate: 0.011, max: 60.94 },
  ],
  tweeInkomens: [
    { from: 1095.1, base: 5.15, rate: 0, max: 5.15 },
    { from: 1945.38, base: 0, rate: 0.059, min: 5.15, max: 14.44 },
    { from: 2190.18, base: 14.44, rate: 0.011, max: 51.64 },
  ],
  eenInkomen: [
    { from: 1945.38, base: 0, rate: 0.059, max: 14.44 },
    { from: 2190.18, base: 14.44, rate: 0.011, max: 60.94 },
  ],
};

const exceptional: ExceptionalRates = {
  brackets: [
    { upTo: 10675, holidayPay: 0, bonus: 0 },
    { upTo: 13660, holidayPay: 0.1917, bonus: 0.2322 },
    { upTo: 17375, holidayPay: 0.212, bonus: 0.2523 },
    { upTo: 20840, holidayPay: 0.2625, bonus: 0.3028 },
    { upTo: 23580, holidayPay: 0.313, bonus: 0.3533 },
    { upTo: 26340, holidayPay: 0.3433, bonus: 0.3836 },
    { upTo: 31830, holidayPay: 0.3634, bonus: 0.4038 },
    { upTo: 34640, holidayPay: 0.3937, bonus: 0.4341 },
    { upTo: 45860, holidayPay: 0.4239, bonus: 0.4644 },
    { upTo: 59900, holidayPay: 0.4744, bonus: 0.5148 },
    { upTo: Number.POSITIVE_INFINITY, holidayPay: 0.535, bonus: 0.535 },
  ],
  childReduction: [
    { share: 0, upTo: 0 },
    { share: 0.075, upTo: 28940 },
    { share: 0.2, upTo: 28940 },
    { share: 0.35, upTo: 31835 },
    { share: 0.55, upTo: 37625 },
    { share: 0.75, upTo: 40520 },
  ],
};

export type Rates = {
  year: number;
  /** Shown in the interface: which rules this calculation follows. */
  label: string;
  social: SocialRates;
  withholding: WithholdingRates;
  bbsz: BbszRates;
  exceptional: ExceptionalRates;
  /** Double holiday pay for bedienden: share of a monthly wage, and the part subject to RSZ. */
  holidayPay: { share: number; rszShare: number };
  mealVouchers: { employerMax: number; employeeMin: number };
  ecoVouchers: { maxPerYear: number };
  /** Employer contribution on top of gross, as a simple estimate. */
  employer: { bediende: number; arbeider: number };
};

export const RATES_2026: Rates = {
  year: 2026,
  label: "regels vanaf 1 november 2026",
  social,
  withholding,
  bbsz,
  exceptional,
  holidayPay: { share: 0.92, rszShare: 0.85 },
  mealVouchers: { employerMax: 8.91, employeeMin: 1.09 },
  ecoVouchers: { maxPerYear: 250 },
  employer: { bediende: 0.25, arbeider: 0.3057 },
};
