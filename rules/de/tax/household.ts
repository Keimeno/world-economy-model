// Taxes and contributions of a household of employees and pensioners in one year, as wage tax withholds them during the year.
// For a couple in which one partner cannot use every deduction the yearly tax return gives a little back (up to about 15 euros with
// one earner). Not covered: church tax, allowances for children, other income, benefits.

import { contributionsOf, total } from "./contributions.ts";
import type { Contributions, Insured } from "./contributions.ts";
import type { TaxLaw } from "./law.ts";
import { incomeTax, solidaritySurcharge } from "./tariff.ts";

export type Person = Insured & {
  /** Taxed share of the pension, for new pensions `pensionTaxableShare(start year)`. */
  readonly pensionTaxableShare: number;
};

export type HouseholdTaxes = {
  readonly taxableIncome: number;
  readonly incomeTax: number;
  readonly solidarity: number;
  /** One entry per person. */
  readonly contributions: readonly Contributions[];
  /** Pay and pensions less taxes and contributions. */
  readonly takeHome: number;
};

/** One person, or a married couple taxed together. A partner without pay or pension is insured for free. */
export function householdTaxes(law: TaxLaw, people: readonly [Person] | readonly [Person, Person]): HouseholdTaxes {
  const gross = people.reduce((sum, { salary, pension }) => sum + salary + pension, 0);
  if (!(gross > 0)) throw new Error("nobody in this household has pay or a pension, and voluntary health insurance is not covered");
  const couple = people.length === 2;
  const insured = people.map((person) => contributionsOf(law, person));
  const taxableIncome = people.reduce((sum, person, i) => sum + taxableIncomeOf(law, person, insured[i]!.deductible), 0);
  const tax = incomeTax(law, taxableIncome, couple);
  const solidarity = solidaritySurcharge(law, tax, couple);
  const contributions = insured.map(({ paid }) => paid);
  const takeHome = gross - tax - solidarity - contributions.reduce((sum, paid) => sum + total(paid), 0);
  return { taxableIncome, incomeTax: tax, solidarity, contributions, takeHome };
}

function taxableIncomeOf(law: TaxLaw, person: Person, deductible: number): number {
  const pay = Math.max(0, person.salary - law.employeeLumpSum);
  const pension = Math.max(0, person.pension * person.pensionTaxableShare - law.pensionLumpSum);
  return Math.max(0, pay + pension - deductible - law.specialExpensesLumpSum);
}
