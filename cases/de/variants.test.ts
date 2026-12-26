// The variants of the pension system: ages that follow how long people live, new members, pensions that follow prices, and other early pensions.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { readTable, type CheckedChange } from "../../packages/questions/index.ts";
import { openSources } from "./forecast.ts";
import { joinedBy, joiningInputs } from "./joining.ts";
import { addedMonths, AS_TODAY, lawInRun, lifeIn } from "./law-in-run.ts";
import type { PensionSetting } from "./levers/types.ts";
import { MIDDLE } from "./middle.ts";
import { END, outlook, START, type Outlook } from "./outlook.ts";
import { LIVES, livingOf, readPast, timesOf } from "./typical-lives.ts";
import { chancesOf, middleDraw } from "./uncertain.ts";
import { answer, inputsFor, read, settingOn, withChanges } from "./what-if.ts";

const sources = openSources(), today = settingOn("2026-12-25"), SHARE = 2 / 3;
const change = (lever: string, from: number | "none", to: number | "none", starts: string, more: Partial<CheckedChange> = {}): CheckedChange =>
  ({ lever, place: "DE", from, to, starts, fullFrom: starts, unit: "", moves: "", source: "test", ...more });
const middle = middleDraw(Object.fromEntries(Object.entries(inputsFor(sources, [change("pension_covers_self_employed", 0, 1, "2030-01-01")]))
  .map(([name, { input }]) => [name, input])));
const setting = (...changes: CheckedChange[]): PensionSetting => withChanges(today, changes, middle).pensions;
const run = (...changes: CheckedChange[]): Outlook => outlook(sources, MIDDLE, { setting: setting(...changes), chances: chancesOf(middle) });
const near = (a: number, b: number, by = 1e-9, what = "") => assert.ok(Math.abs(a - b) <= by, `${what} ${a} is not ${b}`);
const row = ({ rows }: Outlook, year: number) => rows[year - START]!;
const spending = (o: Outlook, year: number) => row(o, year).accounts.spending.pensions;

const life = change("retirement_age_follows_life", 0, SHARE, "2035-01-01"), prices = change("pensions_follow_prices", 0, 1, "2028-01-01");
const civil = change("pension_covers_civil_servants", 0, 1, "2028-01-01"), own = change("pension_covers_self_employed", 0, 1, "2030-01-01");
const plain = run();

test("ages: changes add up unrounded, only whole months count, and they fall when life gets shorter", () => {
  // Life at the age that counts grows by 0.1 years a year: two thirds of that are 0.8 months for each birth year.
  const longer = addedMonths((born) => (born >= 1968 ? SHARE : 0), (year) => 0.1 * year);
  assert.deepEqual([1967, 1968, 1969, 1970, 1972, 1977].map(longer), [0, 0, 1, 2, 4, 8]);
  assert.deepEqual([1968, 1969, 1977].map(addedMonths((born) => (born >= 1968 ? SHARE : 0), (year) => -0.1 * year)), [0, -1, -8]);
  // A year of growth that lies before the rule counts for nobody.
  assert.equal(addedMonths((born) => (born >= 1968 ? 1 : 0), (year) => (year >= 2020 ? 5 : 0))(1990), 0);
});

test("with the office's middle life table the age is about half a year higher after ten years, as commission and ministry write", () => {
  const { law } = run(life);
  assert.equal(law.retirementAge(1967), 67 * 12);
  near(law.retirementAge(1978) - law.retirementAge(1968), 6, 1);
  for (let born = 1960; born < 2010; born += 1) {
    const step = law.retirementAge(born + 1) - law.retirementAge(born);
    assert.ok(Number.isInteger(law.retirementAge(born)) && step >= 0 && step <= 2, String(born));
  }
  const path = plain.path(START), of = lifeIn(path);
  assert.equal(of(2000), of(path.longevity.year), "before the first year nothing is known to have changed");
  assert.ok(of(2060) > of(2030));
});

test("the age follows how long people live in the run, not in the middle", () => {
  const age = (longevity: number) =>
    outlook(sources, MIDDLE, { setting: setting(life), chances: { ...chancesOf(middle), longevity } }).law.retirementAge(1985);
  assert.ok(age(1) > age(0) && age(0) > age(-1));
});

