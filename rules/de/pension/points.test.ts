// Official examples first, then the original code on a grid, then the typical lives. Sources of the official examples:
//   204  "Rente: So wird sie berechnet", pension insurance, July 2019, https://fu-berlin.de/sites/abt-1/referate/1c/personalentwicklung/medien/rente_so_wird_sie_berechnet_alte_bundeslaender.pdf
//   A815 "Ratgeber zur Rente", labour ministry, July 2019, https://fu-berlin.de/sites/abt-1/referate/1c/personalentwicklung/medien/BMAS_Ratgeber-zur-Rente.pdf
//   200  "Die richtige Altersrente für Sie", pension insurance, July 2022, https://services.fuerth.de/fileadmin/Dateien/Altersrente.pdf
//   402  "Kindererziehung: Ihr Plus für die Rente", pension insurance, April 2023, address in points.json
//   Bundesrat papers: https://dserver.bundestag.de/brd/2019/0202-19.pdf and so on
// The pension insurance's own site was closed from 23 to 28 December 2026, so its brochures are read from public bodies that keep copies.
import { test } from "node:test";
import assert from "node:assert/strict";
import data from "./points.json" with { type: "json" };
import {
  agesFor, contributionRates, earnedAt, grossPension, longServicePoints, mostPoints, netPension, payFigures, pointsForChild, pointsForPay, startFactor,
  typicalLives, type ContributionRates, type Life,
} from "./points.ts";

const near = (actual: number, expected: number, tolerance: number, what = ""): void =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `${what} ${actual} instead of ${expected}`);
const age = (years: number, months = 0): number => years * 12 + months;
const sum = (list: readonly number[]): number => list.reduce((total, x) => total + x, 0);
const every = (from: number, to: number, step = 1): number[] => Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => from + i * step);
/** Somebody with the same relative pay in every year of work. */
const worker = (birthYear: number, workFrom: number, years: number, pay: number, births: readonly number[] = []): Life =>
  ({ name: "test", birthYear, workFrom, pay: every(1, years).map(() => pay), births });

test("points for a year's pay", () => {
  const points = (year: number, marks: number): number => {
    const { averagePay, incomeLimit } = payFigures(year);
    return pointsForPay(marks / 1.95583, averagePay, incomeLimit);
  };
  assert.equal(points(1994, 45_000), 0.9157); // 204, page 16
  assert.equal(points(1994, 110_000), 1.8558); // the same page: only 91,200 marks count
  assert.equal(points(1960, 6_101), 1); // A815, page 82
  assert.equal(points(1981, 15_450), 0.5);
  assert.equal(points(1980, 14_743), 0.5); // A815, page 83
  assert.throws(() => payFigures(2028), /2028/);
});

test("the most points a year can bring, 1960 to 2000: annex 2b of the law", () => {
  assert.deepEqual(every(1960, 2000).map(mostPoints), [
    1.6719, 1.6064, 1.5557, 1.5434, 1.559, 1.5603, 1.5769, 1.644, 1.7709, 1.7231, 1.6188, 1.527, 1.5427, 1.5086, 1.472, 1.5407, 1.5942, 1.6356, 1.6919, 1.7338,
    1.7093, 1.7087, 1.7517, 1.8022, 1.8197, 1.8364, 1.8347, 1.8131, 1.8511, 1.8271, 1.8023, 1.7559, 1.7428, 1.7933, 1.8558, 1.8474, 1.8577, 1.8871, 1.9046,
    1.9063, 1.9021,
  ]);
  assert.equal(mostPoints(2060), mostPoints(2027));
});

test("the standard pension of 45 points a year, gross and net to the cent", () => {
  const rates = (healthExtra: number, care: number): ContributionRates => ({ health: 0.146, healthExtra, care, careWithoutChildren: 0 });
  // [pension value, rates, gross, contributions, net]
  const official: [number, ContributionRates, number, number, number][] = [
    [33.05, rates(0.009, 0.0305), 17_847, 1_927.48, 15_919.52], // Bundesrat 202/19, page 12
    [34.19, rates(0.011, 0.0305), 18_462.6, 2_012.42, 16_450.18], // 191/20, page 12
    [34.19, rates(0.013, 0.0305), 18_462.6, 2_030.89, 16_431.71], // 339/21, page 12
    [37.6, rates(0.016, 0.0305), 20_304, 2_263.9, 18_040.1], // 181/23, page 12
    [39.32, contributionRates(2024), 21_232.8, 2_452.39, 18_780.41], // 188/24, page 11
    [40.79, contributionRates(2025), 22_026.6, 2_676.23, 19_350.37], // 190/25, page 11
  ];
  for (const [value, known, gross, contributions, net] of official) {
    near(12 * grossPension(45, 1, value), gross, 1e-9);
    assert.deepEqual(netPension(gross, known, true), { contributions, tax: 0, net });
  }
  assert.equal(netPension(100, contributionRates(2026), true).net, 87.65); // 243/26, page 21
  assert.equal(netPension(100, contributionRates(2027), false).net, 86.75); // 0.9 points more without children: 727/26, page 37
  const taxed = netPension(2_000, contributionRates(2026), true, (gross, contributions) => (gross - contributions) / 10);
  assert.deepEqual(taxed, { contributions: 247, tax: 175.3, net: 1_577.7 });
});

