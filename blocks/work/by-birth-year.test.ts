// Made-up worlds in which the right answer is known.
import assert from "node:assert/strict";
import { test } from "node:test";
import { ratesByBirthYear, type BirthYearSettings } from "./by-birth-year.ts";
import { bySex, GROUPS, type WorkHistory } from "./history.ts";
import { agesAt, logit, rates, share } from "./rates.ts";

const YEARS = Array.from({ length: 31 }, (_, i) => 1990 + i), START = 2010, at65 = () => 65 * 12;
const world = (of: (sex: "men" | "women", group: number, year: number) => number): WorkHistory =>
  ({ shares: new Map(YEARS.map((year) => [year, bySex((sex) => GROUPS.map((_, group) => of(sex, group, year)))])), exits: new Map() });
const plain: BirthYearSettings = { stepYears: 10, withoutCycle: false, kept: 1, both: false };
const near = (a: number, b: number, tolerance: number, what: string) => assert.ok(Math.abs(a - b) <= tolerance, `${what}: ${a} instead of ${b}`);
/** Highest in the middle of life, and lower the older the group. */
const byAge = (group: number) => [-0.5, 0.4, 1, 1.1, 1.2, 1.2, 1.1, 0.9, 0.3, -1.2, -3][group]!;

test("every birth year keeps its own level: the rule is exact after 5 and 10 years", () => {
  // From 25 on a group is as far above the usual share as its birth year; below 25 everybody is alike, as the rule has it.
  const birthYear = (group: number, year: number) => (group < 2 ? 0 : 0.03 * Math.min(0, year - GROUPS[group]! + 20 - 1990));
  const history = world((sex, group, year) => share(byAge(group) + birthYear(group, year) * (sex === "women" ? 2 : 1)));
  const rule = ratesByBirthYear(history, START, at65, plain);
  for (const ahead of [5, 10]) for (const sex of ["men", "women"] as const) {
    GROUPS.forEach((from, group) => {
      if (group >= 2 + ahead / 5) near(rule(START + ahead)[sex][from]!, history.shares.get(START + ahead)![sex][group]!, 1e-9, `${sex} ${from}, ${ahead} years`);
    });
  }
});

test("nothing ever changes: no version changes anything", () => {
  const history = world((_, group) => share(byAge(group))), today = agesAt(history, START, at65).today;
  for (const settings of [plain, { ...plain, stepYears: 5, withoutCycle: true, kept: 0.5 }, { ...plain, both: true }]) {
    const rule = ratesByBirthYear(history, START, at65, settings);
    for (const year of [START, START + 3, START + 12]) for (const age of [17, 27, 44, 58, 63]) near(rule(year).men[age]!, today.men[age]!, 1e-9, `${age} in ${year}`);
  }
});

test("a boom that lifts everybody alike goes on if the cycle is left in, and ends if it is taken out", () => {
  const history = world((_, group, year) => share(byAge(group) + 0.02 * (year - START)));
  const [goesOn, ends] = [false, true].map((withoutCycle) => ratesByBirthYear(history, START, at65, { ...plain, withoutCycle }));
  near(logit(goesOn!(START + 5).men[47]!), byAge(6) + 0.1, 1e-9, "goes on");
  near(logit(ends!(START + 5).men[47]!), byAge(6), 1e-9, "ends");
});

test("half of the distance is kept, and both together lie in the middle", () => {
  const history = world((_, group, year) => share(byAge(group) + 0.02 * (year - START)));
  const full = ratesByBirthYear(history, START, at65, plain)(START + 5), half = ratesByBirthYear(history, START, at65, { ...plain, kept: 0.5 })(START + 5);
  near(logit(half.women[57]!) - byAge(8), (logit(full.women[57]!) - byAge(8)) / 2, 1e-9, "half");
  const both = ratesByBirthYear(history, START, at65, { ...plain, both: true })(START + 5), other = rates(history, START, at65).middle(START + 5);
  near(logit(both.women[57]!), (logit(full.women[57]!) + logit(other.women[57]!)) / 2, 1e-9, "both");
});

test("nothing after the start is used", () => {
  const until = world((_, group, year) => share(byAge(group) + 0.01 * (year - START)));
  const wrong: WorkHistory = { ...until, shares: new Map([...until.shares].map(([year, row]) => [year, year > START ? bySex(() => GROUPS.map(() => 0.5)) : row])) };
  for (const both of [false, true]) {
    const settings = { ...plain, both };
    assert.deepEqual(ratesByBirthYear(wrong, START, at65, settings)(2020), ratesByBirthYear(until, START, at65, settings)(2020));
  }
});

test("a rise that the law alone brought is not carried on, and what the law still brings is added once", () => {
  // The way out of work by single age, known in every year; it moves with the regular age, which rises by a year for those born from 1950 on.
  const law = (born: number) => (born < 1950 ? 65 : 66) * 12, at = [0.6, 0.55, 0.5, 0.35, 0.25, 0.12, 0.05, 0.05, 0.04, 0.04, 0.03, 0.03, 0.03, 0.02, 0.02];
  const base: WorkHistory = { shares: world((_, group) => share(byAge(group))).shares, exits: new Map([[START, bySex(() => at)]]) };
  const { moved } = agesAt(base, START, law), years = [...base.shares.keys()].filter((year) => year <= START);
  // A past in which nothing but the law has moved the groups from 60 on.
  const past: WorkHistory = { exits: base.exits, shares: new Map(years.map((year) => [year, bySex((sex) => GROUPS.map((from, group) => (from < 60 ? share(byAge(group))
    : Array.from({ length: from === 60 ? 5 : 10 }, (_, i) => moved(sex, from + i, year)).reduce((a, b) => a + b, 0) / (from === 60 ? 5 : 10))))])) };
  const rule = ratesByBirthYear(past, START, law, plain), curve = agesAt(past, START, law).moved;
  for (const age of [60, 62, 64]) near(rule(2020).men[age]!, curve("men", age, 2020), 0.004, `age ${age}`);
  assert.ok(rule(2020).men[64]! > rule(START).men[64]!, "those born from 1950 on work longer");
});
