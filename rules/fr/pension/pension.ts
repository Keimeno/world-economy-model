// The pension of one life from both compulsory schemes. Everybody is born on 1 January and has worked for private employers only.
import type { Economy, Pension, WorkingLife } from "../../../packages/lives/index.ts";
import {
  averageOfBest, cents, minimumPension, missingQuarters, paidYears, plainPension, quarterAfter, rate, workQuarters, type Durations,
} from "./base.ts";
import { byMinimumWage, ceiling, firstOf, inLaw, LAW, pointValue, type Law } from "./law.ts";
import { pointsFor, shareLeft } from "./points.ts";

/** One life at the start of its pension. */
type Start = {
  readonly law: Law; readonly life: WorkingLife; readonly economy: Economy;
  readonly age: number; readonly year: number; readonly month: number; readonly day: string;
};

/** The law of December 2026 holds for pensions from this day on. Older rules are not written down here. */
const FIRST_START = "2026-09-01";

/** Age in months from which everybody may start (L161-17-2). A full pension also takes the full duration, or the age of 67. */
export const legalAge = (birthYear: number, law: Law = LAW): number => inLaw(law, "legalAge", firstOf(birthYear));

const quartersUntil = ({ law, life, economy }: Start, age: number): number => workQuarters(law, paidYears(life, age, economy), economy);

/** Quarters for children go to the mother (L351-4). A life does not say who it is, so whoever raises children here counts as the mother. */
const childQuarters = ({ law, life, day }: Start): number => life.births.length * inLaw(law, "childQuarters", day);

function durations(start: Start): Durations {
  const paidIn = quartersUntil(start, start.age);
  return { paidIn, all: paidIn + childQuarters(start), full: inLaw(start.law, "fullQuarters", firstOf(start.life.birthYear)) };
}

/** Whoever began to work young and has paid in for the full duration may start earlier (L351-1-1). */
function longCareer(start: Start, { paidIn, full }: Durations): boolean {
  const { law, life, age, day } = start, birth = firstOf(life.birthYear);
  const children = life.births.length > 0 ? inLaw(law, "longCareerChildQuarters", day) : 0;
  if (paidIn + children < full) return false;
  return [16, 18, 20, 21].some((before) => {
    const early = quartersUntil(start, (before + 1) * 12); // to the end of the calendar year of this birthday
    const allowed = law.find((e) => e.what === `longCareerAge${before}` && e.from <= birth && birth <= (e.to ?? birth))?.value;
    return allowed !== undefined && early >= inLaw(law, "longCareerEarlyQuarters", birth) && age >= allowed;
  });
}

/**
 * Quarters of work that raise the pension: beyond the full duration and after the legal age (L351-1-2).
 * For parents that age is a year lower, though they may not start earlier (L351-1-2-1).
 */
function bonusQuarters(start: Start, { all, full }: Durations): number {
  const { law, life, age, day } = start, legal = legalAge(life.birthYear, law);
  const parent = life.births.length > 0 && legal >= inLaw(law, "parentBonusAge", day);
  const counted = 3 * quarterAfter(legal - (parent ? inLaw(law, "parentBonusMonths", day) : 0));
  return Math.max(0, Math.min(quartersUntil(start, age) - quartersUntil(start, counted), all - full));
}

function bestYears({ law, life, day }: Start): number {
  const what = life.births.length === 0 ? "bestYears" : life.births.length === 1 ? "bestYearsOneChild" : "bestYearsMoreChildren";
  return inLaw(law, what, day);
}

/** Euros a year from the general scheme. `points` is the pension of the other scheme: together they limit the minimum pension (L173-2). */
function basePension(start: Start, lasts: Durations, missing: number, points: number): number {
  const { law, life, economy, age, year, day } = start;
  const average = averageOfBest(law, paidYears(life, age, economy), year, bestYears(start), economy);
  const plain = plainPension(average, rate(law, missing, day), lasts.all, lasts.full);
  const room = 12 * byMinimumWage(law, "minimumPensionLimit", year, economy) - plain - points;
  const added = missing > 0 || plain === 0 ? 0 : Math.max(0, Math.min(minimumPension(law, lasts, year, economy) - plain, room));
  const most = inLaw(law, "mostOfCeiling", day) * ceiling(law, year, economy);
  return Math.min(plain + added, most) + plain * inLaw(law, "bonus", day) * bonusQuarters(start, lasts);
}

/** Euros a year from Agirc-Arrco. */
function pointsPension(start: Start, missing: number): number {
  const { law, life, economy, age, year, month, day } = start;
  const points = paidYears(life, age, economy).reduce((sum, paid) => sum + pointsFor(law, paid, economy), 0);
  return points * pointValue(law, year, month, economy) * shareLeft(law, missing, day);
}

/** Three children or more bring 10% in both schemes, with a limit at Agirc-Arrco that moves with the value of a point (L351-12). */
function forChildren({ law, life, economy, year, month, day }: Start, base: number, points: number): Pension["parts"] {
  if (life.births.length < inLaw(law, "largeFamily", day)) return { base: cents(base / 12), points: cents(points / 12) };
  const share = inLaw(law, "largeFamilyShare", day), limits = law.findLast((e) => e.what === "largeFamilyPointsMost")!;
  const most = (limits.value * pointValue(law, year, month, economy)) / pointValue(law, Number(limits.from.slice(0, 4)), 11, economy);
  return { base: cents((base * (1 + share)) / 12), points: cents((points + Math.min(points * share, most)) / 12) };
}

function check({ life, age, day }: Start): void {
  const months = Number.isInteger(age) && age > life.from * 12, pay = life.pay.every((multiple) => multiple >= 0 && Number.isFinite(multiple));
  if (!months || !pay) throw new Error(`${life.name}: not a life that ends work at ${age} months`);
  if (day < FIRST_START) throw new Error(`${life.name}: a pension from ${day} has older rules, which are not written down here`);
}

export function pensionOf(life: WorkingLife, startAge: number, economy: Economy, law: Law = LAW): Pension {
  const year = life.birthYear + Math.floor(startAge / 12), month = (startAge % 12) + 1;
  const start: Start = { law, life, economy, age: startAge, year, month, day: firstOf(year, month) };
  check(start);
  const lasts = durations(start), legal = legalAge(life.birthYear, law);
  if (lasts.paidIn === 0) throw new Error(`${life.name}: no pension without a single quarter of work`);
  if (startAge < legal && !longCareer(start, lasts)) throw new Error(`${life.name}: no pension at ${startAge} months, the legal age is ${legal}`);
  const missing = startAge < legal ? 0 : missingQuarters(law, startAge, lasts.all, lasts.full, start.day);
  const points = pointsPension(start, missing);
  return { startAge, parts: forChildren(start, basePension(start, lasts, missing, points), points) };
}

/** Shares of average pay that are paid in. Average pay lies below the ceiling or close to it, so the rates for pay above it are left out. */
export function contributionRates(year: number, law: Law = LAW) {
  const paid = (what: string): number => inLaw(law, what, firstOf(year));
  return {
    employee: { base: paid("employeeBase") + paid("employeeBaseAll"), points: paid("employeePoints") + paid("employeeBalance") },
    employer: { base: paid("employerBase") + paid("employerBaseAll"), points: paid("employerPoints") + paid("employerBalance") },
  };
}
