import assert from "node:assert/strict";
import { globSync, readFileSync } from "node:fs";
import { basename } from "node:path";
import { test } from "node:test";
import type { CheckedChange, Question } from "../../packages/questions/index.ts";
import { columnName, draws, pair, rangeOf, type Columns, type Draw, type Pair } from "../../packages/runner/index.ts";
import { typicalLives } from "../../rules/de/pension/points.ts";
import { openSources, startAt } from "./forecast.ts";
import { MIDDLE } from "./middle.ts";
import { END, outlook, START } from "./outlook.ts";
import { lifeIn } from "./law-in-run.ts";
import { livingOf, readPast, timesOf, today as inPricesOfToday, type Living, type Times } from "./typical-lives.ts";
import { chancesOf, middleDraw, summed, THEMES, uncertainInputs } from "./uncertain.ts";
import { answer, germany, inputsFor, modelFor, partsOf, read, settingOn, withChanges } from "./what-if.ts";

const QUESTIONS = new URL("../../questions/de/", import.meta.url), KNOWN = "2026-12-25", DRAWS = 10;
const sources = openSources(), country = germany(), today = settingOn(KNOWN), inputs = uncertainInputs(sources);
const ranges = Object.fromEntries(Object.entries(inputs).map(([name, { input }]) => [name, input])), middle = middleDraw(ranges);
const drawn = (n: number, together = false, seed = 1): Columns => draws(ranges, { seed, n, together, themes: THEMES });
const load = (file: string): Record<string, unknown> => JSON.parse(readFileSync(new URL(file, QUESTIONS), "utf8"));
const checked = (file: unknown): Question => {
  const result = read(file, country);
  assert.ok(result.ok, JSON.stringify(result));
  return result.question;
};
/** Questions about taxes alone belong to households.test.ts. */
const files = globSync("*.json", { cwd: QUESTIONS.pathname }).sort().filter((file) => partsOf(checked(load(file)).changes).has("pensions"));
const change = (lever: string, from: number | "none", to: number | "none", starts: string, more: Partial<CheckedChange> = {}): CheckedChange =>
  ({ lever, place: "DE", from, to, starts, fullFrom: starts, unit: "", moves: "", source: "test", ...more });
const YEARS = [2035, 2050, 2070], model = modelFor(sources, today, YEARS, false);
const run = (changes: readonly CheckedChange[], draw: Draw = middle) =>
  outlook(sources, MIDDLE, { setting: withChanges(today, changes, draw).pensions, chances: chancesOf(draw) });
const reader = (columns: Columns, i: number): Draw => (name, year) => columns[columnName(name, year)]![i]!;

test("without a change and without a surprise a question sees the middle case of LONG-RUN.md, to the last digit", () => {
  const plain = outlook(sources), asked = run([]);
  assert.deepEqual(asked.rows, plain.rows);
  assert.deepEqual(asked.points, plain.points);
});

test("every question in the folder is accepted, is named like its file, and works with ten draws", () => {
  assert.ok(files.length >= 8);
  for (const file of files) {
    const question = checked(load(file)), { outcomes, notes } = answer(question, sources, { draws: DRAWS, seed: 1, lives: false });
    assert.equal(question.id, `DE-${basename(file, ".json")}`);
    assert.ok(notes.length > 0, file);
    assert.ok(outcomes.some(({ change: difference }) => difference !== 0), `${file} changes nothing`);
    for (const { key, before, after, change: difference, apart, together } of outcomes) {
      assert.equal(after - before, difference, key);
      for (const { low, middle: m, high } of [apart, together]) assert.ok(low <= m && m <= high, `${file}, ${key}`);
    }
  }
});

test("the yearly numbers are what the rows of the outlook say, worked out by hand", () => {
  const { rows } = run([]), times = timesOf(run([]), (year) => middle("prices", year), readPast(sources)), seen = model([], middle), at = (year: number) => rows[year - START]!;
  const near = (key: string, x: number) => assert.ok(Math.abs(seen[key]! / x - 1) < 1e-9, `${key}: ${seen[key]} is not ${x}`);
  const { accounts: { rate, income }, value, level } = at(2035), prices = 1 / inPricesOfToday(1, 2035, times);
  near("rate 2035", rate);
  near("level 2035", level);
  near("rateOfFiveYears 2035", [2031, 2032, 2033, 2034, 2035].reduce((all, year) => all + at(year).accounts.rate, 0) / 5);
  near("employee 2035", (times.pay(2035) / 12 / prices) * (rate / 2));
  near("standard 2035", (45 * value) / prices);
  // All that the federal budget pays: three subsidies, two refunds, and contributions for years with small children.
  const { federalGeneral, federalAdditional, federalRaised, floorRefund, mothersRefund, children } = income;
  near("federal 2035", (federalGeneral + federalAdditional + federalRaised + floorRefund + mothersRefund + children) / 1000 / prices);
});

