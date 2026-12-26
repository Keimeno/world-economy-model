// What counts for the pension in each year of a life: pay after the pension contribution, and amounts credited for small children (59 and 60 kap. SFB).
// Left out: credits for studies, military service and disability benefits, and pay that is not earned in a job.
import type { Economy, WorkingLife } from "../../../packages/lives/index.ts";
import { incomeBase, incomeIndex, NEW_LAW, priceBase, rule } from "./law.ts";

/** Pensionable income and credits of a calendar year, in kronor of that year. */
export type Earned = { readonly year: number; readonly pay: number; readonly income: number; readonly child: number; readonly settled: boolean };

const down = (kronor: number): number => Math.floor(kronor / 100 + 1e-7) * 100;

/** The employee's pension contribution (lag 1994:1744, 2-3 §§): 48,900 kronor at most in 2027. */
export function generalContribution(pay: number, year: number, economy: Economy): number {
  const counted = Math.min(pay, rule("contribution_ceiling", year) * incomeBase(year, economy));
  return Math.ceil((counted * rule("general_contribution", year)) / 100 - 0.5 - 1e-7) * 100;
}

/** Income of 1960 to 1998: pension points plus one, times the base amount. So all pay counts, but nothing at all up to one base amount (10 § LIPP). */
function incomeBefore1999(pay: number, year: number, economy: Economy): number {
  const base = incomeBase(year, economy);
  return pay <= base ? 0 : Math.min(Math.round(pay / 100) * 100, rule("ceiling", year) * base);
}

/** Pensionable income (PGI): pay less that contribution, up to 7.5 income base amounts; nothing if the income is very small (59 kap. 5 §). */
export function pensionableIncome(pay: number, year: number, economy: Economy): number {
  if (year < NEW_LAW) return incomeBefore1999(pay, year, economy);
  if (pay < rule("least_income", year) * priceBase(year, economy)) return 0;
  return Math.min(down(pay) - generalContribution(pay, year, economy), rule("ceiling", year) * incomeBase(year, economy));
}

/** What the income of a year lacks: against the income before the birth, and against three quarters of the average income (60 kap. 43-52 §§). */
export const missingIncome = (income: number, beforeBirth: number, average: number, year: number): number =>
  down(Math.max(0, beforeBirth - income, rule("child_share", year) * average - income));

/** Credit for a year with a child below four: that, or one income base amount if it is more, up to the ceiling (60 kap. 5 §, 42 § and 53 §). */
export function childCredit(income: number, beforeBirth: number, year: number, economy: Economy): number {
  const base = incomeBase(year, economy), missing = missingIncome(income, beforeBirth, averageIncome(year, economy), year);
  return Math.max(0, Math.min(Math.max(missing, rule("child_flat", year) * base), rule("ceiling", year) * base - income));
}

/** One known year for the old way of counting and one for the new; the others follow the income index. */
export function averageIncome(year: number, economy: Economy): number {
  const known = year < NEW_LAW ? 1984 : 2023;
  return (rule("average_income", known) * incomeIndex(year, economy)) / incomeIndex(known, economy);
}

/** All years from the first pay or child to the year before the pension starts. */
export function earnedYears(life: WorkingLife, until: number, targetAge: number, economy: Economy): Earned[] {
  const { birthYear, from, pay, births } = life, born = births.map((age) => birthYear + Math.floor(age));
  const first = birthYear + Math.min(from, ...births.map(Math.floor));
  const payIn = (year: number): number => (pay[year - birthYear - from] ?? 0) * economy.averagePay(year);
  const incomeIn = (year: number): number => (year < first ? 0 : pensionableIncome(payIn(year), year, economy));
  let fullYears = 0;
  return Array.from({ length: Math.max(0, until - first) }, (_, i) => {
    const year = first + i, income = incomeIn(year);
    if (income >= rule("child_least_income", year) * incomeBase(year, economy)) fullYears += 1;
    const small = born.filter((birth) => year >= birth && year < birth + rule("child_years", year));
    const kept = small.map((birth) => (incomeIn(birth - 1) * priceBase(year, economy)) / priceBase(birth - 1, economy));
    const child = small.length > 0 && year < birthYear + targetAge ? childCredit(income, Math.max(...kept), year, economy) : 0;
    return { year, pay: payIn(year), income, child, settled: fullYears >= rule("child_least_years", year) };
  });
}
