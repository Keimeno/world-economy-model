// A country that does not exist, with its own money, goes through packages and blocks that have never heard of it (STANDARDS.md, section 3).
import assert from "node:assert/strict";
import { test } from "node:test";
import { projectWithRanges } from "../../blocks/people/ranges.ts";
import type { People } from "../../blocks/people/types.ts";
import { ofLastPay, steadyLife } from "../../packages/lives/index.ts";
import { averageRates, convert } from "../../packages/money/currencies.ts";
import { add, inPricesOf, money, priceIndex } from "../../packages/money/index.ts";
import { draws, pair, rangeOf } from "../../packages/runner/index.ts";
import { changed, inOtherUnits, LAW } from "../../rules/xx/pension/pension.ts";
import { country, countryWith, economy, people as learned, yearsToLive } from "./country.ts";
import { inEuros, PER_MONTH } from "./euros.ts";
import { END, model, outlook, START, THEMES, UNCERTAIN } from "./outlook.ts";
import { atWork, history, later } from "./population.ts";

const toLive = yearsToLive(), now = economy(toLive), today = outlook(), formula = later(END + 1);
const count = (people: People, year: number, from = 0) =>
  [people.men, people.women].reduce((all, rows) => all + rows[year - people.from]!.slice(from).reduce((sum, n) => sum + n, 0), 0);
const near = (a: number, b: number, share: number) => assert.ok(Math.abs(a / b - 1) <= share, `${a} is not within ${share} of ${b}`);
const pensioner = (pay = 1, born = 1964) => steadyLife(`born ${born}, ${pay} times average pay`, born, 20, country.regularAge(born), pay);

test("people: the block finds the numbers of the formula in its past", () => {
  const { births, migration, longevity } = learned.middle;
  near(births.perWoman, 1.7, 1e-9);
  near(migration.men.reduce((a, b) => a + b) + migration.women.reduce((a, b) => a + b), 20_000, 0.001);
  // Death rates of XX fall by 1.5% a year. The block mixes in a quarter of the usual 3% of real countries.
  near(longevity.fall.men[60]!, 0.75 * 0.015 + 0.25 * 0.03, 0.02);
});

test("people: 40 years ahead the block is within 0.5% of the formula, within 1.5% from 65 on, and inside its own range", () => {
  near(count(today.people, END), count(formula, END), 0.005);
  near(count(today.people, END, 65), count(formula, END, 65), 0.015);
  const { apart } = projectWithRanges(history, START, END).range((people, ahead) => count(people, START + ahead, 65), END - START);
  assert.ok(apart.low < count(formula, END, 65) && count(formula, END, 65) < apart.high);
});

test("contributors: a year without change in the first year, and 40 years ahead within 3% of the formula", () => {
  const paid = (year: number, people: People) => (["men", "women"] as const).reduce((all, sex) => {
    const row = people[sex][year - START]!;
    return all + row.reduce((sum, n, age) => sum + ((n + (row[age - 1] ?? n)) / 2) * atWork(sex, age, year, today.regularAge) * (sex === "men" ? 1.2 : 1), 0);
  }, 0);
  assert.equal(today.contributors[0], 1);
  assert.equal(today.contributors.length, END - START + 1);
  near(today.contributors.at(-1)!, paid(END, formula) / paid(START, formula), 0.03);
});

test("pensioners: the volume grows like the people past their own regular age", () => {
  // On 1 January people of an age are born in the year before, some just now a year older and some nearly a year on.
  const onDay = (year: number) => [today.people.men, today.people.women].reduce((all, rows) => all + rows[year - START]!.reduce((sum, n, age) => {
    const starts = today.regularAge(year - 1 - age) / 12;
    return sum + n * Math.min(1, Math.max(0, age + 1 - starts)) * Math.min(1, (starts - 15) / 50);
  }, 0), 0);
  near(today.pensioners.at(-1)!, (onDay(END) + onDay(END + 1)) / (onDay(START) + onDay(START + 1)), 0.002);
});

test("the regular age follows life expectancy: longer lives, later pensions", () => {
  const long = countryWith(yearsToLive({ longevity: -1 })), short = countryWith(yearsToLive({ longevity: 1 }));
  assert.deepEqual([1940, 1964].map(country.regularAge), [732, 755]);
  for (const born of [1940, 1964]) assert.equal(long.regularAge(born), short.regularAge(born), "set by 2026, so nothing can move it");
  assert.notEqual(long.regularAge(2000), short.regularAge(2000));
});

