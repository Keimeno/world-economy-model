// Housing benefit (Wohngeld, WoGG): the formula, the rent that counts and the income that counts. All amounts are euros a month.
// Not covered: savings, home owners' costs beyond the amount handed in, income that the act counts by halves, maintenance paid to others.

import type { BenefitLaw } from "./law.ts";
import { sum, wholeEuros } from "./money.ts";

export type Tenant = {
  /** Pay from a job with social insurance, and pensions of the statutory insurance, each before tax and contributions. */
  readonly pay?: number;
  readonly pension?: number;
  /** Pay from a Minijob taxed by the employer, unemployment benefit, maintenance, advance on maintenance: counted without lump sums. */
  readonly other?: number;
  readonly paysIncomeTax?: boolean;
  readonly paysHealthInsurance?: boolean;
  readonly paysPensionInsurance?: boolean;
  /** Child under 25 of somebody in the household: own pay stays free up to a limit. */
  readonly childWithPay?: boolean;
  /** Degree of disability of 100. */
  readonly severelyDisabled?: boolean;
  readonly insured33Years?: boolean;
};

export type HousingCase = {
  /** Everybody who counts. Children without income are entries without amounts. */
  readonly people: readonly Tenant[];
  /** People in the same home who live on basic support. They pay their part of the rent, but do not count. */
  readonly shutOut?: number;
  /** One adult lives alone with children, one of them under 18. */
  readonly singleParent?: boolean;
  /** Rent with side costs, but without heating and hot water, for the whole home. */
  readonly rent: number;
  /** 1 to 7, from the list of towns in the regulation. */
  readonly rentLevel: number;
};

export type HousingBenefit = { readonly countedRent: number; readonly countedIncome: number; readonly payment: number };

/** Lump sums for costs of work and for pensions a month, from the tax law (section 9a EStG). */
export type LumpSums = { readonly employeeLumpSum: number; readonly pensionLumpSum: number };

export function housingBenefit(law: BenefitLaw, tax: LumpSums, home: HousingCase): HousingBenefit {
  const countedRent = rentThatCounts(law, home);
  const countedIncome = incomeThatCounts(law, tax, home);
  return { countedRent, countedIncome, payment: housingFormula(law, home.people.length, countedRent, countedIncome) };
}

/** Rent up to the ceiling with the climate part, and the relief for heating on top (sections 11 and 12). */
export function rentThatCounts(law: BenefitLaw, { people, shutOut = 0, rent, rentLevel }: HousingCase): number {
  const everybody = people.length + shutOut;
  // From the 13th person on the formula works with the amounts for 12: a fixed sum is added at the end instead (section 19 (3)).
  const inTables = Math.min(people.length, law.housingA.length) + shutOut;
  const row = Math.min(inTables, law.rentCeilings.length) - 1;
  const more = inTables - 1 - row;
  const ceiling = law.rentCeilings[row]?.[rentLevel - 1];
  if (ceiling === undefined) throw new Error(`no highest rent for ${everybody} people at rent level ${rentLevel}`);
  const highest = ceiling + more * law.rentCeilingEachMore[rentLevel - 1]! + law.climatePart[row]! + more * law.climatePartEachMore;
  const heating = law.heatingRelief[row]! + more * law.heatingReliefEachMore;
  return (Math.min(rent, highest) + heating) * (people.length / everybody);
}

/** Total income a month (sections 13 to 17a). */
export function incomeThatCounts(law: BenefitLaw, tax: LumpSums, { people, singleParent }: HousingCase): number {
  const each = people.map((person) => incomeOf(law, tax, person) - allowancesOf(law, person));
  return Math.max(0, sum(each) - (singleParent ? law.housingSingleParentAllowance / 12 : 0));
}

function incomeOf(law: BenefitLaw, tax: LumpSums, person: Tenant): number {
  const { pay = 0, pension = 0, other = 0, paysIncomeTax, paysHealthInsurance, paysPensionInsurance } = person;
  const income = Math.max(0, pay - tax.employeeLumpSum / 12) + Math.max(0, pension - tax.pensionLumpSum / 12) + other;
  const deductions = [paysIncomeTax, paysHealthInsurance, paysPensionInsurance].filter(Boolean).length;
  return income * (1 - deductions * law.housingDeductionShare);
}

function allowancesOf(law: BenefitLaw, person: Tenant): number {
  const { pay = 0, other = 0, pension = 0, childWithPay, severelyDisabled, insured33Years } = person;
  return sum([
    severelyDisabled ? law.housingDisabilityAllowance / 12 : 0,
    childWithPay ? Math.min(pay + other, law.housingChildPayAllowance / 12) : 0,
    insured33Years ? pensionAllowance(law, pension) : 0,
  ]);
}

/** Section 17a. It equals the allowance in basic support, but stands in this act in euros a year. */
function pensionAllowance(law: BenefitLaw, pension: number): number {
  const free = law.housingPensionFree / 12;
  const cap = law.housingPensionCap * law.standardNeeds[0]!;
  return Math.min(cap, Math.min(pension, free) + law.housingPensionShare * Math.max(0, pension - free));
}

/** Section 19 with annexes 2 and 3: every step is cut to ten places, the result is rounded to whole euros. */
export function housingFormula(law: BenefitLaw, people: number, rent: number, income: number): number {
  const largest = law.housingA.length;
  const at = Math.min(people, largest) - 1;
  if (!(at >= 0)) throw new Error("nobody lives in this home");
  const m = Math.max(rent, law.leastRent[at]!);
  const y = Math.max(income, law.leastIncome[at]!);
  const z1 = tenPlaces(law.housingA[at]! + law.housingB[at]! * m + law.housingC[at]! * y);
  const z2 = tenPlaces(z1 * y);
  const benefit = wholeEuros(Math.max(0, tenPlaces(law.housingFactor * tenPlaces(m - z2)))) + Math.max(0, people - largest) * law.housingEachAbove12;
  // At most the rent that counts: until 2026 only for more than 12 people (section 19 (3)), from 2027 for everybody (section 19 (4)).
  const payment = people > law.housingUncappedUpTo ? Math.min(benefit, Math.floor(m)) : benefit;
  return payment < law.housingLeastPayment ? 0 : payment;
}

const tenPlaces = (x: number): number => Math.round(x * 10 ** 10) / 10 ** 10;
