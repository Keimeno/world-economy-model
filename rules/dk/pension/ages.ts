// The age for the public pension (§ 1 a of the act on social pensions): fixed for everybody born up to 1974, later tied to how long people of 60 live.
import type { Economy } from "../../../packages/lives/index.ts";
import { LAW, rule, type Law } from "./law.ts";

/** Life expectancy as the age that people of 60 reach on average, in the two years before a decision. */
export type AgeReached = (decision: number) => number;

/** One decision (§ 1 a (3)): life expectancy plus 0.6 minus 14.5 years, to the nearest half year, never lower than before and at most a year higher. */
export function nextAge(before: number, ageReached: number, law: Law = LAW): number {
  const step = rule(law, "ageRuleStep");
  const aim = ageReached + rule(law, "ageRuleMargin") - rule(law, "ageRuleYearsOnPension");
  return Math.min(before + rule(law, "ageRuleMostAtOnce"), Math.max(before, Math.round(aim / step) * step));
}

/** The first year in which a decision that is still open counts. */
const FIRST_OPEN = 2045;

/** Ages by calendar year from 2045 on: what the rule gives with a life expectancy, or else what the ministry's commission expected from it. */
function ageInYear(law: Law, year: number, ageReached?: AgeReached): number {
  if (!ageReached) return rule(law, "expectedAge", `${year}-01-01`);
  let age = rule(law, "regularAge", "1974-01-01");
  for (let from = FIRST_OPEN; from <= year; from += rule(law, "ageRuleEvery")) age = nextAge(age, ageReached(from - rule(law, "ageRuleNotice")), law);
  return age;
}

/** Regular age in months by birth year: the first birthday or half birthday on which the age in force has been reached. */
export function regularAges(law: Law = LAW, ageReached?: AgeReached): (birthYear: number) => number {
  const step = rule(law, "ageRuleStep");
  return (birthYear) => {
    let age = rule(law, "regularAge", `${birthYear}-01-01`);
    if (birthYear + age < FIRST_OPEN) return age * 12;
    while (ageInYear(law, Math.floor(birthYear + age), ageReached) > age) age += step;
    return age * 12;
  };
}

/** Life expectancy at 60 from the years still to live, over the two years before the decision. */
export const reachedFrom = (yearsToLive: Economy["yearsToLive"], law: Law = LAW): AgeReached => (decision) => {
  const at = rule(law, "ageRuleMeasuredAt");
  return at + (yearsToLive(at, decision - 2) + yearsToLive(at, decision - 1)) / 2;
};
