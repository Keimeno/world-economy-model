import assert from "node:assert/strict";
import { test } from "node:test";
import { add, column, continueIndex, growth, inPricesOf, money, priceIndex, realGrowth, scale, subtract, sum } from "./index.ts";
import type { Part, PriceIndex } from "./index.ts";
import { mistakes } from "./mistakes.ts";
import type { Mistake } from "./mistakes.ts";
import { averageRates, convert, inEuros, purchasingPower, yearEndRates } from "./currencies.ts";
import old from "./old-currencies.json" with { type: "json" };
import { open } from "../records/index.ts";

// Figures are invented unless a test says official.
const euros = { currency: "EUR", prices: "current", kind: "per year", scope: "per person", place: "DE" } as const;
const inflation = [0.03, 0.07, 0.06, 0.02, 0.02, 0.02];
const prices = priceIndex("consumer prices", "DE", 2021, inflation);
const pay = money(50_000, euros, 2026);

/** Equal up to the rounding of the computer, or up to a given share. */
const close = (got: ArrayLike<number>, want: ArrayLike<number>, tolerance = 1e-12) => {
  assert.equal(got.length, want.length);
  Array.from(want).forEach((w, i) => assert.ok(Math.abs(got[i]! - w) <= tolerance * Math.max(1, Math.abs(w)), `${got[i]} instead of ${w}`));
};

const fromFile = (x: unknown) => JSON.parse(JSON.stringify(x));

/** What no compiler can see: years, gaps, and whatever comes from files. */
const onlyWhenRunning: readonly Mistake[] = [
  ["euros of 2026 plus euros of 2040", () => add(pay, money(50_000, euros, 2040)), /2026\] does not fit .*2040\]/],
  ["columns that start in different years", () => add(column([1, 2], euros, 2025), column([1, 2], euros, 2026)), /2025 to 2026.* does not fit .*2026 to 2027/],
  ["columns that end in different years", () => add(column([1, 2], euros, 2025), column([1, 2, 3], euros, 2025)), /to 2026.* does not fit .*to 2027/],
  ["a wrong currency inside a file", () => add(pay, fromFile({ ...pay, label: { ...euros, currency: "DEM" } })), /EUR.* does not fit .*DEM/],
  ["a label without a scope in a file", () => money(50_000, fromFile({ ...euros, scope: undefined }), 2026), /label with gaps/],
  ["a label without a currency in a file", () => column([50_000], fromFile({ ...euros, currency: "" }), 2026), /label with gaps/],
  ["a label without a place in a file", () => money(50_000, fromFile({ ...euros, place: undefined }), 2026), /label with gaps/],
  ["an unknown kind in a file", () => money(50_000, fromFile({ ...euros, kind: "per week" }), 2026), /label with gaps/],
  ["an amount that is text", () => money(fromFile("50000"), euros, 2026), /no amount for 2026/],
  ["a year that is missing", () => money(50_000, euros, NaN), /not a year/],
  ["a gap in a column", () => column([48_000, NaN, 50_000], euros, 2024), /no amount for 2025/],
  ["a factor that is missing", () => scale(pay, NaN), /times NaN/],
  ["a sum of nothing", () => sum([]), /empty/],
  ["a year before the prices begin", () => inPricesOf(pay, 2019, prices), /no price for 2019/],
  ["a year after the prices end", () => inPricesOf(money(50_000, euros, 2027), 2020, prices), /no price for 2027/],
  ["future inflation that leaves out a year", () => continueIndex(prices, 2028, [0.02]), /go on in 2027, not in 2028/],
  ["prices that fall to nothing", () => inPricesOf(pay, 2027, continueIndex(prices, 2027, [-1])), /no price for 2027/],
  ["growth from zero", () => growth(column([0, 5], euros, 2025)), /no growth for 2026/],
];

const kronor = { currency: "SEK", prices: "current", kind: "per year", scope: "per person", place: "SE" } as const;
const average = averageRates("SEK", "SE", "EUR", 2025, [11, 10]), savings = { ...kronor, kind: "at year end" } as const;
const parity = <const C extends string, const P extends string>(currency: C, place: P, values: number[], from = 2025) =>
  ({ currency, place, from, values: Float64Array.from(values) });