test("an answer keeps its two ranges apart and names only what clearly decides, strongest first", () => {
  const question = checked(load("migration-100000-lower.json")), { outcomes } = answer(question, sources, { draws: 40, seed: 3, lives: false });
  for (const [kind, together] of [["apart", false], ["together", true]] as const) {
    const seen = pair(modelFor(sources, today, [2040], false), [], question.changes, drawn(40, together, 3));
    assert.deepEqual(outcomes.find(({ key }) => key === "level 2040")![kind], rangeOf(seen["level 2040"]!.change), kind);
  }
  const links = outcomes.map(({ decides }) => decides.map(({ link }) => Math.abs(link)));
  assert.ok(links.some((list) => list.length === 2 && list[1]! < 0.9) && links.every((list) => list.every((x, i) => x >= 0.2 && x <= (list[i - 1] ?? 1))));
});

test("every uncertain value moves what its name says", () => {
  const surprise = (more: Partial<ReturnType<typeof chancesOf>>) => outlook(sources, MIDDLE, { setting: today.pensions, chances: { ...chancesOf(middle), ...more } });
  const plain = run([]), aged = (o: typeof plain, from: number, to: number) => (["men", "women"] as const).reduce((all, sex) =>
    all + o.people[sex][2050 - START]!.slice(from, to).reduce((sum, n) => sum + n, 0), 0);
  assert.ok(aged(surprise({ births: 1 }), 0, 20) > aged(plain, 0, 20) && aged(surprise({ births: 1 }), 60, 100) === aged(plain, 60, 100));
  assert.ok(aged(surprise({ longevity: 1 }), 80, 101) > aged(plain, 80, 101));
  assert.ok(aged(surprise({ migration: 1 }), 30, 40) > aged(plain, 30, 40));
  const richer = surprise({ pay: () => 0.01 });
  assert.ok(Math.abs((1 + richer.growthOfPay(2040)) / (1 + plain.growthOfPay(2040)) - 1.01) < 1e-9 && richer.growthOfPay(START) === plain.growthOfPay(START));
});

test("nothing changed gives exactly zero, in every number and every draw, typical lives included", () => {
  const seen = pair(modelFor(sources, today, YEARS), [], [], drawn(3));
  assert.ok(Object.keys(seen).length > 100);
  for (const [name, { change: difference }] of Object.entries(seen)) assert.ok(difference.every((x) => x === 0), name);
});

test("the order of the changes does not matter", () => {
  const base = load("retirement-age-68.json"), sourcesOf = { a: { what: "x", published: "2026", url: "https://example.org" } };
  const row = (lever: string, from: number | "none", to: number | "none", unit: string) =>
    ({ lever, place: "DE", from, to, unit, starts: "2032-01-01", "full from": "", ends: "", moves: "", source: "a" });
  const changes = [
    row("retirement_age", 67, 68, "years"), row("pension_level_floor", "none", 0.48, "share"), row("pension_sustainability_weight", 0.25, 0.4, "share"),
    row("share_at_work_60_to_66", 0, 0.03, "share"), row("net_migration", 250_000, 300_000, "people a year"),
    row("pension_contribution_rate_cap", "none", 0.21, "share"),
  ];
  const [one, other] = [changes, changes.toReversed()].map((list) =>
    answer(checked({ ...base, changes: list, sources: sourcesOf }), sources, { draws: 3, seed: 1, lives: false }));
  assert.deepEqual(one!.outcomes, other!.outcomes);
  // And not only because the check puts them in order.
  const plan = checked({ ...base, changes, sources: sourcesOf }).changes;
  assert.deepEqual(run(plan).rows, run(plan.toReversed()).rows);
});

test("both runs see the same draws: what a change cannot touch stays the same in every draw, though it differs between draws", () => {
  const columns = drawn(8), extra = change("pension_federal_extra", 0, 10, "2028-01-01", { moves: "with pay" });
  const seen = pair(model, [], [extra], columns), points = seen["points 2070"]!;
  assert.ok(new Set(points.before).size === 8 && points.change.every((x) => x === 0));
  const other = pair(model, [], [change("pension_sustainability_weight", 0.25, 0.5, "2032-01-01")], columns);
  for (const [name, { before }] of Object.entries(seen)) assert.deepEqual(before, other[name]!.before, name);
});

