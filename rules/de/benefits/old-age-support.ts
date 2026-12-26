// Basic support in old age and for people who can never work again (SGB XII, chapter 4). All amounts are euros a month.
// Not covered: savings, people who live with others than their partner, homes, extra needs other than the one for a walking disability.

import type { BenefitLaw } from "./law.ts";
import { cents, sum } from "./money.ts";

export type OldPerson = {
  /** Pension of the statutory insurance before contributions and tax. */
  readonly statePension: number;
  /** Company and private pensions, before contributions and tax. */
  readonly privatePension?: number;
  readonly grossPay?: number;
  /** Tax, contributions to health and care insurance and other costs that come off all of this. */
  readonly takenOff: number;
  /** At least 33 years of work, care or raising children in the insurance (Grundrentenzeiten). */
  readonly insured33Years?: boolean;
  /** Has a pass for a severe walking disability (mark G). */
  readonly walkingDisability?: boolean;
};

export type OldAgeSupport = { readonly need: number; readonly countedIncome: number; readonly payment: number };

/** One entry per person. What one partner has above the own need counts for the other (section 43 (1) sentence 2). */
export function oldAgeSupport(law: BenefitLaw, people: readonly [OldPerson] | readonly [OldPerson, OldPerson], housing: number): OldAgeSupport[] {
  const standard = law.standardNeeds[people.length - 1]!;
  const alone = people.map((person) => {
    const extra = person.walkingDisability ? cents(law.walkingDisabilityShare * standard) : 0;
    const need = standard + extra + cents(housing / people.length);
    return { need, countedIncome: cents(countedIncomeInOldAge(law, person)) };
  });
  const above = alone.map(({ need, countedIncome }) => Math.max(0, countedIncome - need));
  return alone.map(({ need, countedIncome }, i) => {
    const fromPartner = sum(above.filter((_, other) => other !== i));
    return { need, countedIncome: countedIncome + fromPartner, payment: cents(Math.max(0, need - countedIncome - fromPartner)) };
  });
}

export function countedIncomeInOldAge(law: BenefitLaw, person: OldPerson): number {
  const { statePension, privatePension = 0, grossPay = 0, takenOff, insured33Years } = person;
  const cap = law.oldAgeAllowanceCap * law.standardNeeds[0]!;
  const free = [
    insured33Years ? pensionAllowance(law, statePension) : 0, // section 82a
    pensionAllowance(law, privatePension), // section 82 (4)
    Math.min(cap, law.oldAgeEarnedShare * grossPay), // section 82 (3)
  ];
  return Math.max(0, statePension + privatePension + grossPay - takenOff - sum(free));
}

/** The first part of a pension and a share of the rest stay free, up to half of the standard need of one adult. */
export function pensionAllowance(law: BenefitLaw, pension: number): number {
  const rest = Math.max(0, pension - law.oldAgePensionFree);
  const cap = law.oldAgeAllowanceCap * law.standardNeeds[0]!;
  return Math.min(cap, Math.min(pension, law.oldAgePensionFree) + law.oldAgePensionShare * rest);
}
