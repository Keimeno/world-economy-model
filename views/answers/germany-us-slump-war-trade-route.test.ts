import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { openSources } from "../../cases/de/forecast.ts";
import { readTable } from "../../packages/questions/index.ts";
import data from "../../paths/shocks/scenarios.json" with { type: "json" };
import {
  averageRate, byTables, casesOf, changesOf, dearerAlready, FIRST, households, lossesOf, pathOf, runsFor, SIZES, SWITCHES, tables, tablesOn2009, whateverElse,
  YEARS_LATER, type Path,
} from "./germany-us-slump-war-trade-route.ts";

const ROOT = new URL("../../", import.meta.url), read = (file: string): string => readFileSync(new URL(file, ROOT), "utf8");
const page = read("views/answers/germany-us-slump-war-trade-route.md"), runs = runsFor(openSources()), cases = casesOf(runs);
const near = (a: number, b: number, limit: number, what = "") => assert.ok(Math.abs(a - b) <= limit, `${what}: ${a} and ${b}`);
const switchOf = (id: string) => data.switches.find((one) => one.id === id)!;

test("every table of the page is what the script says today", () => {
  for (const [name, table] of Object.entries(tables(runs))) {
    assert.ok(page.includes(table), `${name} is out of date: node views/answers/germany-us-slump-war-trade-route.ts`);
    assert.doesNotMatch(table, /NaN|undefined|Infinity/);
  }
});

test("the numbers in the text are those of the script", () => {
  const home = households(runs), dearer = dearerAlready(runs), { said, came } = tablesOn2009(), reserve = runs.base.rows[1]!;
  near(home.employee(), 2781, 0.5), near(home.pensioner(), 1619, 0.5);
  near(dearer.prices, 0.023, 0.0005), near(dearer.employee, -60, 3), near(dearer.pensioner, -35, 3);
  near(said.pay, -0.029, 0.0005), near(said.jobs, -0.017, 0.0005), near(came.pay, -0.033, 0.0005), near(came.contributors, 0.011, 0.0005);
  near((1 + came.pay) * (1 + came.contributors) - 1, -0.02, 0.005);
  near(reserve.accounts.reserve / 10 ** 3, 11, 0.5), near(reserve.reserveMonths, 0.3, 0.05), assert.equal(runs.employees, 39900);
  near(45 * runs.base.rows[0]!.value, 1913, 0.5), near(runs.base.rows[0]!.accounts.rate, 0.186, 1e-9), near(runs.base.rows[3]!.accounts.rate, 0.198, 1e-9);
  const highest = Math.max(...cases.flatMap(({ shocked }) => changesOf(runs, shocked).map(({ rate }) => rate)));
  near(highest, 0.02, 0.0015, "the largest rise of the contribution rate");
});

test("with other births, migration, work and pay the change of the pension value stays close", () => {
  const { low, high } = whateverElse(openSources(), cases[2]!.path, 40).value, [middle] = changesOf(runs, cases[2]!.shocked, [5]);
  near(low, -0.064, 0.0005), near(high, -0.048, 0.0005), near(middle!.value, -0.06, 0.0005);
});

test("what Germany trades is what the table of the experiment says", () => {
  const rows = readTable(read("experiments/shocks-across-borders/germany.csv")).filter(({ kind }) => kind === "trade");
  let compared = 0;
  for (const { ties } of data.switches) for (const { row, unit, value, year, what } of ties as readonly (typeof ties[number] & { readonly row?: string[] })[]) {
    if (!row) continue;
    const found = rows.find((one) => one.place === row[0] && one.measure === row[1] && one.unit === unit);
    assert.deepEqual([Number(found?.value), Number(found?.year)], [value, year], what);
    compared += 1;
  }
  assert.equal(compared, 19);
});

test("every estimate, tie and past case names who, when and where to read it", () => {
  for (const { ties, estimates, past, paths } of data.switches) {
    for (const { who, url, page: where } of [...ties, ...estimates]) assert.ok(who && url && where);
    for (const { published, low, middle, high } of estimates) assert.ok(published && [low, middle, high].some((x) => x !== null));
    for (const { said, source } of past) assert.ok(said.length > 0 && source);
    for (const size of SIZES) assert.ok(paths[size].who);
  }
});

