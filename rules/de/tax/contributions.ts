// What employees and pensioners pay into the statutory insurances, and how much of it comes off their taxable income.
// Not covered: civil servants, the self-employed, private health insurance, Minijobs, company pensions, and work past the regular
// retirement age, for which contributions and tax have rules of their own.

import type { TaxLaw } from "./law.ts";

export type Insured = {
  /** Gross pay a year from a job with social insurance, 0 without one. */
  readonly salary: number;
  /** Pay of a normal month in a job that lasts all year. Contributions are reduced below 2,000 euros, but only if this is given. */
  readonly monthlyPay?: number;
  /** Pension a year from the statutory insurance, before contributions, 0 without one. */
  readonly pension: number;
  readonly age?: number;
  /** Never had a child. */
  readonly childless: boolean;
  readonly childrenUnder25?: number;
  /** Works in Saxony, where employees pay more of the care insurance. */
  readonly saxony?: boolean;
};

export type Contributions = { readonly pension: number; readonly unemployment: number; readonly health: number; readonly care: number };

export const total = (paid: Contributions): number => paid.pension + paid.unemployment + paid.health + paid.care;

export function contributionsOf(law: TaxLaw, person: Insured): { readonly paid: Contributions; readonly deductible: number } {
  const rates = employeeRates(law, person);
  const onPay = contributionsOnPay(law, rates, contributoryPay(law, person));
  const onPension = contributionsOnPension(law, person);
  const paid = { ...onPay, health: onPay.health + onPension.health, care: onPay.care + onPension.care };
  return { paid, deductible: deductible(law, rates, person.salary, onPay, paid) };
}

/** Employees pay half, except for the extras in care insurance. */
function employeeRates(law: TaxLaw, person: Insured): Contributions {
  const alone = person.saxony ? law.careSaxonyRate : 0;
  return {
    pension: law.pensionRate / 2,
    unemployment: law.unemploymentRate / 2,
    health: sum(law.healthRate, law.healthExtraRate) / 2,
    care: alone + (law.careRate - alone) / 2 + careForChildren(law, person),
  };
}

/** More without children, less for the second to the fifth child under 25 (section 55 (3) SGB XI). */
function careForChildren(law: TaxLaw, { childless, childrenUnder25 = 0, age = Infinity }: Insured): number {
  if (childless) return age < law.careChildlessFromAge ? 0 : law.careChildlessRate;
  return -law.careChildDiscountRate * Math.max(0, Math.min(childrenUnder25, law.careDiscountLastChild) - 1);
}

/** Just above a Minijob contributions are due on almost nothing, from 2,000 euros a month on all of the pay (section 20 (2a) SGB IV). */
function contributoryPay(law: TaxLaw, { salary, monthlyPay = Infinity }: Insured): number {
  const { minijobLimitMonthly: lower, transitionZoneLimitMonthly: upper } = law;
  if (monthlyPay <= lower || monthlyPay >= upper) return salary;
  const oneOffPay = Math.max(0, salary - 12 * monthlyPay);
  return (12 * (monthlyPay - lower) * upper) / (upper - lower) + oneOffPay;
}

function contributionsOnPay(law: TaxLaw, rates: Contributions, pay: number): Contributions {
  const upToPensionCeiling = Math.min(pay, law.pensionCeiling);
  const upToHealthCeiling = Math.min(pay, law.healthCeiling);
  return {
    pension: upToPensionCeiling * rates.pension,
    unemployment: upToPensionCeiling * rates.unemployment,
    health: upToHealthCeiling * rates.health,
    care: upToHealthCeiling * rates.care,
  };
}

/** Pensioners pay half of health and all of care insurance, on what the ceiling leaves after pay (section 249a SGB V, section 59 SGB XI). */
function contributionsOnPension(law: TaxLaw, person: Insured): Pick<Contributions, "health" | "care"> {
  const base = Math.min(person.pension, Math.max(0, law.healthCeiling - person.salary));
  return { health: (base * sum(law.healthRate, law.healthExtraRate)) / 2, care: base * (law.careRate + careForChildren(law, person)) };
}

/**
 * What comes off taxable income (section 39b (2) sentence 5 no. 3 EStG): on a pension the contributions paid; on pay those due on all of
 * it, health insurance without the part that buys sick pay, and unemployment insurance only as far as a cap leaves room.
 */
function deductible(law: TaxLaw, rates: Contributions, salary: number, onPay: Contributions, paid: Contributions): number {
  const onAllPay = contributionsOnPay(law, rates, salary);
  const withoutSickPay = sum(law.healthReducedRate, law.healthExtraRate) / 2;
  const healthAndCareOnPay = Math.min(salary, law.healthCeiling) * (withoutSickPay + rates.care);
  const healthAndCare = paid.health + paid.care - (onPay.health + onPay.care) + healthAndCareOnPay;
  const underCap = Math.min(law.otherInsuranceCap, healthAndCare + onAllPay.unemployment);
  return onAllPay.pension + healthAndCare + Math.max(0, underCap - healthAndCare);
}

/** Shares of the law added up without the dust of binary numbers, in which 0.146 + 0.025 is not quite 0.171. */
const sum = (a: number, b: number): number => Math.round((a + b) * 10 ** 12) / 10 ** 12;