test("starting on time, early and late", () => {
  assert.equal(grossPension(43.025, 1, 33.05), 1_421.98); // 204, page 19
  // A815, pages 91 and 92: born in 1954, regular age 65 and 8 months, starts at 65 with 55 points.
  assert.equal(startFactor(agesFor(1954), age(65), age(35)), 0.976);
  assert.equal(grossPension(55, 0.976, 33.05), 1_774.12);
  assert.equal(grossPension(55, 1, 33.05), 1_817.75);
  // A815, page 95: twelve months after the regular age, which was 65 and 6 months.
  assert.equal(startFactor(agesFor(1952), age(66, 6), age(45)), 1.06);
  // Points are rounded before they are multiplied with the pension value (§§ 64, 66, 121).
  assert.equal(grossPension(30.274, 0.856, 42.52), 1_101.88);
});

test("ages and the deduction at 63 by birth year: 200, pages 8, 9, 11 and 13", () => {
  const official: [number, number, number, number][] = [
    [1956, age(65, 10), age(63, 8), 10.2], [1957, age(65, 11), age(63, 10), 10.5], [1958, age(66), age(64), 10.8], [1959, age(66, 2), age(64, 2), 11.4],
    [1960, age(66, 4), age(64, 4), 12], [1961, age(66, 6), age(64, 6), 12.6], [1962, age(66, 8), age(64, 8), 13.2], [1963, age(66, 10), age(64, 10), 13.8],
    [1964, age(67), age(65), 14.4], [2010, age(67), age(65), 14.4],
  ];
  for (const [birthYear, regular, after45Years, deduction] of official) {
    const ages = agesFor(birthYear);
    assert.deepEqual(ages, { earliest: age(63), after45Years, regular });
    near(startFactor(ages, age(63), age(35))!, 1 - deduction / 100, 1e-12, `${birthYear}`);
  }
  const ages = agesFor(1964);
  assert.equal(startFactor(ages, age(65), age(45)), 1);
  assert.equal(startFactor(ages, age(64, 11), age(45)), 0.925);
  assert.equal(startFactor(ages, age(62, 11), age(45)), undefined);
  assert.equal(startFactor(ages, age(66, 11), age(34, 11)), undefined);
  assert.equal(startFactor(ages, age(67), age(4, 11)), undefined);
  assert.equal(startFactor(ages, age(67), age(5)), 1);
});

test("points for raising children", () => {
  // 402, page 18: a month for one to four children in 2023, in whole euros, for births before and since 1992, in the West and in the East.
  const euros = (born: number, value: number): number[] => [1, 2, 3, 4].map((children) => Math.floor(grossPension(children * pointsForChild(born, 2023), 1, value)));
  assert.deepEqual([euros(1991, 36.02), euros(1992, 36.02)], [[90, 180, 270, 360], [108, 216, 324, 432]]);
  assert.deepEqual([euros(1991, 35.52), euros(1992, 35.52)], [[88, 177, 266, 355], [106, 213, 319, 426]]);
  // 402, page 9: 12, 24 and 30 months for births before 1992. 36 from 2027: Federal Law Gazette 2025 I 362.
  assert.deepEqual([2013, 2014, 2018, 2019, 2026, 2027].map((year) => pointsForChild(1980, year)), [0.9996, 1.9992, 1.9992, 2.499, 2.499, 2.9988]);

  const raising = (life: Life): number => earnedAt(life, agesFor(life.birthYear).regular).points.raisingChildren;
  // 402, page 9: two children 21 months apart count 72 months in a row, none is lost.
  assert.equal(raising(worker(1972, age(20), 47, 0.5, [age(30, 3), age(32)])), 5.9976);
  // Children of 1988 and 1993, pension from 2024: 30 and 36 months.
  assert.equal(raising(worker(1958, age(20), 46, 0.5, [age(30), age(35)])), 5.4978);
  // On top of high pay they only count up to the income limit.
  near(raising(worker(1965, age(22), 45, 1.5, [age(30)])), sum([1995, 1996, 1997].map((year) => mostPoints(year) - 1.5)), 0.02);
});