test("the Bundesbank's tables come out as printed, and output that goes in comes out", () => {
  const demand = byTables({ who: "test", foreignDemand: [-0.01] }), printed = data.tools.foreignDemand;
  for (const what of ["output", "jobs", "pay", "prices", "unemploymentRate"] as const) {
    demand[what].forEach((x, i) => near(100 * x, printed[what][i]!, 1e-9, `${what} ${i}`));
  }
  const back = byTables({ who: "test", foreignDemand: [-0.012, -0.03, -0.01, -0.02] }), again = byTables({ who: "test", output: back.output });
  again.pay.forEach((x, i) => near(x, back.pay[i]!, 1e-9, `pay ${i}`));
  const oil = byTables({ who: "test", output: data.tools.oilPrice.output.map((x) => x / 100), prices: data.tools.oilPrice.prices.map((x) => x / 100) });
  oil.pay.forEach((x, i) => near(100 * x, data.tools.oilPrice.pay[i]!, 1e-9, `pay after dearer oil ${i}`));
});

test("the lines between two published figures are straight, as the file says", () => {
  const { low, middle, high } = switchOf("china-taiwan").paths as Record<(typeof SIZES)[number], { output: number[] }>;
  for (const { output: [a, b, c, d] } of [low, middle, high]) {
    near(b!, a! + (d! - a!) / 3, 0.0002), near(c!, a! + (2 * (d! - a!)) / 3, 0.0002);
  }
  near(high.output[3]! / high.output[0]!, middle.output[3]! / middle.output[0]!, 0.001, "the high path fades like the middle one");
});

test("no shock, no change; and the shock reaches contributors as asked", () => {
  const nothing: Path = { output: [0], prices: [0], pay: [0], jobs: [0], contributors: [0] };
  for (const { rate, value, federal } of changesOf(runs, runs.run(nothing))) assert.deepEqual([rate, value, federal].map(Math.abs), [0, 0, 0]);
  const fewer = runs.run({ ...nothing, contributors: [-0.03] }), at = (year: number) => year - runs.base.rows[0]!.year;
  for (const year of [FIRST, FIRST + 1, FIRST + 10]) near(fewer.contributors[at(year)]! / runs.base.contributors[at(year)]!, 0.97, 0.0005, String(year));
  near(fewer.points[at(FIRST + 5)]! / runs.base.points[at(FIRST + 5)]!, 1, 0.001, "nobody retires earlier");
  assert.equal(fewer.rows[1]!.accounts.rate, runs.base.rows[1]!.accounts.rate, "the rate of the first year is already set");
});

test("no pension falls in euros in any case, but it can stand still", () => {
  const values = cases.map(({ shocked }) => shocked.rows.slice(0, 12).map(({ value }) => value));
  for (const [i, row] of values.entries()) row.slice(1).forEach((value, year) => assert.ok(value >= row[year]!, `${cases[i]!.name} ${cases[i]!.size} ${year}`));
  assert.ok(values.some((row) => row[2] === row[1]));
});

test("low, middle and high are in order for output and for the contribution rate of the deep slump", () => {
  for (const { name, paths } of SWITCHES) {
    const worst = SIZES.map((size) => Math.min(...pathOf(paths[size], runs.unemployed).output));
    assert.ok(worst[0]! >= worst[1]! && worst[1]! >= worst[2]!, name);
  }
  const [low, middle, high] = cases.slice(0, 3).map(({ shocked }) => averageRate(runs, shocked));
  assert.ok(low! < middle! && middle! < high!);
});

test("higher prices alone take their share of the take-home pay", () => {
  const path: Path = { output: [0], prices: [0.25], pay: [0], jobs: [0], contributors: [0] }, { employee, pensioner } = lossesOf(runs, path, runs.base, 1);
  near(employee.prices, -households(runs).employee() / 5, 0.01), near(pensioner.all, -households(runs).pensioner() / 5, 0.01);
});

// --- A second calculation, by the agent that checked this page: written from the text of SGB VI and not from our code ---

type Simple = { readonly rate: number; readonly value: number; readonly without: number; readonly reserve: number };
const total = (items: object): number => Object.values(items as Record<string, number>).reduce((sum, x) => sum + x, 0);

