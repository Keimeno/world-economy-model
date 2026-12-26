// The pension of one life: income pension (accounts without savings), premium pension (saved), guarantee pension and supplement for low pensions
// (55 to 74 a kap. SFB), and the works pension ITP 1 of the collective agreement for salaried employees in private companies.
// The person has always lived in the country and is not married. The first month follows the law to the letter: what was earned in the last year before
// the pension is not on the public accounts yet (62 kap. 30 §) and is added a year later. `complete` counts it at once.
import type { Economy, Pension, WorkingLife } from "../../../packages/lives/index.ts";
import { earnedYears, type Earned } from "./earned.ts";
import { incomeBase, incomeIndex, joiningIndex, NEW_LAW, payoutGrowth, priceBase, rule, supplementSteps } from "./law.ts";
import { incomeDivisor, inheritance, MID_MONTH, OLDEST, paidYears, premiumDivisor, riskFrom, type DeathRisk } from "./life.ts";

/** A person at the year for which accounts and divisors are wanted. */
type At = { readonly birthYear: number; readonly targetYear: number; readonly year: number; readonly economy: Economy };

const riskIn = (year: number, { yearsToLive }: Economy): DeathRisk => riskFrom((age) => yearsToLive(age, year));
/** Risks of one group of people as it grows older. */
const riskOfBirth = (birthYear: number, { yearsToLive }: Economy): DeathRisk => (age) => riskFrom((a) => yearsToLive(a, birthYear + age))(age);

/** The middle of the five years of statistics that the law takes for divisors and for the last inheritances (62 kap. 17 § SFB). */
function statisticsYear({ targetYear, year }: At): number {
  const gap = rule(year < targetYear ? "table_gap_early" : "table_gap", 2026), long = rule("table_years_old", 2026);
  return targetYear - gap - (long + 1) / 2;
}

/** Growth from inheritances in one year. Until five years before the target age the dead of that year decide, later the statistics (62 kap. 12-17 §§). */
function inherited(at: At): number {
  const own = at.targetYear - at.year >= rule("own_gains_until", 2026);
  return inheritance(riskIn(own ? at.year : statisticsYear(at), at.economy), at.year - at.birthYear);
}

/** What a krona of each year has become at the start: result[i] for the year i years before the last one. */
function growths(years: number, factor: (yearsBack: number) => number): number[] {
  const result = [1];
  for (let back = 1; back < years; back += 1) result.push(result.at(-1)! * factor(back - 1));
  return result;
}

type Rights = (earned: Earned) => number;
/** Credits for children give the whole 18.5% here until saving began, and until five good years of work are reached (47 § lag 1998:675, 61 kap. 8 § SFB). */
const incomeRights: Rights = ({ year, income, child, settled }) =>
  rule("income_right", year) * income + rule(year >= NEW_LAW && settled ? "income_right" : "child_right", year) * child;
const premiumRights: Rights = ({ year, income, child, settled }) =>
  rule("premium_right", year) * income + (year >= NEW_LAW && settled ? rule("premium_right", year) * child : 0);
const allRights: Rights = ({ year, income, child }) => rule("guarantee_right", year) * (income + child);

/** What accounts win in a year apart from the index: from the dead, less the running costs. For years before 1999 there is neither (3 § and 36 § LIPP). */
const yearlyGain = (at: At): number => (at.year < NEW_LAW ? 1 : inherited(at) * (1 - rule("upkeep_income", at.year)));

/** Income pension account on 1 January of the year (62 kap. 5 § and 30 §). Each year's right comes in a year later at the index of that year. */
function incomeAccount(earned: readonly Earned[], rights: Rights, at: At, complete: boolean): number {
  const { year, economy } = at, now = incomeIndex(year, economy), last = year - 1;
  const growth = growths(earned.length, (back) => yearlyGain({ ...at, year: last - back }));
  return sum(earned.map((one) => (one.year > last || (one.year === last && !complete) ? 0
    : (rights(one) * now * growth[last - one.year]!) / joiningIndex(one.year + 1, economy))));
}

type PaidIn = { readonly year: number; readonly amount: number };

/**
 * Savings at the start of the pension, after `part` of its year. Those who live share what the dead leave, as the insurers do by default. `invested` is
 * the share of its own year in which a contribution earns: half of it if it is paid every month.
 */
function savings(paid: readonly PaidIn[], { birthYear, year, economy }: At, part: number, invested: number): number {
  const amounts = new Map(paid.map((one) => [one.year, one.amount])), first = paid[0]?.year ?? year;
  let saved = 0;
  for (let then = first; then <= year; then += 1) {
    const length = then === year ? part : 1;
    const grows = (1 + economy.savingsReturn(then)) * inheritance(riskIn(then, economy), then - birthYear);
    saved = saved * grows ** length + (amounts.get(then) ?? 0) * grows ** (length * invested);
  }
  return saved;
}

const sum = (list: readonly number[]): number => list.reduce((total, x) => total + x, 0);

/** Guarantee pension a year (67 kap. 21-25 §§). `counted` is the income pension it looks at, a year. */
export function guaranteePension(counted: number, base: number, year: number, { single = true, yearsLived = 40 } = {}): number {
  const who = single ? "single" : "married", share = Math.min(1, yearsLived / rule("guarantee_years", year)) * base;
  const basic = rule(`guarantee_basic_${who}`, year) * share, full = rule(`guarantee_full_until_${who}`, year) * share;
  return Math.max(0, basic - Math.min(counted, full) - rule("guarantee_taper", year) * Math.max(0, counted - full));
}