test("years with children open the way to a pension", () => {
  const factorAt = (life: Life, start: number): number | undefined => earnedAt(life, start).factor;
  // 402, pages 6 and 17: two children are enough for the regular pension, one is not.
  assert.equal(factorAt(worker(1970, age(20), 0, 0, [age(25), age(30)]), age(67)), 1);
  assert.equal(factorAt(worker(1970, age(20), 0, 0, [age(25)]), age(67)), undefined);
  // 26 years of work and ten years with a child count as 36 years for the pension at 63.
  assert.equal(factorAt(worker(1970, age(35), 26, 1, [age(25)]), age(63)), 0.856);
  assert.equal(factorAt(worker(1970, age(35), 26, 1), age(63)), undefined);
});

test("a child under ten lifts low pay by half, up to average pay, and two children bring a third of a point a year: A815, page 90", () => {
  const extra = (pay: number, births: readonly number[], birthYear = 1965, years = 45): number =>
    earnedAt(worker(birthYear, age(22), years, pay, births), age(67)).points.childUnderTen;
  // After the 36 months of child raising 84 months are left.
  assert.equal(extra(0.5, [age(30)]), 7 * 0.25);
  near(extra(0.8, [age(30)]), 7 * 0.2, 0.003);
  assert.equal(extra(1, [age(30)]), 0);
  assert.equal(extra(0.5, [age(30), age(30)]), 1.3344); // 48 months x 0.0278
  assert.equal(extra(0.5, [age(30)], 1965, 24), 0); // fewer than 25 insured years
  assert.equal(extra(0.5, [age(30)], 1950), 0); // before 1992
});

test("the supplement for long years on low pay", () => {
  const supplement = (pay: number, months: number): number => longServicePoints(every(1, months).map(() => pay / 12), months);
  // Bundestag 19/18473, page 38: 33 years at 0.3 bring 0.0882 a year, 35 years at 0.6 bring 0.1754 a year.
  assert.equal(supplement(0.3, age(33)), 2.9106);
  assert.equal(supplement(0.6, age(35)), 6.1373);
  assert.equal(supplement(0.8004, age(40)), 0);
  // The original code at 33 years, then every step up to 35 and 45 years.
  const months = [395, 396, 402, 408, 417, 419, 420, 540];
  for (const [pay, expected] of [[0.36, [0, 1.1781, 4.1155, 7.1757, 10.9463, 10.9988, 11.025, 11.025]], [0.6, [0, 0, 0, 0.0357, 4.5974, 5.6094, 6.1373, 6.1373]]] as const) {
    months.forEach((m, i) => near(supplement(pay, m), expected[i]!, 0.0001, `${pay} for ${m} months`));
  }
  assert.equal(supplement(0.29, age(40)), 0); // less than 0.3 points a year does not count
});

test("whole lives", () => {
  // 204, page 25: average pay from 1974 to 2018 brings about 1,487 euros.
  const standard = earnedAt(worker(1954, age(20), 45, 1), age(65, 8));
  assert.equal(Math.round(grossPension(standard.total, standard.factor!, 33.05)), 1_487);
  // The labour ministry's shop assistant with 39 years at 0.6 of average pay: about 954 and 250 euros from July 2025.
  // https://www.bmas.de/DE/Soziales/Rente-und-Altersvorsorge/Leistungen-Gesetzliche-Rentenversicherung/Grundrente/Fragen-und-Antworten-Grundrente/fragen-und-antworten-grundrente-art.html
  const { points } = earnedAt(worker(1958, age(20), 39, 0.6), age(66));
  assert.deepEqual([points.pay, points.longService].map((x) => Math.round(grossPension(x, 1, 40.79))), [954, 250]);
});

