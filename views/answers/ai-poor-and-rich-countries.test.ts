import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import data from "../../paths/ai/scenarios.json" with { type: "json" };
import {
  cases, catchUp, closerSince, fromToday, GROUPS, IN_1995, INCOME_2025, lag, lineOf, localPrices, median, NOW, openAiWorld, openWorldBank,
  priceFall, prices, reached, realGrowth, relative, shareOfIncome, tables, useByGroup, users, WORLD_BANK_GROWTH, YEARS,
} from "./ai-poor-and-rich-countries.ts";

const read = (file: string): string => readFileSync(new URL(`../../${file}`, import.meta.url), "utf8");
const page = read("views/answers/ai-poor-and-rich-countries.md"), flat = page.replace(/\s+/g, " "), ai = openAiWorld(), bank = openWorldBank();
const near = (a: number, b: number, limit: number, what = "") => assert.ok(Math.abs(a - b) <= limit, `${what}: ${a} and ${b}`);

test("every table of the page is what the script says today", () => {
  for (const [name, table] of Object.entries(tables())) {
    assert.ok(page.includes(table), `${name} is out of date: node views/answers/ai-poor-and-rich-countries.ts`);
    assert.doesNotMatch(table, /NaN|undefined|Infinity/);
  }
});

test("each country stands in one group, then and now", () => {
  for (const [groups, sizes] of [[NOW, [25, 47, 59, 86]], [IN_1995, [63, 66, 28, 47]]] as const) {
    const all = GROUPS.flatMap((group) => groups[group]);
    assert.equal(new Set(all).size, all.length);
    assert.deepEqual(GROUPS.map((group) => groups[group].length), sizes);
  }
});

test("the numbers in the text: use of AI", () => {
  const list = users(ai, bank), own = list.filter(({ copied }) => !copied), use = useByGroup(list);
  assert.equal(list.length, 141), assert.equal(own.length, 100);
  near(lineOf(list).slope, 6, 0.5), near(lineOf(own).slope, 8, 0.5), near(lineOf(list).explained, 0.58, 0.02), near(lineOf(own).explained, 0.58, 0.02);
  assert.deepEqual([use.low.copied, use.low.countries], [19, 21]);
  near(use.high.use - use.high.before, 6.4, 0.1);
  for (const group of GROUPS) near(use[group].use / use[group].before, 1.25, 0.05, group);
  const { at } = lineOf(own), gap = (country: string): number => { const one = own.find((row) => row.country === country)!; return one.use - at(one.income); };
  for (const country of ["AE", "SG", "FR", "JO", "LB", "VN", "ZA", "PH"]) assert.ok(gap(country) > 5, country);
  for (const country of ["RU", "BY", "AM", "RO", "KZ", "TH", "CN", "JP"]) assert.ok(gap(country) < -5, country);
});

test("the numbers in the text: prices", () => {
  const cost = prices(ai), [india, indonesia] = localPrices(ai, bank);
  near(cost.smallest, 0.1, 0.01), near(cost.dearestSmall, 0.47, 0.01), near(cost.bigModel, 4, 0.3);
  for (const price of cost.largest) near(price, 8, 0.5);
  assert.ok(flat.includes("cost 10 to 47 cents a month"));
  near(priceFall(ai).times, 300, 10);
  near(india!.dollars, 4.6, 0.05), near(indonesia!.dollars, 4.6, 0.05), near(india!.share, 2, 0.1), near(indonesia!.share, 1, 0.1);
  assert.ok(shareOfIncome(cost.plus, INCOME_2025.low) > 25 && shareOfIncome(cost.go, INCOME_2025["lower-middle"]) > 2);
});

