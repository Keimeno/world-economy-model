// How many people pay contributions, weighted by what they earn, as the index used in Volumes.
import type { People } from "../people/types.ts";
import { bySex, GROUPS, groupOf, midYear, type BySex } from "./history.ts";
import type { Shares } from "./rates.ts";

/** Pay by age, compared with the average of all insured employees. */
export type RelativePay = BySex<Float64Array>;

/** One number per year of `people`, 1 in the first. The pay of an age and sex stays the same share of the average, so this moves only with who works. */
export function contributors(people: People, rates: (year: number) => Shares, pay: RelativePay): number[] {
  const volumes = people.men.map((_, i) => {
    const shares = rates(people.from + i), all = bySex((sex) => midYear(people[sex][i]!));
    return paid(all.men, shares.men, pay.men) + paid(all.women, shares.women, pay.women);
  });
  return volumes.map((volume) => volume / volumes[0]!);
}

const paid = (people: Float64Array, shares: Float64Array, pay: Float64Array): number => people.reduce((sum, n, age) => sum + n * shares[age]! * pay[age]!, 0);

/** Employees and their average pay by group, in the order of GROUPS: a survey that knows ages well, but not the insured pay. */
export type PaySurvey = BySex<{ readonly employees: readonly number[]; readonly pay: readonly number[] }>;
/** Average insured pay of those aged 20 to 54 and 55 to 64, from the pension insurance. */
export type InsuredPay = BySex<{ readonly younger: number; readonly older: number }>;

/** Ages follow the survey; the level of each sex, before and after 55, follows the insurance, where pay above the ceiling does not count. */
export function relativePay(survey: PaySurvey, insured: InsuredPay): RelativePay {
  const levels = bySex((sex) => {
    const { employees, pay } = survey[sex];
    const average = (from: number, to: number) => dot(employees.slice(from, to), pay.slice(from, to)) / employees.slice(from, to).reduce((a, b) => a + b, 0);
    const older = GROUPS.indexOf(55), younger = insured[sex].younger / average(1, older), old = insured[sex].older / average(older, older + 2);
    return pay.map((amount, group) => amount * (group < older ? younger : old));
  });
  const people = [...survey.men.employees, ...survey.women.employees],
    average = dot(people, [...levels.men, ...levels.women]) / people.reduce((a, b) => a + b, 0);
  return bySex((sex) => Float64Array.from({ length: 101 }, (_, age) => (age < 15 ? 0 : levels[sex][groupOf(age)]! / average)));
}

const dot = (a: readonly number[], b: readonly number[]): number => a.reduce((sum, x, i) => sum + x * b[i]!, 0);
