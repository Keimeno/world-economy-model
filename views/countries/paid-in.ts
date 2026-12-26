// What employee and employer pay in for a year of work, by country and scheme, in money of the year. Money from taxes is not in it, and neither is what the
// Swedish employer pays above the ceiling: that is a tax and earns nothing.
import { averageOfLaw, country as germany } from "../../cases/de/country.ts";
import type { Economy } from "../../packages/lives/index.ts";
import { inLaw as austrian, yearlyCeiling } from "../../rules/at/pension/law.ts";
import { mostPoints } from "../../rules/de/pension/points.ts";
import { amountIn as danishAmount, LAW as DANISH, rateIn, rule as danish } from "../../rules/dk/pension/law.ts";
import { ceiling as frenchCeiling, firstOf, inLaw, LAW as FRENCH } from "../../rules/fr/pension/law.ts";
import { ALL_KNOWN, amountIn as dutchAmount, fixed, valueOn } from "../../rules/nl/pension/law.ts";
import { insuredPay } from "../../rules/nl/pension/works.ts";
import { incomeBase, rule as swedish } from "../../rules/se/pension/law.ts";
import { worksContribution } from "../../rules/se/pension/pension.ts";
import type { Place } from "./economy.ts";
import figures from "./figures.json" with { type: "json" };
import { DUTCH } from "./systems.ts";

export type Shares = Readonly<Record<string, number>>;
export type PaidIn = { readonly employee: Shares; readonly employer: Shares };
/** `pay` in money of the year, for somebody who reaches `age` in it. */
type Rule = (pay: number, year: number, age: number, economy: Economy) => PaidIn;

/** Rates that are written down from this year on stand for all earlier years as well. */
const AUSTRIA_FROM = 2005, SWEDEN_FROM = 2001, FRANCE_FROM = 2026, DUTCH_DAY = "2026-01-01";

const forGermany: Rule = (pay, year, _, economy) => {
  const { employee, employer } = germany.contributions(year), counted = Math.min(pay, mostPoints(year) * averageOfLaw(year, economy));
  return { employee: { points: employee.points! * counted }, employer: { points: employer.points! * counted } };
};

const forAustria: Rule = (pay, year, _, economy) => {
  const counted = Math.min(pay, yearlyCeiling(year, economy)), rate = (what: string) => austrian(what, Math.max(year, AUSTRIA_FROM));
  return { employee: { account: rate("contributionEmployee") * counted }, employer: { account: rate("contributionEmployer") * counted } };
};

/** The rate that buys points is known since 1973. What is paid for it on top, and all other rates, are those of 2026. */
const forFrance: Rule = (pay, year, _, economy) => {
  const law = (what: string, when = Math.max(year, FRANCE_FROM)): number => inLaw(FRENCH, what, firstOf(when)), limit = frenchCeiling(FRENCH, year, economy);
  const below = Math.min(pay, limit), above = Math.max(0, Math.min(pay, limit * law("pointCeilings", year)) - limit);
  const buying = (what: string): number => law(what, year) / law(what);
  const of = (who: "employee" | "employer") => {
    const high = figures.aboveFrenchCeiling[who];
    return {
      base: law(`${who}Base`) * below + law(`${who}BaseAll`) * pay,
      points: (law(`${who}Points`) * buying("pointRateBelow") + law(`${who}Balance`)) * below + (high.points * buying("pointRateAbove") + high.balance) * above,
    };
  };
  return { employee: of("employee"), employer: of("employer") };
};

/** The split of the works pension is the OECD's: one third from the employee (table 8.1, page 223). */
const DUTCH_EMPLOYEE = 1 / 3;
const forNetherlands: Rule = (pay, year, _, { averagePay }) => {
  const amount = (what: string): number => dutchAmount(what, year, averagePay, ALL_KNOWN);
  const works = DUTCH.rate * insuredPay(pay, amount(DUTCH.threshold), amount("works_pay_limit"));
  const basic = valueOn("basic_rate", DUTCH_DAY) * Math.min(pay, (fixed("basic_rate_limit") * averagePay(year)) / averagePay(2026));
  return { employee: { basic, works: works * DUTCH_EMPLOYEE }, employer: { works: works * (1 - DUTCH_EMPLOYEE) } };
};

const forSweden: Rule = (pay, year, age, economy) => {
  const when = Math.max(year, SWEDEN_FROM), counted = Math.min(pay, swedish("contribution_ceiling", when) * incomeBase(year, economy));
  const works = age >= swedish("works_from_age", year) && age < swedish("works_until_age", year) ? worksContribution(pay, year, economy) : 0;
  const rate = (what: string): number => swedish(what, when) * counted;
  return { employee: { public: rate("general_contribution") }, employer: { public: rate("employer_contribution"), works } };
};

/** Contributions to works pensions as they really were: 0.9% in 1993, 12% from 2009 on, now 13%. Before 2009 the split is taken to be one third to two. */
const forDenmark: Rule = (pay, year, _, economy) => {
  const whole = rateIn(DANISH, "occupationalContribution", year), known = rateIn(DANISH, "occupationalEmployeeShare", year);
  const own = known === 0 ? whole / 3 : known, atp = pay > 0 ? 12 * danishAmount(DANISH, "atpContribution", year, economy) : 0;
  const ownAtp = atp * danish(DANISH, "atpEmployeeShare");
  return { employee: { atp: ownAtp, occupational: own * pay }, employer: { atp: atp - ownAtp, occupational: (whole - own) * pay } };
};

const RULES: Readonly<Record<Place, Rule>> = {
  DE: forGermany, AT: forAustria, NL: forNetherlands, FR: forFrance, SE: forSweden, DK: forDenmark,
};

/** Paid in for a full year of work at `multiple` times average pay, as shares of average pay. */
export function paidIn(place: Place, multiple: number, year: number, age: number, economy: Economy): PaidIn {
  const average = economy.averagePay(year), { employee, employer } = RULES[place](multiple * average, year, age, economy);
  const shares = (amounts: Shares): Shares => Object.fromEntries(Object.entries(amounts).map(([scheme, amount]) => [scheme, amount / average]));
  return { employee: shares(employee), employer: shares(employer) };
}
