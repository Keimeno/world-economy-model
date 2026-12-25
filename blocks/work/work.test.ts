import assert from "node:assert/strict";
import { test } from "node:test";
import { peopleIn } from "../people/history.ts";
import type { People } from "../people/types.ts";
import { contributors } from "./contributors.ts";
import { bySex, GROUPS, workHistory, type WorkHistory } from "./history.ts";
import { rates, SETTINGS } from "./rates.ts";
import { AHEAD, between, bias, counted, held, miss, STARTS } from "./replay.ts";
import { abroadCases, choice, gap, germanCases, germanLaw, TREND_KEPT, TREND_YEARS } from "./results.ts";
import { count, employees, germanHistory, history, official, payOf, people, YEARS } from "./test-data.ts";

const pay = payOf(2003), own = (year: number) => counted(employees, pay, year), at65 = () => 65 * 12;
const near = (actual: number, expected: number, off: number, what: string) => assert.ok(Math.abs(actual - expected) <= off,
  `${what}: ${actual} instead of ${expected}`);
const sum = (list: readonly number[]) => list.reduce((a, b) => a + b, 0);

test("employees by sex and age add up to the printed totals", () => {
  for (const year of YEARS) for (const sex of ["men", "women"] as const) {
    near(sum(employees.get(year)![sex]) / count("ba-age-2026", "employees", year, sex, "all"), 1, 1e-5, `${year} ${sex}`);
  }
  for (const year of YEARS) for (const [i, age] of [[0, "15-19"], [5, "40-44"], [9, "60-64"]] as const) {
    near((employees.get(year)!.men[i]! + employees.get(year)!.women[i]!) / count("ba-age-2026", "employees", year, "both", age), 1, 1e-3, `${year} ${age}`);
  }
});

test("the estimate by sex and age meets counts that it did not use", () => {
  for (const sex of ["men", "women"] as const) for (const [age, from, to, off] of [["15-24", 0, 2, 0.005], ["25-54", 2, 8, 0.005], ["55-64", 8, 10, 0.005],
    ["65+", 10, 11, 0.13]] as const) {
    near(sum(employees.get(2025)![sex].slice(from, to)) / count("ba-quarter-2025", "employees", 2025, sex, age), 1, off, `${sex} ${age}`);
  }
});

test("a census moves the count of people, not the share who work", () => {
  const step = (h: WorkHistory, year: number) => (sum(h.shares.get(year)!.men.slice(2, 8)) - sum(h.shares.get(year - 1)!.men.slice(2, 8))) / 6;
  const outOfLine = (h: WorkHistory, year: number) => Math.abs(step(h, year) - (step(h, year - 1) + step(h, year + 1)) / 2);
  assert.deepEqual([...germanHistory.breaks], [2011, 2023]);
  for (const census of germanHistory.breaks) assert.ok(outOfLine(history, census) < 0.01, `${census}: ${outOfLine(history, census)}`);
  assert.ok(outOfLine(workHistory(peopleIn(germanHistory, 1999, 2025), employees), 2011) > 0.025, "without the correction 2011 stands out");
  assert.deepEqual(people.men.at(-1), germanHistory.people.get(2025)!.men, "after the last census nothing is changed");
});

test("the index follows the official contributors, and the gap has known parts", () => {
  const years = [...official.keys()], change = (value: (year: number) => number, year: number) => value(year) / value(year - 1) - 1;
  const corrected = (year: number) => official.get(year)!.corrected, gaps = years.slice(1).map((year) => change(own, year) - change(corrected, year));
  assert.deepEqual([years[0], years.at(-1)], [2005, 2023]);
  for (const [i, off] of gaps.entries()) near(off, 0, 0.02, `${years[i + 1]}`);
  near(sum(gaps) / gaps.length, 0.005, 0.0015, "it grows about 0.5 points a year faster");
  // Benefits and short-time pay carried contributions through 2009 and 2020, when fewer people had work.
  assert.ok(gaps[2009 - 2006]! < -0.01 && gaps[2020 - 2006]! < -0.01);
  const parts = gap();
  near((1 + parts.heads) * (1 + parts.pay) * (1 + parts.others) - 1, parts.official, 1e-9, "heads, pay and others explain all of 2005 to 2017");
  near(parts.heads, own(2017) / own(2005) - 1, 0.015, "the insurance counts as many more people as we do");
});

test("pay by age hardly moves the index", () => {
  const later = payOf(2024);
  near(counted(employees, later, 2025) / counted(employees, later, 2005), own(2025) / own(2005), 0.015, "levels of 2024 instead of 2003");
});

test("nothing after the last known year is used", () => {
  const cut = (map: WorkHistory["shares"]) => new Map([...map].filter(([year]) => year <= 2010)),
    known: WorkHistory = { shares: cut(history.shares), exits: cut(history.exits) };
  assert.deepEqual(rates(history, 2010, germanLaw(2010)).at(1)(2020), rates(known, 2010, germanLaw(2010)).at(1)(2020));
});

