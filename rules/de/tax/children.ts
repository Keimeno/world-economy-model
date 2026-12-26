// What children change in the income tax: the relief of single parents (section 24b EStG), and the comparison of the tax office between
// child benefit and the tax allowances for children (sections 31 and 32 (6) EStG). All amounts are euros a year.

import type { TaxLaw } from "./law.ts";
import { incomeTax, solidaritySurcharge } from "./tariff.ts";

/** These figures lie with the benefits, in rules/de/benefits/law.json. Child benefit is a month's amount there. */
export type ChildTaxLaw = {
  readonly childAllowance: number;
  readonly childCareAllowance: number;
  readonly singleParentTaxRelief: number;
  readonly singleParentTaxReliefEachMore: number;
  readonly childBenefit: number;
};

export type FamilyIncome = {
  /** Taxable income before anything for children, as `householdTaxes` gives it. */
  readonly taxableIncome: number;
  readonly children: number;
  /** A couple taxed together has both halves of every allowance. A parent alone has one half, or both if the other parent is dead or handed it over. */
  readonly parents: "couple" | "one parent, half the allowances" | "one parent, all allowances";
  /** Lives without another adult and so gets the relief for single parents. */
  readonly singleParent: boolean;
};

export type FamilyTax = {
  /** Income tax that is withheld during the year. The allowances for children are not in it. */
  readonly incomeTax: number;
  /** The surcharge always counts with the allowances for children (section 3 (2) SolzG). */
  readonly solidarity: number;
  /** Children for whom the allowances are worth more than child benefit. */
  readonly childrenWithAllowance: number;
  /** What the tax return gives back on top of child benefit. */
  readonly reliefBeyondBenefit: number;
  /** For each child: what the allowances lower the tax by, whether or not they are used. */
  readonly worthOfAllowances: readonly number[];
};

export function familyTax(tax: TaxLaw, law: ChildTaxLaw, income: FamilyIncome): FamilyTax {
  const { children, parents, singleParent } = income;
  if (!Number.isInteger(children) || children < 0) throw new Error(`not a number of children: ${children}`);
  if (singleParent && (children === 0 || parents === "couple")) throw new Error("only one adult with children gets the relief for single parents");
  const couple = parents === "couple";
  const relief = singleParent ? law.singleParentTaxRelief + (children - 1) * law.singleParentTaxReliefEachMore : 0;
  const taxable = Math.max(0, income.taxableIncome - relief);
  const halves = parents === "one parent, half the allowances" ? 1 : 2;
  const allowances = halves * (law.childAllowance + law.childCareAllowance);
  const benefit = (12 * law.childBenefit * halves) / 2;
  // The office compares child by child: the allowances of a second child fall on income that is taxed less.
  const taxWith = (count: number): number => incomeTax(tax, Math.max(0, taxable - count * allowances), couple);
  const worthOfAllowances = Array.from({ length: children }, (_, child) => taxWith(child) - taxWith(child + 1));
  const gains = worthOfAllowances.map((worth) => worth - benefit).filter((gain) => gain > 0);
  return {
    incomeTax: taxWith(0),
    solidarity: solidaritySurcharge(tax, taxWith(children), couple),
    childrenWithAllowance: gains.length,
    reliefBeyondBenefit: gains.reduce((sum, gain) => sum + gain, 0),
    worthOfAllowances,
  };
}