test("the order of a fixed distance and a moving age does not matter, and without a run the law stays readable", () => {
  const distance = change("early_full_pension_years_before_regular", "none", 2, "2033-01-01"), early = change("early_pension_years_before_regular", "none", 3, "2031-01-01");
  const [one, other] = [[life, distance, early], [early, distance, life]].map((list) => lawInRun(setting(...list), (year) => 0.1 * year));
  for (const born of [1960, 1967, 1968, 1980, 2000]) {
    for (const law of [one!, other!]) {
      const regular = law.retirementAge(born), moved = born >= 1968;
      assert.equal(law.longInsuredAge(born), moved ? regular - 24 : today.pensions.law.longInsuredAge(born));
      assert.equal(law.earliestAge("men", born), moved ? regular - 36 : 63 * 12);
    }
  }
  assert.equal(lawInRun(setting(life), AS_TODAY).retirementAge(2000), 67 * 12);
  assert.equal(lawInRun(today.pensions, AS_TODAY), today.pensions.law);
});

test("the deduction of 0.4%: half of birth year 1965, all later ones, nobody before", () => {
  const { earlyDeduction } = setting(change("early_pension_deduction_month", 0.003, 0.004, "2028-07-01"));
  [[1964, 0.003], [1965, 0.0035], [1966, 0.004], [1990, 0.004]].forEach(([born, share]) => near(earlyDeduction!(born!), share!, 1e-12, String(born)));
});

test("new members: how many, what they earn, and nobody of them before the rule or past the regular age", () => {
  const { points, civilServants } = joinedBy(setting(civil, own), today.pensions.law, chancesOf(middle).selfEmployed)!;
  for (const sex of ["men", "women"] as const) {
    assert.equal(points(sex, 30, 2027), 0);
    assert.equal(points(sex, 68, 2060), 0);
    assert.ok(points(sex, 45, 2060) > civilServants(sex, 45, 2060) && civilServants(sex, 45, 2060) > 0);
    assert.equal(civilServants(sex, 45, 2028) < civilServants(sex, 45, 2060), true);
  }
  // Late in the period nearly all are new ones: 1.81 million civil servants and judges earn 1.16 times the average.
  let all = 0;
  for (const sex of ["men", "women"] as const) for (let age = 15; age < 70; age += 1) all += plain.people[sex][0]![age]! * civilServants(sex, age, END);
  near(all / 1_813_300, 1.16, 0.06);
  const { selfEmployedReplaced: replaced, selfEmployedJoin: joins, selfEmployedPay: pay } = joiningInputs();
  for (const { input: { low, middle: m, high } } of [replaced, joins, pay]) assert.ok(low < m && m < high);
  near(joins.input.high, 1 - 0.311);
  assert.equal(joinedBy(today.pensions, today.pensions.law, () => assert.fail("nobody asks")), undefined);
});

test("new members bring money first and cost later; wages, taxes and the federal amount tied to them stay", () => {
  for (const one of [civil, own]) {
    const seen = run(one), ratio = (year: number) => seen.points[year - START]! / plain.points[year - START]! - 1;
    assert.equal(seen.contributors[0], 1);
    assert.ok(seen.contributors[14]! > plain.contributors[14]! * 1.01);
    assert.ok(ratio(2035) < 0.001 && ratio(2050) > 0 && ratio(END) > 2 * ratio(2055));
    assert.deepEqual(seen.allPay, plain.allPay);
    for (const year of [2035, 2060]) {
      near(row(seen, year).accounts.income.federalRaised, row(plain, year).accounts.income.federalRaised, 1e-6);
      near(row(seen, year).accounts.income.federalAdditional, row(plain, year).accounts.income.federalAdditional, 1e-6);
    }
  }
  // One point of pay earns as much pension for a new member as for anybody else: in the end the share of pensions nears the share of contributions.
  const seen = run(civil), last = END - START;
  assert.ok(seen.points[last]! / plain.points[last]! < seen.contributors[last]! / plain.contributors[last]!);
});

test("both groups together are the sum of the two", () => {
  const both = run(civil, own), [a, b] = [run(civil), run(own)], last = END - START;
  near(both.contributors[last]! - plain.contributors[last]!, a.contributors[last]! + b.contributors[last]! - 2 * plain.contributors[last]!, 1e-9);
  near(both.points[last]! - plain.points[last]!, a.points[last]! + b.points[last]! - 2 * plain.points[last]!, 1e-9);
});

test("pensions that follow prices fall behind pay, new ones do not, and the rate is lower", () => {
  const seen = run(prices), paid = (year: number) => row(seen, year).inPayment!;
  assert.equal(paid(2027), 1);
  assert.ok(paid(2060) < 0.95 && paid(2060) > 0.85);
  assert.ok(spending(seen, 2050) < spending(plain, 2050));
  assert.ok(row(seen, 2050).accounts.rate < row(plain, 2050).accounts.rate - 0.01 && row(seen, 2050).level > row(plain, 2050).level);
  // Without inflation nobody in payment gets a rise; with prices far ahead of pay they cost more than today.
  const at = (growth: number) => outlook(sources, MIDDLE, { setting: setting(prices), chances: { ...chancesOf(middle), prices: () => growth } });
  assert.ok(row(at(-0.01), 2060).inPayment === row(at(0), 2060).inPayment, "a pension never falls");
  assert.ok(row(at(0), 2060).inPayment! < paid(2060) && row(at(0.05), 2060).inPayment! > 1);
});