const power = purchasingPower(parity("SEK", "SE", [13, 14]), parity("EUR", "DE", [1, 1.25]));

const whenConverting: readonly Mistake[] = [
  ["a rate of another year", () => convert(money(100, kronor, 2024), "average rate", average), /no average rate of SEK in SE for 2024/],
  ["a year after the rates end", () => convert(column([1, 2, 3], kronor, 2025), "average rate", average), /no average rate of SEK in SE for 2027/],
  ["a missing rate", () => convert(money(1, kronor, 2026), "average rate", averageRates("SEK", "SE", "EUR", 2025, [11, NaN])), /no average rate .* for 2026/],
  ["a rate of zero", () => convert(money(1, savings, 2025), "year-end rate", yearEndRates("SEK", "SE", "EUR", 2025, [0])), /no year-end rate .* for 2025/],
  ["a missing parity of the other place", () =>
    convert(money(1, kronor, 2025), "purchasing power", purchasingPower(parity("SEK", "SE", [13]), parity("EUR", "DE", [NaN]))), /no purchasing power/],
  ["parities of different years", () => purchasingPower(parity("SEK", "SE", [13]), parity("EUR", "DE", [1], 2026)), /SE and DE have other years/],
  ["amounts of two years, each at its own rate", () =>
    add(convert(money(1, kronor, 2025), "average rate", average), convert(money(1, kronor, 2026), "average rate", average)), /2025\] does not fit .*2026\]/],
  ["a converted amount taken in as data", () =>
    money(1, convert(money(1, kronor, 2025), "average rate", average).label, 2025), /not converted at the average rate of 2025/],
  ["marks of another country", () => inEuros(money(1, { ...euros, currency: "DEM", place: "FR" }, 1990)), /DEM was the money of DE, not of FR/],
  ["prices without a year, from a file", () =>
    convert(fromFile({ ...money(1, kronor, 2025), label: { ...kronor, prices: "old prices" } }), "average rate", average),
    /no year in "old prices"/],
];

for (const [what, calculation, because] of [...mistakes, ...onlyWhenRunning, ...whenConverting])
  test(`refused when running: ${what}`, () => assert.throws(calculation, because));

test("single amounts: add, subtract, scale, sum", () => {
  const rent = money(12_000, euros, 2026);
  assert.deepEqual(add(pay, rent), money(62_000, euros, 2026));
  assert.deepEqual(subtract(pay, rent), money(38_000, euros, 2026));
  assert.deepEqual(scale(pay, 0.5), money(25_000, euros, 2026));
  assert.deepEqual(sum([pay, rent, rent]), money(74_000, euros, 2026));
});

test("columns: add, subtract, scale, sum, and the inputs stay as they were", () => {
  const a = column([1, 2, 3], euros, 2024), b = column([10, 20, 30], euros, 2024);
  assert.deepEqual(add(a, b), column([11, 22, 33], euros, 2024));
  assert.deepEqual(subtract(b, a), column([9, 18, 27], euros, 2024));
  assert.deepEqual(scale(a, 2), column([2, 4, 6], euros, 2024));
  assert.deepEqual(sum([a, b, b]), column([21, 42, 63], euros, 2024));
  assert.deepEqual([a, b], [column([1, 2, 3], euros, 2024), column([10, 20, 30], euros, 2024)]);
  const figures = Float64Array.of(1, 2, 3), c = column(figures, euros, 2024);
  figures[0] = 99;
  assert.deepEqual(c, a);
});

test("growth is a share and starts one year later", () => {
  const { from, values } = growth(column([100, 103.4, 103.4], euros, 2024));
  assert.equal(from, 2025);
  close(values, [0.034, 0]);
});

test("taking inflation out: 103 euros of 2021 are 100 in prices of 2020, and the label says so", () => {
  const real = inPricesOf(money(103, euros, 2021), 2020, prices);
  close([real.amount], [100]);
  assert.deepEqual(real.label, { ...euros, prices: "consumer prices of 2020" });
  assert.equal(real.year, 2021);
  const path = inPricesOf(column([100, 103, 110.21], euros, 2020), 2020, prices);
  close(path.values, [100, 100, 100]);
  assert.deepEqual([path.label.prices, path.from], ["consumer prices of 2020", 2020]);
  assert.equal(inPricesOf(pay, 2026, prices).amount, pay.amount, "nothing changes in prices of the same year");
});

