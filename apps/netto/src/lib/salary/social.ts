/**
 * Personal social security (RSZ) and the social work bonus (sociale werkbonus).
 * Pure functions: rates come in as data, see rates-2026.ts.
 */
import type { Status } from "./input";

export interface WorkBonusPart {
  /** Up to this reference wage, the full reduction applies. */
  threshold: number;
  /** Full monthly reduction. */
  max: number;
  /** Reduction lost per euro above the threshold. */
  coefficient: number;
}

export interface SocialRates {
  /** Personal contribution, e.g. 0.1307. */
  rate: number;
  /** Arbeiders pay on 108 % of gross. */
  arbeiderBase: number;
  workBonus: Record<Status, { a: WorkBonusPart; b: WorkBonusPart }>;
}

/**
 * Round to the cent, half up, as the official formulas do. `toPrecision` strips
 * float noise first, so 10.376,325 (stored as …324999) rounds to 10.376,33.
 */
export const round2 = (n: number) =>
  Math.round(Number((n * 100).toPrecision(12))) / 100;

/** One part of the work bonus: max − coefficient × (S − threshold), never below zero. */
export function workBonusPart(wage: number, part: WorkBonusPart): number {
  if (wage <= part.threshold) return part.max;
  return Math.max(
    0,
    round2(part.max - part.coefficient * (wage - part.threshold)),
  );
}

export interface SocialResult {
  /** The wage the RSZ is computed on (108 % for arbeiders). */
  base: number;
  /** 13,07 % of the base, before the work bonus. */
  contribution: number;
  /** Part A actually granted (after the cap). */
  workBonusA: number;
  /** Part B actually granted (after the cap). */
  workBonusB: number;
  /** Total work bonus actually granted (capped at the contribution). */
  workBonus: number;
  /** What is withheld: contribution − work bonus. */
  rsz: number;
}

/**
 * RSZ for a full-time monthly wage. The work bonus uses the 100 % wage as
 * reference, also for arbeiders; only the amounts differ.
 */
export function personalSocial(
  gross: number,
  status: Status,
  rates: SocialRates,
): SocialResult {
  const base = status === "arbeider" ? gross * rates.arbeiderBase : gross;
  const contribution = round2(base * rates.rate);
  const parts = rates.workBonus[status];
  // No work bonus without a wage (nothing to reduce).
  const a = gross > 0 ? workBonusPart(gross, parts.a) : 0;
  const b = gross > 0 ? workBonusPart(gross, parts.b) : 0;
  // Capped at the contribution; part B gives way first.
  const grantedA = Math.min(a, contribution);
  const grantedB = Math.min(b, round2(contribution - grantedA));
  const workBonus = round2(grantedA + grantedB);
  return {
    base: round2(base),
    contribution,
    workBonusA: grantedA,
    workBonusB: grantedB,
    workBonus,
    rsz: round2(contribution - workBonus),
  };
}