function simpleLoop({ pay, contributors }: Pick<Path, "pay" | "contributors">, last = FIRST + 10): Simple[] {
  const usual = (year: number) => runs.base.rows[Math.max(year, FIRST - 1) - FIRST + 1]!, usualRate = (year: number) => usual(year).accounts.rate;
  const gap = (row: readonly number[], year: number) => (year < FIRST ? 1 : 1 + row[Math.min(year - FIRST, row.length - 1)]!);
  const wage = (year: number) => gap(pay, year), paying = (year: number) => gap(contributors, year);
  /** What social contributions leave of pay, half of 23.8% for health, care and unemployment (rates of 2026) and half of the pension rate. */
  const net = (rate: number) => 1 - 0.119 - rate / 2, first = usual(FIRST - 1);
  const start = { rate: first.accounts.rate, value: first.value, without: 1, reserve: first.accounts.reserve };
  const done: Simple[] = [start, start];
  for (let year = FIRST; year <= last; year += 1) {
    const [older, before] = done.slice(-2) as [Simple, Simple], { income, spending, rate: normal, reserve } = usual(year).accounts;
    const left = (rate: number, rateBefore: number) => (0.96 - rate) / (0.96 - rateBefore); // section 68 (3), then (4) with a weight of one quarter
    const formula = (wage(year - 1) / wage(year - 2)) * (paying(year - 1) / paying(year - 2)) ** 0.25
      * (left(before.rate, older.rate) / left(usualRate(year - 1), usualRate(year - 2)));
    const without = before.without * formula, [was, is] = [usual(year - 1).value, usual(year).value];
    // Sections 68a, 255e, 255i: 48% of net pay until 2031, then the formula, and never less than last year.
    const valueAt = (rate: number) =>
      Math.max(before.value, year > 2031 ? (before.value * is * formula) / was : (is * wage(year - 1) * net(rate)) / net(normal));
    const end = (rate: number) => {
      const value = valueAt(rate), paid = (value + before.value) / (is + was), more = rate / normal, late = wage(year - 2);
      const pensions = spending.pensions + spending.health + spending.toMiners, share = income.floorRefund / pensions;
      const refund = pensions * paid * (year > 2031 ? share : Math.max(0, 1 - ((1 - share) * (without * is + before.without * was)) / (is + was) / paid));
      const general = income.federalGeneral * late * more; // section 213 (2); then 177, 213 (3) and (4)
      const paidIn = income.compulsory + income.otherContributions + income.unemployed;
      const change = paidIn * (wage(year) * paying(year) * more - 1) + general - income.federalGeneral
        + income.children * (late * more - 1) + income.federalAdditional * (wage(year) - 1) + income.federalRaised * (late * paying(year - 2) - 1)
        + refund - income.floorRefund - pensions * (paid - 1) - (spending.rehab + spending.admin) * (wage(year - 1) - 1);
      const own = total(spending) + pensions * (paid - 1) + (spending.rehab + spending.admin) * (wage(year - 1) - 1);
      const month = (own - general - refund - income.otherRefunds - income.fromMiners - income.mothersRefund) / 12;
      const left = before.reserve + reserve - usual(year - 1).accounts.reserve + change;
      return { value, reserve: left, months: left / month };
    };
    // Section 158: the rate stays while the reserve ends between 0.3 and 1.5 months. The rate of the first year is already set.
    const { months } = end(before.rate), goal = months < 0.3 ? 0.3 : months > 1.5 ? 1.5 : undefined;
    let rate = year === FIRST ? normal : before.rate;
    if (year > FIRST && goal) for (rate = 0.15; end(rate).months < goal;) rate = Math.round(1000 * rate + 1) / 1000;
    const { value, reserve: now } = end(rate);
    done.push({ rate, value, without, reserve: now });
  }
  return done.slice(2);
}

test("a second, simple calculation from the text of the law gives the same changes", () => {
  const usual = simpleLoop({ pay: [0], contributors: [0] });
  usual.forEach(({ rate }, i) => near(rate, runs.base.rows[i + 1]!.accounts.rate, 1e-9, `rate without a shock ${FIRST + i}`));
  for (const { name, size, path, shocked } of cases) {
    const simple = simpleLoop(path), changes = changesOf(runs, shocked, YEARS_LATER);
    for (const { later, rate, value } of changes) {
      near(simple[later]!.rate - usual[later]!.rate, rate, later <= 2 ? 0.00101 : 0.00201, `${name} ${size}, rate after ${later}`);
      near(simple[later]!.value / usual[later]!.value - 1, value, later <= 2 ? 0.001 : 0.008, `${name} ${size}, value after ${later}`);
    }
  }
});