test("the base of an index does not matter", () => {
  const with100 = { ...prices, values: prices.values.map((value) => 100 * value) };
  close([inPricesOf(pay, 2020, with100).amount], [inPricesOf(pay, 2020, prices).amount]);
});

test("runs share the past and continue it with their own inflation", () => {
  const past = priceIndex("consumer prices", "DE", 2021, [0.03, 0.07]);
  const calm = continueIndex(past, 2023, [0.02, 0.02]), wild = continueIndex(past, 2023, [0.1, 0.1]);
  assert.deepEqual(calm, priceIndex("consumer prices", "DE", 2021, [0.03, 0.07, 0.02, 0.02]));
  assert.deepEqual(past, priceIndex("consumer prices", "DE", 2021, [0.03, 0.07]));
  const euros2024 = money(100, euros, 2024);
  close([inPricesOf(euros2024, 2022, calm).amount, inPricesOf(euros2024, 2022, wild).amount], [100 / 1.02 ** 2, 100 / 1.1 ** 2]);
  close([subtract(inPricesOf(euros2024, 2022, calm), inPricesOf(euros2024, 2022, wild)).amount], [100 / 1.02 ** 2 - 100 / 1.1 ** 2]);
});

// Official: Eurostat, table nama_10_gdp, Germany, million euros, taken by script from our copy of 2026-12-25 (data/copies.csv).
const output = { currency: "million EUR", prices: "current", kind: "per year", scope: "total", place: "DE" } as const;

test("official: spending of households (P31_S14_S15) in prices of 2020", () => {
  const spending = column([1_785_289, 1_884_403, 2_138_784], output, 2020); // CP_MEUR
  const index: PriceIndex<string, "DE"> = { name: "household prices", place: "DE", from: 2020, values: Float64Array.of(100, 103.34, 110.303) }; // PD20_EUR
  close(inPricesOf(spending, 2020, index).values, [1_785_289, 1_823_494.2, 1_939_002.4], 1e-5); // CLV20_MEUR; the index has three decimals
});

test("official: German output grew by 1.9% in 2022 and shrank by 1.0% in 2023", () => {
  // Amounts of 2021 to 2023 (CP_MEUR), then those of 2022 and 2023 in prices of the year before (PYP_MEUR). Imports count against output.
  // From top to bottom: P31_S14_S15, P3_S13, P5G, P6, P7. Eurostat marks 2023 as provisional.
  const table: readonly (readonly [name: string, amounts: readonly number[], inPricesBefore: readonly number[]])[] = [
    ["households", [1_884_403, 2_138_784, 2_274_314], [2_003_776, 2_134_323]],
    ["government", [817_221, 867_494, 898_546], [820_008, 857_329]],
    ["investment", [833_028, 922_073, 926_737], [828_011, 895_141]],
    ["exports", [1_567_336, 1_822_956, 1_826_633], [1_629_969, 1_806_563]],
    ["imports", [-1_388_898, -1_740_677, -1_671_300], [-1_499_357, -1_723_489]],
  ];
  const parts = table.map(([name, amounts, before]) => ({
    amounts: column(amounts, output, 2021),
    prices: priceIndex(`prices of ${name}`, "DE", 2022, before.map((b, i) => amounts[i + 1]! / b - 1)),
  }));
  assert.deepEqual(sum(parts.map((part) => part.amounts)), column([3_713_090, 4_010_630, 4_254_930], output, 2021)); // B1GQ
  const { from, values } = realGrowth(parts);
  assert.equal(from, 2022);
  close(values, [3_782_407 / 3_713_090 - 1, 3_969_867 / 4_010_630 - 1]); // B1GQ, PYP_MEUR against CP_MEUR
  assert.deepEqual(Array.from(values, (value) => (100 * value).toFixed(1)), ["1.9", "-1.0"]); // CLV_PCH_PRE
});