/** Supplement to the income pension a year (74 a kap. 13 § and 17 §), for people born in 1945 or later. */
export function supplement(counted: number, yearsWithIncome: number, year: number, economy: Economy): number {
  const amount = supplementSteps(year, economy).findLast(({ from }) => counted >= from)?.amount ?? 0;
  return amount * Math.min(1, yearsWithIncome / rule("supplement_years", year));
}

/** Paid in by the employer in a year (ITP 1, 7.1): 4.5% up to 7.5 income base amounts, 30% above them up to 30. */
export function worksContribution(pay: number, year: number, economy: Economy): number {
  const base = incomeBase(year, economy), step = rule("works_step", year) * base, most = rule("works_most", year) * base;
  return rule("works_low", year) * Math.min(pay, step) + rule("works_high", year) * Math.max(0, Math.min(pay, most) - step);
}

const MONTHLY = 0.5;

/** The agreement leaves the size to the insurer; interest here is that of the insurer who gets everybody that does not choose. Employers pay in every month. */
function worksPension(earned: readonly Earned[], at: At, startAge: number): number {
  const part = startAge - Math.floor(startAge), paid = earned.map(({ year, pay }) => {
    const age = year - at.birthYear, open = age >= rule("works_from_age", year) && age < rule("works_until_age", year);
    return { year, amount: open ? worksContribution(pay, year, at.economy) * (year === at.year ? part : 1) : 0 };
  });
  const first = rule("works_interest_first", 2026), later = rule("works_interest_later", 2026), turn = rule("works_interest_first_years", 2026);
  const worth = (years: number): number => (1 + first) ** -Math.min(years, turn) * (1 + later) ** -Math.max(0, years - turn);
  return savings(paid, at, part, MONTHLY) / paidYears(riskOfBirth(at.birthYear, at.economy), startAge, worth, MID_MONTH);
}

/** Guarantee and supplement, both only from the target age on. They look at the income pension that all rights would have given from that age. */
function forLowPensions(earned: readonly Earned[], at: At, complete: boolean): { readonly guarantee: number; readonly supplement: number } {
  const { targetYear, year, birthYear, economy } = at;
  if (year < targetYear) return { guarantee: 0, supplement: 0 };
  const then = { ...at, year: targetYear }, before = earned.filter((one) => one.year < targetYear);
  const atTarget = incomeAccount(before, allRights, then, complete) / incomeDivisor(riskIn(statisticsYear(then), economy), targetYear - birthYear, targetYear);
  const counted = atTarget * payoutGrowth(targetYear, year, economy);
  const years = earned.filter((one) => one.income > 0 && one.year < year - (complete ? 0 : 1)).length;
  return { guarantee: guaranteePension(counted, priceBase(year, economy), year), supplement: supplement(counted, years, year, economy) };
}

function check({ name, birthYear, from, pay, births }: WorkingLife, startAge: number): void {
  const possible = Number.isInteger(birthYear) && Number.isInteger(from) && from >= 1 && births.every((age) => age >= 0 && age < Infinity);
  if (!possible || pay.some((share) => !(share >= 0 && share < Infinity))) throw new Error(`${name}: not a working life`);
  const earliest = rule("earliest_age", birthYear) * 12; // throws for years of birth that are not in the law's table
  if (!Number.isInteger(startAge) || startAge < earliest) throw new Error(`${name}: no pension at ${startAge / 12}, the earliest age is ${earliest / 12}`);
  if (startAge >= OLDEST * 12) throw new Error(`${name}: a start at ${startAge / 12} is not worked out; the law sets no limit`);
}

/** Every scheme in the first month, in kronor of that year. */
export function pensionOf(life: WorkingLife, startAge: number, economy: Economy, { complete = false } = {}): Pension {
  check(life, startAge);
  const { birthYear } = life, targetAge = rule("target_age", birthYear), year = birthYear + Math.floor(startAge / 12);
  const at = { birthYear, targetYear: birthYear + targetAge, year, economy }, age = startAge / 12;
  const untilStart = earnedYears(life, year + 1, targetAge, economy), earned = untilStart.filter((one) => one.year < year);
  // Credits for children need five years with an income of two base amounts at some time (62 kap. 38 §).
  const counted = earned.at(-1)?.settled ? earned : earned.map((one) => ({ ...one, child: 0 }));
  const saved = counted.filter((one) => complete || one.year < year - 1).map((one) => ({ year: one.year, amount: premiumRights(one) }));
  const yearly = {
    income: incomeAccount(counted, incomeRights, at, complete) / incomeDivisor(riskIn(statisticsYear(at), economy), age, year),
    premium: savings(saved, at, age - Math.floor(age), 0) / premiumDivisor(riskOfBirth(birthYear, economy), age, year),
    ...forLowPensions(counted, at, complete),
    works: worksPension(untilStart, at, age),
  };
  return { startAge, parts: Object.fromEntries(Object.entries(yearly).map(([scheme, amount]) => [scheme, amount / 12])) };
}
