import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { country as germany } from "../cases/de/country.ts";
import { ofLastPay, steadyLife, total, type Economy } from "../packages/lives/index.ts";
import { payFigures } from "../rules/de/pension/points.ts";
import { germanEuros, inMoney, results, tables, whatItHangsOn, type Result } from "./countries.ts";
import { germanyWithTheirAverage, printed, shareInTheirEconomy, theirEconomy } from "./countries/against-oecd.ts";
import { commonEconomy, PLACES, type Place } from "./countries/economy.ts";
import figures from "./countries/figures.json" with { type: "json" };
import { paidIn } from "./countries/paid-in.ts";
import { aliveByYear } from "./countries/paid-out.ts";
import { COUNTRIES, startOf } from "./countries/systems.ts";

const near = (actual: number, expected: number, tolerance: number, what = ""): void =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `${what} ${actual} instead of ${expected}`);
const list = results();
const find = (place: Place, kind: Result["kind"] = "average", birthYear = 1980): Result =>
  list.find((one) => one.place === place && one.kind === kind && one.birthYear === birthYear)!;

test("the OECD's average earner: the gaps of all six countries as COUNTRIES.md names them, two of them above 2 points", () => {
  const gaps = PLACES.map((place) => 100 * (shareInTheirEconomy(place) - printed(place)));
  [-2.3, 0.1, -0.3, 0, 0.5, -3].forEach((gap, i) => near(gaps[i]!, gap, 0.05001, PLACES[i]));
});

test("Germany's gap: with the provisional average pay that the OECD divides by it is below one point", () => {
  near(germanyWithTheirAverage(payFigures(2024).averagePay), printed("DE"), 0.01);
  assert.ok(figures.germanAverageOfOecd.euros < payFigures(2024).averagePay);
});

test("Sweden pays Germans more than Swedes, because they live shorter: 74% instead of 64% for people born in 2002", () => {
  const born = 2002, age = 70 * 12, life = steadyLife("X", born, 22, age), swedes = theirEconomy("SE");
  const share = (economy: Economy) => ofLastPay(COUNTRIES.SE.pensionOf(life, age, economy), life, economy);
  near(share(swedes), 0.642, 0.0005);
  near(share({ ...swedes, yearsToLive: commonEconomy("SE").yearsToLive }), 0.737, 0.0005);
});

// --- The German door ---

const economy = commonEconomy("DE");
/** Pay like the average of the law instead of that of a full-time worker. */
const inLaw: Economy = { ...economy, averagePay: (year) => (year <= 2025 ? payFigures(year).averagePay : payFigures(2025).averagePay * 1.03 ** (year - 2025)) };

test("Germany by hand: 45 years at the average pay of the law are 45 points at the value of the July before", () => {
  const life = steadyLife("average of the law", 1980, 22, 67 * 12), pension = germany.pensionOf(life, 67 * 12, inLaw);
  near(total(pension.parts), (45 * germany.pointOfPay(2046) * inLaw.averagePay(2046)) / 12, 0.05);
  near(germany.pointOfPay(2026), (12 * 42.52) / (49_147 * 1.04), 1e-9); // average pay of 2025, and 4% more in 2026 as in the pension report
});

test("Germany: the ceiling cuts, half a year later pays more, and early starts cost", () => {
  const share = (pay: number, age = 67 * 12) => {
    const life = steadyLife("X", 1980, 22, age, pay);
    return ofLastPay(germany.pensionOf(life, age, economy), life, economy);
  };
  assert.ok(share(2) < 0.8 * share(1) && share(0.5) > share(1));
  assert.ok(share(1, 67 * 12 + 6) > share(1) && share(1, 63 * 12) < 0.86 * share(1));
});

test("Germany: impossible lives are refused", () => {
  const life = steadyLife("X", 1980, 22, 67 * 12), ask = (change: object, age = 67 * 12) => () => germany.pensionOf({ ...life, ...change }, age, economy);
  assert.throws(ask({}, 62 * 12), /X: no pension at 62, the regular age is 67/);
  assert.throws(ask({ pay: [-1] }), /not a possible life/);
  assert.throws(ask({ pay: [Number.NaN] }), /not a possible life/);
  assert.throws(ask({ from: 22.5 }), /not a possible life/);
  assert.throws(ask({ births: [-3] }), /not a possible life/);
  assert.throws(ask({ birthYear: 1950 }), /from 2026 on/);
  assert.throws(ask({ from: 64, pay: [1, 1, 1] }), /no pension at 67/);
});

test("Germany: both sides pay half of the rate, 18.6% in 2026", () => {
  const { employee, employer } = germany.contributions(2026);
  for (const side of [employee, employer]) near(side["points"]!, 0.093, 1e-9);
  assert.ok(total(germany.contributions(2060).employee) > 0.1);
});

// --- One economy for all ---

test("the future is the same everywhere: pay, savings and length of life; only the level of pay is the country's own", () => {
  const all = PLACES.map((place) => commonEconomy(place)), pay = (e: Economy) => e.averagePay(2050) / e.averagePay(2026);
  for (const e of all) {
    near(pay(e), 1.03275 ** 24, 1e-9);
    near(e.prices(2050) / e.prices(2026), 1.02 ** 24, 1e-9);
    near(e.savingsReturn(2040), 1.02 * 1.025 - 1, 1e-12);
    assert.equal(e.yearsToLive(68.5, 2050), all[0]!.yearsToLive(68.5, 2050));
  }
  assert.equal(Math.round(all[4]!.averagePay(2024)), 537_302);
  near(all[4]!.averagePay(2010) / all[4]!.averagePay(2024), 354_161 / 527_269, 1e-9);
});

