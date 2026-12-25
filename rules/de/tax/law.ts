// The figures of German tax and contribution law that were in force in a year. They are data in law.json, each with its source.

import data from "./law.json" with { type: "json" };

/** The curve of the income tax in euros a year, zone by zone, as section 32a (1) EStG prints it. */
export type Tariff = {
  readonly basicAllowance: number;
  readonly zone2Limit: number;
  readonly zone3Limit: number;
  readonly zone4Limit: number;
  readonly zone2: readonly [a: number, b: number];
  readonly zone3: readonly [a: number, b: number, c: number];
  readonly zone4: readonly [rate: number, takenOff: number];
  readonly zone5: readonly [rate: number, takenOff: number];
};

/** One number for every other figure in law.json, under its name there. What each one means stands there too. */
export type TaxLaw = Tariff & { readonly [Name in Exclude<keyof typeof data.figures, keyof Tariff>]: number };

type Step = { readonly from: number; readonly value: number | readonly number[] };

export function taxLaw(year: number): TaxLaw {
  const { first, last } = data.years;
  if (!(year >= first && year <= last)) throw new Error(`no German tax law for ${year}: law.json covers ${first} to ${last}`);
  const inForce = (steps: readonly Step[]) => steps.findLast((step) => step.from <= year)?.value;
  return Object.fromEntries(Object.entries(data.figures).map(([name, { steps }]) => [name, inForce(steps)])) as unknown as TaxLaw;
}

/**
 * Taxed share of a pension by the year it started (section 22 EStG). It fits new pensions: the free part is then fixed in euros,
 * so every later rise is taxed in full and the share of an older pension is higher.
 */
export function pensionTaxableShare(startYear: number): number {
  const { first, last, byStartYear } = data.pensionTaxableShare;
  const shares: Readonly<Record<string, number>> = byStartYear;
  const share = shares[Math.min(Math.max(startYear, first), last)];
  if (share === undefined) throw new Error(`not a year in which a pension can start: ${startYear}`);
  return share;
}
