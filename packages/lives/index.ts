// One working life and the economy around it, in a form that the pension law of every country can read. This file knows no country.

/** Everybody is born on 1 January, so years of life are calendar years. */
export type WorkingLife = {
  readonly name: string;
  readonly birthYear: number;
  /** Age in years at which work starts. */
  readonly from: number;
  /** Pay as a multiple of the average pay of the country, one entry for each year from then on; 0 is a year without work. */
  readonly pay: readonly number[];
  /** Age at the birth of each child this person raises. */
  readonly births: readonly number[];
};

/** Past years as published, later ones as assumed. Amounts are in the currency of the country, in money of the year. */
export type Economy = {
  /** Average gross pay of a full-time year. */
  readonly averagePay: (year: number) => number;
  /** Consumer prices on any base: only the ratio of two years counts. */
  readonly prices: (year: number) => number;
  /** What savings earn in a year after costs, as a share. */
  readonly savingsReturn: (year: number) => number;
  /** Years still to live on average at an age, men and women together unless the law of the country tells them apart. */
  readonly yearsToLive: (age: number, year: number) => number;
};

export type Pension = {
  /** Age in months at which it starts. */
  readonly startAge: number;
  /** A month at the start, before tax and contributions, by scheme, in money of that year. */
  readonly parts: Readonly<Record<string, number>>;
};

export type Country = {
  readonly place: string;
  /** Three letters, as in "SEK". */
  readonly currency: string;
  /** Regular age in months for a birth year, in the law of today. */
  readonly regularAge: (birthYear: number) => number;
  /** Compulsory schemes, and those that nearly every employee is in by collective agreement. Throws if the law gives no pension at this age. */
  readonly pensionOf: (life: WorkingLife, startAge: number, economy: Economy) => Pension;
  /** What is paid in on average pay, as shares of it, by scheme. */
  readonly contributions: (year: number) => { readonly employee: Readonly<Record<string, number>>; readonly employer: Readonly<Record<string, number>> };
};

export const total = (parts: Readonly<Record<string, number>>): number => Object.values(parts).reduce((sum, part) => sum + part, 0);

/** A career without gaps at the same multiple of average pay, from an age in years to an age in months. */
export function steadyLife(name: string, birthYear: number, from: number, untilMonths: number, pay = 1): WorkingLife {
  const years = Math.round(untilMonths / 12 - from);
  if (!(years > 0)) throw new Error(`${name}: work ends at ${untilMonths / 12}, before it starts at ${from}`);
  return { name, birthYear, from, pay: Array<number>(years).fill(pay), births: [] };
}

/** Gross pension in its first year against the pay that this person would have in that year. */
export function ofLastPay(pension: Pension, life: WorkingLife, economy: Economy): number {
  const last = life.pay.findLast((pay) => pay > 0);
  if (last === undefined) throw new Error(`${life.name}: no pay to compare with`);
  return (12 * total(pension.parts)) / (last * economy.averagePay(life.birthYear + Math.floor(pension.startAge / 12)));
}