test("without a cut: 43 years of work in France, two years less for each child, and never before the legal age", () => {
  const start = (born: number, children: number) => startOf("FR", born, children) / 12;
  assert.deepEqual([start(1980, 0), start(1980, 2), start(1965, 0), start(1965, 2)], [65, 64, 64.5, 62.75]);
  for (const place of PLACES) assert.equal(startOf(place, 1980) >= COUNTRIES[place].regularAge(1980), true);
});

// --- Paid in and paid out ---

test("contributions on average pay are those of each country's own door; the Dutch ones differ by the rate that is used here", () => {
  for (const place of PLACES) {
    const mine = paidIn(place, 1, 2026, 40, commonEconomy(place)), own = COUNTRIES[place].contributions(2026);
    const gap = (side: "employee" | "employer") => Math.abs(total(mine[side]) - total(own[side]));
    if (place === "NL") assert.ok(gap("employer") > 0.03 && Math.abs(mine.employee["basic"]! - own.employee["basic"]!) < 0.003);
    else assert.ok(gap("employee") < 1e-9 && gap("employer") < 1e-9, place);
  }
});

test("what the OECD prints as the effective rate of 2024 on average pay, within two points", () => {
  const theirs = { DE: 0.186, AT: 0.228, NL: 0.22, FR: 0.278, SE: 0.223, DK: 0.127 }; // table 8.1, page 223
  for (const place of PLACES) {
    const { employee, employer } = paidIn(place, 1, 2024, 40, commonEconomy(place));
    near(total(employee) + total(employer), theirs[place], 0.02, place);
  }
});

test("above the ceiling nothing more is paid in Germany and Austria, but in France, the Netherlands, Sweden and Denmark", () => {
  const all = (place: Place, pay: number): number => {
    const { employee, employer } = paidIn(place, pay, 2027, 40, commonEconomy(place));
    return total(employee) + total(employer);
  };
  for (const place of ["DE", "AT"] as const) near(all(place, 2), all(place, 1.6), 1e-9, place);
  for (const place of ["FR", "SE", "DK"] as const) assert.ok(all(place, 2) > 1.05 * all(place, 1.6), place);
});

test("years on a pension: fewer with a later start, and close to the years to live of the statistics", () => {
  const drawn = (age: number) => aliveByYear(1980, age * 12).reduce((sum, { share }) => sum + share, 0);
  assert.ok(drawn(65) > drawn(67) && drawn(67) > drawn(71.5));
  near(drawn(67), commonEconomy("DE").yearsToLive(67, 2057), 0.5);
});

test("what comes back lies between a pension that keeps up with prices and one that keeps up with pay", () => {
  for (const { place, kind, birthYear, back, ofPay, yearsDrawn, pension } of list.filter((one) => one.kind === "average")) {
    const most = ofPay.all * yearsDrawn, least = aliveByYear(birthYear, pension.startAge).reduce((sum, { share }, i) => sum + share / 1.0125 ** i, 0) * ofPay.all;
    assert.ok(back.all > 0.98 * least && back.all < 1.02 * most, `${place} ${kind} ${birthYear}: ${least} ${back.all} ${most}`);
  }
});

test("Denmark's public part is paid from taxes, Germany, Austria and France save nothing", () => {
  assert.ok(find("DK").paidIn.current === 0 && find("DK").back.current > 3);
  for (const place of ["DE", "AT", "FR"] as const) assert.equal(find(place).ofPay.saved, 0);
  for (const place of ["NL", "SE", "DK"] as const) assert.ok(find(place).ofPay.saved > 0.2);
});

// --- Money ---

test("kronor become euros that buy the same in Germany: 1,000 of 2025 are 78.97", () => {
  near(germanEuros(1000, "SE", 2025, commonEconomy("SE")), 78.97, 0.01);
  near(germanEuros(1020, "SE", 2026, commonEconomy("SE")), 78.97, 0.01);
  near(germanEuros(1000, "DE", 2025, economy), 1000, 1e-9);
});

test("with German pay the pensions stand in the same order as the shares, and Germany's is the same in both ways", () => {
  const { pension, onGermanPay } = inMoney(find("DE"));
  near(pension, onGermanPay, 0.01);
  near(inMoney(find("AT")).onGermanPay / inMoney(find("DE")).onGermanPay, (find("AT").ofPay.all / find("DE").ofPay.all) * 1.0125 ** -2, 1e-6);
});

test("what it hangs on: higher returns help only where people save", () => {
  const [usual, high] = whatItHangsOn(), change = PLACES.map((_, i) => high!.results[i]!.ofPay.all - usual!.results[i]!.ofPay.all);
  assert.deepEqual(change.map((points) => points > 0.05), [false, false, true, false, true, true]);
});

test("the text shows the tables of today's code", () => {
  const text = readFileSync(new URL("COUNTRIES.md", import.meta.url), "utf8");
  for (const [i, table] of tables(list).entries()) assert.ok(text.includes(table), `table ${i + 1}: run node views/countries.ts and put it into the text`);
});