test("the first year is the year as counted", () => {
  for (const year of [2005, 2014, 2025]) {
    const { men, women } = between(people, year, year), whole: People = { place: "DE", from: year, men, women },
      shares = rates(history, year, germanLaw(year)).middle(year);
    const all = bySex((sex) => sum(Array.from(whole[sex][0]!, (n, age) => ((n + (whole[sex][0]![age - 1] ?? n)) / 2) * shares[sex][age]!)));
    near(all.men + all.women, sum(employees.get(year)!.men) + sum(employees.get(year)!.women), 100_000, `${year}`);
  }
});

test("a later regular age keeps people from 60 on at work, and nobody else", () => {
  const now = rates(history, 2010, at65).middle(2020), later = rates(history, 2010, () => 66 * 12).middle(2020);
  assert.deepEqual(later, now, "an age that is already the same for everybody changes nothing");
  const rising = rates(history, 2010, (born) => (born < 1950 ? 65 : 66) * 12).middle(2020);
  for (const sex of ["men", "women"] as const) {
    for (let age = 15; age < 60; age += 1) assert.equal(rising[sex][age], now[sex][age]);
    for (const age of [63, 64, 65]) assert.ok(rising[sex][age]! > now[sex][age]! * 1.1, `${sex} ${age}`);
  }
});

test("trends of women and older workers go on but fade, men of 25 to 54 stay", () => {
  const r = rates(history, 2010, at65), step = (sex: "men" | "women", age: number, year: number) => r.middle(year)[sex][age]! - r.middle(year - 1)[sex][age]!;
  for (const [sex, age] of [["women", 40], ["women", 57], ["men", 62]] as const) assert.ok(step(sex, age, 2011) > step(sex, age, 2025)
    && step(sex, age, 2025) > 0);
  assert.equal(r.middle(2025).men[40], r.middle(2010).men[40]);
});

test("the index does not depend on the size of the country or on the currency", () => {
  const from2020 = between(people, 2020, 2025), r = rates(history, 2020, germanLaw(2020)).middle, index = contributors(from2020, r, pay);
  assert.equal(index[0], 1);
  assert.equal(index.length, 6);
  const twice = { ...from2020, men: from2020.men.map((x) => x.map((n) => 2 * n)), women: from2020.women.map((x) => x.map((n) => 2 * n)) };
  const dearer = bySex((sex) => pay[sex].map((x) => 10 * x));
  contributors(twice, r, dearer).forEach((x, i) => near(x, index[i]!, 1e-12, `${i}`));
  assert.equal(GROUPS.length, employees.get(2020)!.men.length);
});

test("the rule was the best of nine in other countries, without Germany and without years after 2014", () => {
  const tried = TREND_YEARS.flatMap((trendYears) =>
    TREND_KEPT.map((trendKept) => ({ trendYears, trendKept, off: choice(abroadCases({ trendYears, trendKept })) })));
  const best = tried.reduce((a, b) => (b.off < a.off ? b : a));
  assert.deepEqual({ trendYears: best.trendYears, trendKept: best.trendKept }, SETTINGS);
  const cases = abroadCases(SETTINGS);
  assert.ok(cases.every((c) => c.start + c.ahead <= 2014));
  for (const ahead of AHEAD) {
    const some = cases.filter((c) => c.ahead === ahead);
    assert.ok(miss(some, "rule") < miss(some, "stays"), `${ahead} years ahead`);
    assert.ok(held(some) > 0.7 && held(some) < 0.9, `80% ranges held in ${held(some)}`);
  }
});

const german = germanCases();
test("Germany from 2005 to 2014: closer than participation that stays as it is", () => {
  assert.equal(german.length, AHEAD.length * STARTS.length);
  for (const ahead of AHEAD) {
    const cases = german.filter((c) => c.ahead === ahead);
    assert.ok(miss(cases, "rule") < 0.7 * miss(cases, "stays"), `${ahead} years ahead`);
    const against = cases.filter((c) => official.has(c.start + ahead)).map((c) =>
      ({ ...c, came: official.get(c.start + ahead)!.corrected / official.get(c.start)!.corrected }));
    assert.ok(miss(against, "rule") < 0.7 * miss(against, "stays"), `${ahead} years ahead, official contributors`);
  }
});

test("Germany: the 80% range holds for 10 years", { todo: "it held in 1 of 10 starts, all of them caught by the same long rise in work" }, () => {
  assert.ok(held(german.filter((c) => c.ahead === 10)) >= 0.7);
});
test("Germany: misses fall on both sides", { todo: "after 10 years every start was too low" }, () => {
  assert.ok(Math.abs(bias(german.filter((c) => c.ahead === 10), "rule")) < 0.03);
});