test("typical lives with prices: less comes back, and what does can be worked out by hand", () => {
  const seen = run(prices), growth = (year: number) => middle("prices", year), times = timesOf(seen, growth, readPast(sources));
  const [first, second, third] = times.paid(2040, 3) as [number, number, number];
  near(first, times.averageValue(2040));
  near(second, (times.value(2040) * (2 + growth(2040))) / 2);
  near(third, (times.value(2040) * (1 + growth(2040)) * (2 + growth(2041))) / 2);
  const average = LIVES.find(({ birthYear, name }) => birthYear === 1980 && name === "average pay")!;
  const usual = timesOf(plain, growth, readPast(sources));
  assert.ok(livingOf(average, seen.law, seen, times).backYears < livingOf(average, plain.law, plain, usual).backYears);
  assert.deepEqual(usual.paid(2040, 2), [usual.averageValue(2040), usual.averageValue(2041)]);
});

test("an answer shows a number of its own only for the lever it belongs to, and what the source changes beyond the calculator", () => {
  const load = (name: string) => {
    const result = read(JSON.parse(readFileSync(new URL(`../../questions/de/${name}.json`, import.meta.url), "utf8")));
    assert.ok(result.ok, JSON.stringify(result));
    return answer(result.question, sources, { draws: 3, seed: 1, lives: false });
  };
  const names = (name: string) => new Set(load(name).outcomes.map(({ key }) => key.split(" ")[0]));
  assert.ok(names("civil-servants-join").has("publicEmployers") && !names("civil-servants-join").has("levelOfAll"));
  assert.ok(names("pensions-follow-prices").has("levelOfAll") && !names("retirement-age-68").has("publicEmployers"));
  const reform = load("reform-2026");
  assert.ok(reform.notCounted.some((text) => /small jobs/.test(text)) && reform.notCounted.some((text) => /funded pension/.test(text)));
  assert.ok(!load("retirement-age-68").notCounted.some((text) => /small jobs/.test(text)));
});

/** Rows of data/facts/de-measures/reform-2026.csv: the lever of ours that moves them, or words from questions/de/not-counted.csv. */
const DRAFT: Readonly<Record<string, string | RegExp>> = {
  retirement_age_share_of_longer_life: "retirement_age_follows_life", retirement_age_first_birth_year_tied_to_life_expectancy: "retirement_age_follows_life",
  long_insured_earliest_pension_age: "early_pension_years_before_regular", early_pension_deduction_month: "early_pension_deduction_month",
  early_full_pension_age: "early_full_pension_years_before_regular", insured_new_self_employed: "pension_covers_self_employed",
  rehab_budget_follows_ageing: "rehab_budget_follows_ageing", pension_sustainability_weight: "pension_sustainability_weight",
  disabled_full_pension_age: /severely disabled/, full_pension_45_counts_only_work_and_care: /towards the 45 years/, insured_company_board_members: /board members/,
  insured_members_of_federal_parliament: /members of the Bundestag/, small_jobs_opt_out: /small jobs/, minijob_limit: /633 euros/,
  funded_pension_contribution_rate: /funded pension with its own contribution/, funded_pension_paid_out: /its pensions from 2032/,
  partial_retirement_earliest_age: /starts at 58/, partial_retirement_block_model: /one block ends/, pension_administration_cost: /administration costs/,
  pension_level_floor_new_pensions: /at a level of at least 48%/,
};

test("everything that draft and key points change is either in the question or among what is not counted", () => {
  const text = (path: string) => readFileSync(new URL(`../../${path}`, import.meta.url), "utf8"), name = "reform-2026-with-key-points";
  const moved = new Set((JSON.parse(text(`questions/de/${name}.json`)) as { changes: { lever: string }[] }).changes.map(({ lever }) => lever));
  const left = readTable(text("questions/de/not-counted.csv")).filter(({ question }) => question === `DE-${name}`).map(({ what }) => what!);
  for (const { lever } of readTable(text("data/facts/de-measures/reform-2026.csv"))) {
    const ours = DRAFT[lever!];
    assert.ok(typeof ours === "string" ? moved.has(ours) : ours && left.some((what) => ours.test(what)), lever);
  }
});
