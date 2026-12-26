// The second compulsory scheme, Agirc-Arrco (until 2018 Arrco): contributions buy points, points pay a pension (agreement of 17 November 2017).
// Left out: the scheme for managers before 2019 (Agirc), free points for unemployment and illness, single payments for very few points.
import type { Economy } from "../../../packages/lives/index.ts";
import type { Year } from "./base.ts";
import { ceiling, firstOf, inLaw, pointPrice, type Law } from "./law.ts";

const twoDecimals = (x: number): number => Math.round(x * 100 + 1e-7) / 100;

/** Points for the pay of a year: one rate up to the ceiling, a higher one for the part above it. The ceiling is one for each month of work. */
export function pointsFor(law: Law, { year, pay, months }: Year, economy: Economy): number {
  const day = firstOf(year), limit = (ceiling(law, year, economy) * months) / 12, most = limit * inLaw(law, "pointCeilings", day);
  const below = Math.min(pay, limit) * inLaw(law, "pointRateBelow", day), above = Math.max(0, Math.min(pay, most) - limit) * inLaw(law, "pointRateAbove", day);
  return twoDecimals((below + above) / pointPrice(law, year, economy));
}

/** What is left of the pension for life if quarters are missing: 1% less for each of the first twelve, then 1.25%. Whoever may start has 20 missing at most. */
export function shareLeft(law: Law, missing: number, day: string): number {
  const near = Math.min(missing, inLaw(law, "pointMalusNearQuarters", day));
  return 1 - near * inLaw(law, "pointMalusNear", day) - (missing - near) * inLaw(law, "pointMalusFar", day);
}