/** Quantities of three years at a price that starts at 1 and rises by the same share every year. */
const part = (quantities: readonly number[], yearlyRise: number): Part => ({
  amounts: column(quantities.map((quantity, i) => quantity * (1 + yearlyRise) ** i), output, 2024),
  prices: priceIndex("prices of the part", "DE", 2025, [yearlyRise, yearlyRise]),
});

test("real growth counts quantities, whatever inflation does", () => {
  const first = (102 + 60) / (100 + 50) - 1, second = (105 * 1.01 + 58 * 0.97) / (102 * 1.01 + 60 * 0.97) - 1;
  for (const inflation of [0, 0.05, 3]) {
    const parts = [part([100, 102, 105], 1.01 * (1 + inflation) - 1), part([50, 60, 58], 0.97 * (1 + inflation) - 1)];
    close(realGrowth(parts).values, [first, second]);
  }
});

test("with the same prices for every part, real growth is the growth of the total without inflation", () => {
  const a = column([100, 110, 130], euros, 2024), b = column([50, 45, 60], euros, 2024);
  const without = growth(inPricesOf(add(a, b), 2020, prices));
  assert.equal(realGrowth([{ amounts: a, prices }, { amounts: b, prices }]).from, without.from);
  close(realGrowth([{ amounts: a, prices }, { amounts: b, prices }]).values, without.values);
});

test("ten times the money: ten times the amounts, the same growth", () => {
  const run = (times: number) => {
    const a = column([48_000.5, 49_000, 50_000].map((x) => x * times), euros, 2024), b = column([12_348, 0.01, 7].map((x) => x * times), euros, 2024);
    const single = money(1_234.56 * times, euros, 2026);
    const amounts = [add(a, b), subtract(a, b), scale(a, 0.186), sum([a, b, b]), inPricesOf(a, 2020, prices)].flatMap((x) => [...x.values]);
    const singles = [add(single, single), subtract(single, scale(single, 0.3)), sum([single, single]), inPricesOf(single, 2020, prices)].map((x) => x.amount);
    return { amounts: [...amounts, ...singles], growth: [...growth(a).values, ...realGrowth([{ amounts: a, prices }, { amounts: b, prices }]).values] };
  };
  const once = run(1), tenTimes = run(10);
  close(tenTimes.amounts.map((x) => x / 10), once.amounts);
  close(tenTimes.growth, once.growth);
});

test("round trip: inflation out, and back again", () => {
  for (const amount of [0.01, 1, 12_348.5, 5.4e11]) for (const [own, other] of [[2020, 2026], [2026, 2020], [2023, 2021]] as const) {
    const there = inPricesOf(money(amount, euros, own), other, prices).amount;
    close([inPricesOf(money(there, euros, other), own, prices).amount / amount], [1]);
  }
});

test("round trip: inflation to index and back, and growth with inflation is growth without it times inflation", () => {
  close(growth(prices).values, inflation);
  const path = column([40_000, 41_000, 43_500, 47_000, 48_000, 49_000, 50_000], euros, 2020);
  const without = growth(inPricesOf(path, 2026, prices)).values;
  close(growth(path).values, inflation.map((rate, i) => (1 + rate) * (1 + without[i]!) - 1));
});

test("three ways to convert, each with its own label", () => {
  const pay = convert(money(550_000, kronor, 2025), "average rate", average);
  assert.deepEqual([pay.amount, pay.year, pay.label], [50_000, 2025, { ...kronor, currency: "EUR", converted: "average rate of 2025" }]);
  const saved = convert(money(1_200_000, savings, 2025), "year-end rate", yearEndRates("SEK", "SE", "EUR", 2025, [12]));
  assert.deepEqual([saved.amount, saved.label], [100_000, { ...savings, currency: "EUR", converted: "year-end rate of 2025" }]);
  const living = convert(money(560_000, kronor, 2026), "purchasing power", power);
  assert.deepEqual([living.amount, living.label],
    [50_000, { ...kronor, currency: "EUR", prices: "prices in DE of 2026", converted: "purchasing power of 2026" }]);
});