test("the books balance in every run", () => {
  const { path } = startAt(START, sources).input, gain = (year: number) => path.fromOtherAssets![Math.min(year - path.from, path.fromOtherAssets!.length - 1)]!;
  const columns = drawn(3, true, 7), total = (items: Readonly<Record<string, number>>) => Object.values(items).reduce((all, x) => all + x, 0);
  for (const file of files) for (let i = 0; i < 3; i += 1) {
    const { rows } = run(checked(load(file)).changes, reader(columns, i));
    rows.slice(1).forEach(({ year, accounts: { reserve, income, spending } }, before) => {
      const gap = reserve - rows[before]!.accounts.reserve - total(income) + total(spending) * (1 - gain(year));
      assert.ok(Math.abs(gap) < 0.01, `${file} ${year}: ${gap}`);
    });
  }
});

/** The average over all draws, because the rate moves in steps. */
const mean = (x: Float64Array): number => x.reduce((all, y) => all + y, 0) / x.length;

test("a change and its opposite have opposite signs", () => {
  const steps = { fullFrom: "2044-01-01" }, withPay = { moves: "with pay" };
  const opposites: [CheckedChange, CheckedChange, string[]][] = [
    [change("retirement_age", 67, 68, "2032-01-01", steps), change("retirement_age", 67, 66, "2032-01-01", { fullFrom: "2042-01-01" }),
      ["points", "federal", "level"]],
    [change("early_full_pension_age", 65, 67, "2029-01-01"), change("early_full_pension_age", 65, 63, "2029-01-01"), ["points", "federal"]],
    [change("pension_sustainability_weight", 0.25, 0.5, "2032-01-01"), change("pension_sustainability_weight", 0.25, 0, "2032-01-01"), ["level", "standard"]],
    [change("net_migration", 250_000, 350_000, "2030-01-01"), change("net_migration", 250_000, 150_000, "2030-01-01"), ["points", "level"]],
    [change("share_at_work_60_to_66", 0, 0.05, "2030-01-01"), change("share_at_work_60_to_66", 0, -0.05, "2030-01-01"), ["points"]],
    [change("pension_federal_extra", 0, 10, "2028-01-01", withPay), change("pension_federal_extra", 0, -10, "2028-01-01", withPay), ["federal"]],
  ];
  const columns = drawn(6);
  for (const [one, other, items] of opposites) {
    const [a, b] = [one, other].map((c) => pair(model, [], [c], columns)) as [Record<string, Pair>, Record<string, Pair>];
    for (const key of [...items.map((item) => `${item} 2050`), "rateOfFiveYears 2050"]) {
      const [up, down] = [mean(a[key]!.change), mean(b[key]!.change)];
      assert.ok(up * down < 0, `${one.lever}, ${key}: ${up} and ${down}`);
    }
  }
});

test("a guaranteed level holds in every draw, and it matters who pays", () => {
  const floor = change("pension_level_floor", "none", 0.48, "2032-01-01"), alone = change("pension_floor_federal_refund", 1, 0, "2032-01-01");
  const columns = drawn(DRAWS);
  const [budget, payers] = [[floor], [floor, alone]].map((changes) => pair(model, [], changes, columns));
  for (const seen of [budget!, payers!]) for (const year of YEARS) assert.ok(seen[`level ${year}`]!.after.every((level) => level >= 0.4799), `level ${year}`);
  assert.ok(mean(payers!["rateOfFiveYears 2070"]!.change) > mean(budget!["rateOfFiveYears 2070"]!.change) + 0.005);
  assert.ok(mean(budget!["federal 2070"]!.change) > mean(payers!["federal 2070"]!.change) + 5);
});

test("a highest rate holds in every draw, and the federal budget pays the rest", () => {
  const { "rate 2070": rate, "federal 2070": federal } = pair(model, [], [change("pension_contribution_rate_cap", "none", 0.2, "2028-01-01")], drawn(DRAWS));
  assert.ok(rate!.after.every((x) => x <= 0.2));
  rate!.change.forEach((x, i) => assert.ok(x < 0 ? federal!.change[i]! > 0 : true));
});

