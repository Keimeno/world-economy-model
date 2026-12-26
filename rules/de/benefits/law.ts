// The figures of German benefit law that were in force on a day. They are data in law.json, each with its source and page.

import data from "./law.json" with { type: "json" };
import { taxLaw, type TaxLaw } from "../tax/law.ts";

type Figures = typeof data.figures;
/** One number, list or table for every figure in law.json, under its name there. What each one means stands there too. */
export type BenefitLaw = { readonly [Name in keyof Figures]: Figures[Name]["steps"][number]["value"] };

/** Both laws a household needs. Taxes change on 1 January only, benefits also within a year. */
export type HouseholdLaw = { readonly tax: TaxLaw; readonly benefits: BenefitLaw };

/** @param day as in 2026-07-01 */
export function benefitLaw(day: string): BenefitLaw {
  const { first, last } = data.days;
  if (!/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(day)) throw new Error(`not a day as in 2026-07-01: ${day}`);
  if (day < first || day > last) throw new Error(`no German benefit law for ${day}: law.json covers ${first} to ${last}`);
  const inForce = (steps: readonly { readonly from: string; readonly value: unknown }[]) => steps.findLast((step) => step.from <= day)?.value;
  return Object.fromEntries(Object.entries(data.figures).map(([name, { steps }]) => [name, inForce(steps)])) as unknown as BenefitLaw;
}

export function householdLaw(day: string): HouseholdLaw {
  return { benefits: benefitLaw(day), tax: taxLaw(Number(day.slice(0, 4))) };
}