test("a column takes the rate of each year, and millions stay millions", () => {
  const all = convert(column([110, 100], { ...kronor, currency: "million SEK", scope: "total" }, 2025), "average rate", average);
  assert.deepEqual([[...all.values], all.label.currency, all.label.converted], [[10, 10], "million EUR", "average rate of each year"]);
  assert.deepEqual([...add(all, all).values], [20, 20], "converted in the same way they can be added up");
});

test("without inflation the rate is that of the prices, not that of the year of the amount", () => {
  const swedish = priceIndex("consumer prices", "SE", 2026, Array(40).fill(0.02)), far = money(100_000, kronor, 2060);
  const real = convert(inPricesOf(far, 2026, swedish), "average rate", average);
  close([real.amount], [100_000 / 1.02 ** 34 / 10]);
  assert.deepEqual([real.year, real.label.prices, real.label.converted], [2060, "consumer prices of 2026", "average rate of 2026"]);
  assert.throws(() => convert(far, "average rate", average), /for 2060/, "in money of 2060 there is no rate");
});

// Official: data/facts/oecd-pensions, European Central Bank and Eurostat.
test("official: 1,000 kronor of 2025 are 90 euros at the bank and buy what 79 euros buy in Germany", () => {
  const ledger = open(new URL("../../data/facts/oecd-pensions", import.meta.url).pathname);
  const known = (figure: string, place: string, variant: string) => ledger.known(figure, 2025, { place, variant, world: "2026-12-26" })!.value;
  const amount = money(1_000, kronor, 2025), rate = (variant: string) => known("exchange_rate_euro", "SE", variant);
  const buys = (place: string) => known("ppp_household", place, "EU27-is-1");
  close([convert(amount, "average rate", averageRates("SEK", "SE", "EUR", 2025, [rate("average")])).amount], [90.36], 1e-3);
  const parities = purchasingPower(parity("SEK", "SE", [buys("SE")]), parity("EUR", "DE", [buys("DE")]));
  close(parities.values, [12.66], 1e-3); // the README of the figures works out the same
  close([convert(amount, "purchasing power", parities).amount], [78.97], 1e-3);
  const saved = convert(money(1_000, savings, 2025), "year-end rate", yearEndRates("SEK", "SE", "EUR", 2025, [rate("end-of-year")]));
  close([saved.amount * rate("end-of-year")], [1_000]);
});

test("old currencies: 100 marks are 51.13 euros, the original stays, and the sum of two parts is the euro amount of the sum", () => {
  const marks = { ...euros, currency: "DEM" } as const, { euros: now, original } = inEuros(money(100, marks, 1990));
  assert.deepEqual([now.amount.toFixed(2), now.label.currency, now.label.converted], ["51.13", "EUR", undefined]);
  assert.deepEqual(original, money(100, marks, 1990));
  close([add(now, now).amount], [inEuros(money(200, marks, 1990)).euros.amount]);
  close([add(money(50, euros, 1990), now).amount, add(now, money(50, euros, 1990)).amount], [50 + 100 / 1.95583, 50 + 100 / 1.95583]); // the same money
  const west = inEuros(column([1.95583], { ...marks, currency: "million DEM", place: "DE-W" }, 1990)).euros;
  assert.deepEqual([west.values[0], west.label.currency], [1, "million EUR"]);
});

test("old currencies: 21 with six digits each, one country per currency", () => {
  const all = Object.values(old.currencies);
  assert.deepEqual([all.length, new Set(all.map(({ place }) => place)).size], [21, 21]);
  // Every country that uses the euro has given up exactly one. As a check of typing: francs of Belgium and Luxembourg, marks and leva were worth the same.
  assert.equal(old.currencies.BEF.perEuro, old.currencies.LUF.perEuro);
  assert.equal(old.currencies.DEM.perEuro, old.currencies.BGN.perEuro);
  for (const { perEuro } of all) assert.equal(Number(perEuro.toPrecision(6)), perEuro);
});

test("ten times the money, converted: ten times the amount, the same label", () => {
  const once = convert(money(1_234.5, kronor, 2026), "purchasing power", power), tenTimes = convert(money(12_345, kronor, 2026), "purchasing power", power);
  close([tenTimes.amount / 10], [once.amount]);
  assert.deepEqual(tenTimes.label, once.label);
});