test("the original code: sums over whole grids, saved on 25 December 2026, so that one wrong case anywhere shows", () => {
  // Birth years 1940 to 2015, start at 62 to 72. [insured months, pensions possible, sum of the start factors]
  const starts: [number, number, number][] = [[59, 0, 0], [60, 5044, 5882.995], [419, 5044, 5882.995], [420, 8284, 8902.126], [539, 8284, 8902.126], [540, 8284, 8973.391]];
  for (const [insured, possible, factors] of starts) {
    const all = every(1940, 2015).flatMap((birthYear) => every(age(62), age(72)).map((start) => startFactor(agesFor(birthYear), start, insured)));
    const given = all.filter((factor) => factor !== undefined);
    assert.equal(given.length, possible);
    near(sum(given), factors, 0.001, `${insured} insured months`);
  }
  // Pay of 0 to 12,000 euros a month in steps of 250. [average pay, income limit, sum of the points a year]
  const pays: [number, number, number][] = [[45_358, 96_600, 68.9978], [50_493, 96_600, 61.9809], [51_944, 101_400, 61.6818], [53_452, 106_200, 61.1876]];
  for (const [averagePay, limit, points] of pays) near(sum(every(0, 12_000, 250).map((pay) => pointsForPay(12 * pay, averagePay, limit))), points, 0.002);
  // Work from 20 to the regular age, born from 1940 to the given year. [relative pay, last birth year, sum of the points from pay]
  // Pay of 3 is above the income limit in every year. The original does not round each year to four decimals, which moves that sum by 0.006.
  const lives: [number, number, number][] = [[0.5, 2010, 1651.5], [1, 2010, 3303], [1.5, 2010, 4954.079], [3, 1959, 1674.46]];
  for (const [pay, last, points] of lives) {
    near(sum(every(1940, last).map((birthYear) => earnedAt(worker(birthYear, age(20), 48, pay), agesFor(birthYear).regular).points.pay)), points, 0.01, `pay ${pay}`);
  }
});

test("typical lives", () => {
  const lives = typicalLives();
  assert.deepEqual(lives.map((l) => l.birthYear), [1965, 1980, 1995, 2010].flatMap((year) => [year, year, year, year]));
  assert.deepEqual([...new Set(lives.map((l) => l.birthYear + l.ages.regular / 12))], [2032, 2047, 2062, 2077]);
  for (const cohort of [lives.slice(0, 4), lives.slice(4, 8), lives.slice(8, 12), lives.slice(12)]) {
    const [average, half, high, parent] = cohort.map((l) => l.atRegularAge);
    // 45 years on average pay are the official standard pension.
    assert.deepEqual(average, { points: { pay: 45, raisingChildren: 0, childUnderTen: 0, longService: 0 }, total: 45, insuredMonths: 540, factor: 1 });
    assert.deepEqual(half!.points, { pay: 22.5, raisingChildren: 0, childUnderTen: 0, longService: 9.1875 }); // 420 x 0.875 x (0.0667 - 0.0417)
    assert.equal(high!.total, 67.5);
    // 35 full and 10 half years, 72 months of child raising, then 47 months with two children under ten and one with one.
    assert.deepEqual(parent!.points, { pay: 40, raisingChildren: 5.9976, childUnderTen: 1.3274, longService: 0 });
    for (const { factor, insuredMonths } of [half!, high!, parent!]) assert.deepEqual([factor, insuredMonths], [1, 540]);
  }
  // Four years earlier: 41 points and 14.4% less. A reform of the ages can be handed in.
  const { total, factor } = earnedAt(lives[0]!, age(63));
  assert.deepEqual([total, factor], [41, 0.856]);
  assert.equal(earnedAt(lives[0]!, age(63), { ...lives[0]!.ages, regular: age(68) }).factor, 0.82);
});

test("ten times all money changes no point and makes a pension ten times larger", () => {
  assert.equal(pointsForPay(370_000, 519_440, 1_014_000), pointsForPay(37_000, 51_944, 101_400));
  near(grossPension(41.2345, 0.964, 425.2), 10 * grossPension(41.2345, 0.964, 42.52), 0.05);
});

test("points.json: every block names its source and how it moves on, and the yearly tables are complete", () => {
  const { about, read, ...blocks } = data;
  assert.ok(about && read);
  for (const [name, block] of Object.entries(blocks)) {
    assert.ok(["with pay", "with prices", "by decision", "not at all"].includes(block.moves), name);
    assert.ok(block.about && block.source.some((line) => line.includes("https://")), name);
  }
  const years = every(1960, 2027).map(String);
  assert.deepEqual([Object.keys(data.averagePay.byYear), Object.keys(data.incomeLimit.byYear)], [years, years]);
  // Sums of annex 1 and annex 2 as a script read them from the law and Bundesrat 576/26.
  assert.deepEqual([sum(Object.values(data.averagePay.byYear)), sum(Object.values(data.incomeLimit.byYear))], [2_200_383, 4_164_600]);
  assert.deepEqual(data.averagePay.provisional, [2026, 2027]);
});