test("paired question: what if from 2027 every gain in life expectancy goes into the regular age?", () => {
  const reform = changed(LAW, "age_share", 2027, 1), options = { seed: 7, n: 16, themes: THEMES };
  const [apart, together] = [false, true].map((together) => pair(model, LAW, reform, draws(UNCERTAIN, { ...options, together })));
  for (const { contributors, pensioners, cost } of [apart!, together!]) {
    const [work, paid, share] = [contributors, pensioners, cost].map((outcome) => rangeOf(outcome!.change));
    assert.ok(work!.low > 0 && paid!.high < 0 && share!.high < 0, "more contributors, fewer pensioners, lower cost in at least 8 of 10 draws");
    assert.ok(share!.high - share!.low < rangeOf(cost!.before).high - rangeOf(cost!.before).low, "the change is surer than the level");
  }
  const none = pair(model, LAW, [...LAW], draws(UNCERTAIN, { ...options, n: 2, together: false }));
  assert.ok(none.cost!.change.every((x) => x === 0), "without a change of the law nothing changes");
});

test("the order of the changes and of the uncertain values changes nothing", () => {
  const years = (law: typeof LAW) => changed(law, "residence_full", 2030, 45), age = (law: typeof LAW) => changed(law, "age_share", 2027, 1);
  const cost = outlook(years(age(LAW))).cost;
  assert.deepEqual(cost, outlook(age(years(LAW))).cost);
  assert.ok(cost.at(-1)! > outlook(age(LAW)).cost.at(-1)!, "a full pension after 45 years costs more");
  const options = { seed: 7, n: 2, together: false, themes: THEMES }, turned = Object.fromEntries(Object.entries(UNCERTAIN).reverse()) as typeof UNCERTAIN;
  const run = (inputs: typeof UNCERTAIN) => pair(model, LAW, changed(LAW, "age_share", 2027, 1), draws(inputs, options)).cost!.change;
  assert.deepEqual(run(turned), run(UNCERTAIN));
});

test("the pension in euros in three ways, each with its label, and never mixed", () => {
  const life = pensioner(), start = country.regularAge(1964), { pension, saved, traded, compared, savedInEuros } = inEuros(country, life, start, now);
  assert.ok(pension.amount > 100_000, "amounts of XX are large");
  assert.deepEqual([traded.amount, traded.label.converted], [pension.amount / 2500, "average rate of 2026"]);
  assert.deepEqual([compared.amount, compared.label.prices], [pension.amount / (1700 / 1.0625), "prices in DE of 2026"]);
  assert.deepEqual([savedInEuros.amount, savedInEuros.label.converted], [saved.amount / 2600, "year-end rate of 2026"]);
  // @ts-expect-error two ways of converting
  assert.throws(() => add(traded, compared), /does not fit/);
  // @ts-expect-error a pension is no stock of money
  assert.throws(() => add(traded, savedInEuros), /does not fit/);
});

test("a pension of 2055 has no exchange rate, but one in prices of 2026 has", () => {
  const start = country.regularAge(1990), life = pensioner(1, 1990), rates = averageRates("XXX", "XX", "EUR", 2026, [2500]);
  const far = money(country.pensionOf(life, start, now).parts.flat!, PER_MONTH, 2055), prices = priceIndex("consumer prices", "XX", 2027, Array(29).fill(0.02));
  assert.throws(() => convert(far, "average rate", rates), /no average rate of XXX in XX for 2055/);
  near(convert(inPricesOf(far, 2026, prices), "average rate", rates).amount, far.amount / 1.02 ** 29 / 2500, 1e-9);
});

test("ten times the money: ten times the pension, and no share moves", () => {
  const other = countryWith(toLive, inOtherUnits(LAW, 10)), more = economy(toLive, 10), tenTimes = outlook(inOtherUnits(LAW, 10), {}, 10);
  for (const pay of [0.5, 1, 3]) {
    const life = pensioner(pay), start = country.regularAge(1964), once = country.pensionOf(life, start, now), ten = other.pensionOf(life, start, more);
    for (const [part, value] of Object.entries(once.parts)) near(ten.parts[part]!, 10 * value, 1e-12);
    near(ofLastPay(ten, life, more), ofLastPay(once, life, now), 1e-12);
  }
  for (const what of ["contributors", "pensioners", "cost"] as const) tenTimes[what].forEach((x, i) => near(x, today[what][i]!, 1e-12));
});

test("impossible lives are refused", () => {
  const start = country.regularAge(1964);
  assert.throws(() => country.pensionOf(pensioner(), start - 1, now), /the regular age is 755/);
  assert.throws(() => steadyLife("never worked", 1964, 70, start), /before it starts/);
});