test("the ranges come from the figures and rules they name, and a theme moves its members together", () => {
  assert.ok(Math.abs(inputs.drawsBefore.input.middle - 152_159 / (615_505 + 441_050 + 257_431)) < 1e-9);
  assert.ok(inputs.drawsBefore.input.high < inputs.drawsAfter.input.low);
  for (const { about, origin } of Object.values(inputs)) assert.ok(about.length > 5 && origin.length > 20);
  const together = drawn(DRAWS, true), columns = summed(ranges, together, END);
  assert.deepEqual(columns["work"], columns["migration"]);
  assert.notDeepEqual(drawn(DRAWS)["work"], drawn(DRAWS)["migration"]);
});

test("a reading is drawn like any other uncertain value and gets the lowest grade", () => {
  const base = load("retirement-age-68.json"), [row] = base.changes as Record<string, unknown>[];
  const vague = checked({ ...base, changes: [{ ...row, to: { low: 67.5, middle: 68, high: 69, reason: "\"a little longer\"" } }] });
  const name = Object.keys(inputsFor(sources, vague.changes)).find((key) => key.startsWith("reading"))!;
  const { outcomes, grade, grades } = answer(vague, sources, { draws: DRAWS, seed: 1, lives: false });
  assert.ok(name && grade === "weak" && grades.find(({ part }) => part === "fit")!.mark === "weak");
  const sharp = answer(checked(base), sources, { draws: DRAWS, seed: 1, lives: false }).outcomes, key = "points 2070";
  const width = (list: typeof outcomes) => list.find((o) => o.key === key)!.apart.high - list.find((o) => o.key === key)!.apart.low;
  assert.ok(width(outcomes) > width(sharp));
});

test("no draw of a reading leaves the limits of its lever", () => {
  const base = load("retirement-age-follows-life.json"), [row] = base.changes as Record<string, unknown>[];
  const { changes } = checked({ ...base, changes: [{ ...row, to: { low: 0.1, middle: 0.5, high: 0.9, reason: "\"part of it\"" } }] });
  const [name, { input }] = Object.entries(inputsFor(sources, changes)).find(([key]) => key.startsWith("reading"))!;
  const drawn = draws({ [name]: input }, { seed: 1, n: 500, together: false, themes: {} })[name]!;
  assert.equal(Math.min(...drawn), 0);
  assert.equal(Math.max(...drawn), 1);
});

test("typical lives: the numbers of PENSION-LIVES.md, and sums that can be worked out by hand", () => {
  const now = run([]), past = readPast(sources), times = timesOf(now, (year) => middle("prices", year), past), lives = typicalLives();
  const life = (birthYear: number, name = "average pay", t: Times = times): Living =>
    livingOf(lives.find((l) => l.birthYear === birthYear && l.name === name)!, today.pensions.law, now, t);
  // PENSION-LIVES.md has prices of 2% a year from the start; here the government's 3% and 2.2% come first.
  const near = (a: number, b: number, share: number) => assert.ok(Math.abs(a / b - 1) < share, `${a} and ${b}`);
  near(life(1965).gross, 2020, 0.02);
  near(life(1965).net, 1670, 0.02);
  near(life(1995).net, 2030, 0.02);
  assert.equal(life(1980).start, 67);
  // 45 years at average pay cost the sum of the 45 contribution rates.
  let rates = 0;
  for (let year = 1987; year < 2032; year += 1) rates += times.rate(year);
  near(life(1965).paidInYears, rates, 1e-9);
  near(life(1980, "half of average pay").paidInYears, life(1980).paidInYears / 2, 1e-9);
  assert.ok(Math.abs(past.rates.get(1991)! - (3 * 0.187 + 9 * 0.177) / 12) < 1e-9, "the rate fell on 1 April 1991");
  // What comes back is the yearly pension times the years somebody lives on it; pensions rise a little less than pay.
  const yearly = (12 * 45 * times.value(2047)) / times.pay(2047), years = lifeIn(now.path(START))(2047);
  near(life(1980).backYears, yearly * years, 0.05);
  // Pay above the ceiling costs nothing: half as much again as the average is still below it, five times is not.
  const rich = lives.find((l) => l.birthYear === 1980 && l.name === "average pay")!, paidIn = (relative: number) =>
    livingOf({ ...rich, name: `${relative} times`, pay: rich.pay.map(() => relative) }, today.pensions.law, now, times).paidInYears;
  near(paidIn(1.5), 1.5 * life(1980).paidInYears, 1e-9);
  assert.equal(paidIn(5), paidIn(10));
  // Prices do not touch sums in years of pay.
  const dearer = timesOf(now, () => 0.05, past);
  assert.equal(life(1980, "average pay", dearer).backYears, life(1980).backYears);
  assert.ok(life(1980, "average pay", dearer).back < life(1980).back);
});