test("the numbers in the text: the past", () => {
  const { each, countries, closer } = catchUp(bank, { group: "low" });
  assert.deepEqual([countries, closer], [60, 43]);
  for (const [country, from, to] of [["ET", 1.7, 4.8], ["RW", 2.1, 5.5], ["GH", 8, 11.4], ["MG", 4.6, 2.6], ["CF", 3.8, 2.7]] as const) {
    near(each.get(country)![0]!, from, 0.11, country), near(each.get(country)![2]!, to, 0.06, country);
  }
  assert.deepEqual(closerSince(bank, { group: "low" }, 1995), { closer, countries }, "a second way to the same count");
  assert.deepEqual(closerSince(bank, { group: "low" }, 1990), { closer: 33, countries: 60 });
  const { each: upper } = catchUp(bank, { group: "upper-middle" });
  for (const [country, from, to] of [["ZA", 30, 22], ["MX", 37, 34], ["BR", 34, 31]] as const) {
    near(upper.get(country)![0]!, from, 0.51, country), near(upper.get(country)![2]!, to, 0.5, country);
  }
  near(realGrowth(bank, { group: "low" }, 1995, 2025), 2.7, 0.05), near(realGrowth(bank, { group: "high" }, 1995, 2025), 1.3, 0.05);
  for (const weighted of [true, false]) near(lag(bank, { group: "low", without: ["CN", "IN"] }, 25, weighted)!, 19, 0.5);
});

test("incomes calculated a second time, in the simplest way", () => {
  const income = bank("gdp_per_person_ppp"), heads = bank("population_midyear");
  const last = (country: string) => [2025, 2024, 2023].find((year) => income.get(country)?.has(year));
  const has = (country: string) => income.get(country)?.has(1995) && income.get(country)?.has(2010) && last(country);
  const average = (list: string[], then: boolean): number => {
    let money = 0, people = 0;
    for (const country of list.filter(has)) {
      const count = heads.get(country)!.get(then ? 1995 : 2025)!;
      money += count * income.get(country)!.get(then ? 1995 : last(country)!)!, people += count;
    }
    return money / people;
  };
  const { people } = catchUp(bank, { group: "low" });
  near(people[0]!, 100 * average(IN_1995.low, true) / average(IN_1995.high, true), 1e-9);
  near(people[YEARS.length - 1]!, 100 * average(IN_1995.low, false) / average(IN_1995.high, false), 1e-9);
});

test("a path reaches a share between two years, and a group that has not says so", () => {
  const path = new Map([[2000, 4], [2001, 8], [2002, 16]]);
  near(reached(path, 12)!, 2001.5, 1e-9), assert.equal(reached(path, 20), undefined);
  assert.equal(median([3, 1, 2]), 2), assert.equal(median([4, 1, 2, 3]), 2.5);
});

test("scenario figures typed in the script stand in the collection or our note", () => {
  const all = JSON.stringify(data), note = read("research/ai-growth/imf-ai-widens-gap-between-countries.md");
  for (const text of ["Indonesia 0.09", "India 0.77", "Germany (0.83", "Rich countries in the same case: 2.4 points", "United States 0.18"]) {
    assert.ok(all.includes(text), text);
  }
  assert.match(note, /United States 5\.4% and 1\.8%/), assert.match(note, /low-income countries 2\.7% and 0\.9%/);
  const big = cases().find(({ name }) => name === "IMF, big push")!;
  near(relative(big), (100 * 102.7) / 105.4, 1e-9), near(big.total!.poor / 10, big.poor, 1e-9), near(big.total!.rich / 10, big.rich, 1e-9);
  near(fromToday(WORLD_BANK_GROWTH.without), 133, 0.5), near(fromToday(WORLD_BANK_GROWTH.withAi), 113, 0.5);
  assert.ok(flat.includes("they would have 133 after ten years without AI and 113 with it"));
  const bank4 = cases().find(({ name }) => name.startsWith("World Bank"))!;
  near(relative(bank4), 100 * ((1.049 / 1.036) / (1.041 / 1.012)) ** 10, 0.6, "with the growth rates themselves");
});

test("the page gives scenarios, no odds, and respects every country", () => {
  assert.doesNotMatch(flat, /likely|probabl|backward|third world|underdeveloped|\bodds\b/i);
  const needed = ["not a forecast", "It is not a test of AI", "What nobody can know", "How sure is each part", "36 to 1", "33 of 60", "Who has an interest?"];
  for (const text of needed) assert.ok(flat.includes(text), text);
  const answer = flat.split("## The answer")[1]!.split("## One table")[0]!;
  assert.deepEqual([...answer.matchAll(/ (\d)\. /g)].map((hit) => hit[1]), ["1", "2", "3", "4", "5"]);
});
