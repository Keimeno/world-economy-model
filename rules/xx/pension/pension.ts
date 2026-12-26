// The pension law of XX, a country that does not exist: every rule and every number is invented. It tests that the packages and blocks know no country.
// A flat pension by years of living in the country, an account that becomes a pension for life, and a regular age that follows life expectancy.
import { type Economy, type Pension, type WorkingLife } from "../../../packages/lives/index.ts";
import data from "./law.json" with { type: "json" };

export type Row = { readonly what: string; readonly from: string; readonly value: number; readonly unit: string; readonly moves: string };
/** Numbers of the law, each valid from its day until the next row of the same name. */
export type Law = readonly Row[];
export const LAW: Law = data.rows;

const yearOf = ({ from }: Row): number => Number(from.slice(0, 4));

/** The row in force in a year. Before the first one the first holds: nobody wrote down older laws. */
function row(law: Law, what: string, year: number): Row {
  const rows = law.filter((r) => r.what === what), found = rows.findLast((r) => yearOf(r) <= year) ?? rows[0];
  if (!found) throw new Error(`the law of XX has no "${what}"`);
  return found;
}
const number = (law: Law, what: string, year: number): number => row(law, what, year).value;

/** An amount of money in a year: it goes on with prices or with pay from the year of its row, back and forth. */
export function amount(law: Law, what: string, year: number, { prices, averagePay }: Economy): number {
  const found = row(law, what, year), by = { "with prices": prices, "with pay": averagePay }[found.moves];
  if (!by) throw new Error(`"${what}" does not say how it goes on: ${found.moves}`);
  return (found.value * by(year)) / by(yearOf(found));
}

/** The law with a changed number from a year on. */
export function changed(law: Law, what: string, from: number, value: number): Law {
  if (law.some((r) => r.what === what && yearOf(r) >= from)) throw new Error(`"${what}" already changes in ${from} or later`);
  return [...law, { ...row(law, what, from), from: `${from}-01-01`, value }];
}

/** All amounts of money times a factor, for the test on hidden amounts. */
export const inOtherUnits = (law: Law, times: number): Law => law.map((r) => (r.unit.startsWith("XXX") ? { ...r, value: r.value * times } : r));

/**
 * § 5: a share of every gain in years to live is added to the regular age. It is set in whole months when a birth year gets to 55, and it never falls.
 * Months by birth year.
 */
export function regularAges(law: Law, yearsToLive: Economy["yearsToLive"]): (birthYear: number) => number {
  const start = row(law, "age_start", 0), first = yearOf(start), setAt = number(law, "age_set_at", first), age = number(law, "age_measured_at", first);
  const months = [start.value];
  let most = yearsToLive(age, first);
  return (birthYear) => {
    for (let year = first + months.length; year <= birthYear + setAt; year += 1) {
      const now = yearsToLive(age, year);
      months.push(months.at(-1)! + 12 * number(law, "age_share", year) * Math.max(0, now - most));
      most = Math.max(most, now);
    }
    // A computer writes 744 months as 743.9999999: that is not one month less.
    return Math.floor(months[Math.max(0, birthYear + setAt - first)]! + 1e-6);
  };
}

/** § 2: share of the full flat pension after so many years in the country. */
export function residenceShare(law: Law, years: number, year: number): number {
  if (years < number(law, "residence_least", year)) return 0;
  return Math.min(1, years / number(law, "residence_full", year));
}

/** Years of living in the country that count for somebody who has always lived there. */
export const alwaysThere = (law: Law, ageInMonths: number, year: number): number => ageInMonths / 12 - number(law, "residence_from_age", year);

/** § 3: what is in the account at an age in months, from the pay of this life up to then. Interest comes for every year, then the payments of the year. */
export function balance(law: Law, life: WorkingLife, ageInMonths: number, economy: Economy): number {
  let saved = 0;
  for (let age = life.from; age < ageInMonths / 12; age += 1) {
    const year = life.birthYear + age, part = Math.min(1, ageInMonths / 12 - age);
    const pay = Math.min((life.pay[age - life.from] ?? 0) * economy.averagePay(year), amount(law, "account_pay_limit", year, economy));
    const rate = number(law, "account_employee", year) + number(law, "account_employer", year);
    saved = saved * (1 + economy.savingsReturn(year)) ** part + part * rate * pay;
  }
  return saved;
}

/** § 4: how many years of payments the account has to last for, less for the interest it still earns. */
export function annuityYears(law: Law, ageInMonths: number, year: number, { yearsToLive }: Economy): number {
  const years = yearsToLive(Math.floor(ageInMonths / 12), year), interest = number(law, "annuity_interest", year);
  return interest === 0 ? years : (1 - (1 + interest) ** -years) / interest;
}

/** Nobody can start before the regular age. A later start means more years in the country, more savings and fewer years to pay for. */
export function pensionOf(law: Law, life: WorkingLife, startAge: number, economy: Economy): Pension {
  const year = life.birthYear + Math.floor(startAge / 12), regular = regularAges(law, economy.yearsToLive)(life.birthYear);
  if (!(startAge >= regular)) throw new Error(`${life.name}: no pension at ${startAge} months, the regular age is ${regular}`);
  const flat = amount(law, "flat_full", year, economy) * residenceShare(law, alwaysThere(law, startAge, year), year);
  const account = balance(law, life, startAge, economy) / annuityYears(law, startAge, year, economy) / 12;
  return { startAge, parts: { flat, account } };
}

export const contributionRates = (law: Law, year: number) => (
  { employee: { account: number(law, "account_employee", year) }, employer: { account: number(law, "account_employer", year) } });
