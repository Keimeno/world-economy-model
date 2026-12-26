// Denmark against the OECD ("Pensions at a Glance" 2025), with the OECD's assumptions, and lives that the law refuses.
import assert from "node:assert/strict";
import { test } from "node:test";
import { ofLastPay, steadyLife, type Economy } from "../../packages/lives/index.ts";
import examples from "../../rules/dk/pension/examples.json" with { type: "json" };
import { LAW, withAmountsOf } from "../../rules/dk/pension/law.ts";
import { agesFrom, country, countryWith, oecd } from "./country.ts";

const LEVELS = [0.5, 1, 2] as const, DISCOUNT = "assumption_real_discount";
const assumed = (figure: string): number => oecd(figure, "all-countries", "OECD");
const printed = (part: string, pay: number): number => oecd("replacement_gross", `${part}/pay-${pay}/men`);
const AGE = oecd("retirement_age_normal", "starting-work/men"), BORN = assumed("birth_year");

/** Yearly pensions that the works pension is worth in the OECD's table of pension wealth: least squares over the three pay levels, for men or women. */
function worthInYears(sex: "men" | "women"): number {
  let a = 0, b = 0, c = 0, d = 0, e = 0;
  for (const pay of LEVELS) {
    const x = printed("public", pay), y = printed("private-mandatory", pay), worth = oecd("pension_wealth_gross", `mandatory/pay-${pay}/${sex}`);
    a += x * x, b += x * y, c += y * y, d += x * worth, e += y * worth;
  }
  return (a * e - b * d) / (a * c - b * b);
}

/** The report does not print the years to live at 74. They follow from that worth and the OECD's discount rate: 16.1 for men and 17.7 for women. */
function yearsAtStart(): number {
  const rate = Math.log(1 + assumed(DISCOUNT)), years = (sex: "men" | "women"): number => -Math.log(1 - worthInYears(sex) * rate) / rate;
  return (years("men") + years("women")) / 2;
}

const prices = 1 + assumed("assumption_price_growth"), pay2024 = oecd("average_pay", "average-worker"), toLive = yearsAtStart();
const payGrowth = 1 + assumed("assumption_pay_growth"), earned = (1 + assumed("assumption_real_return")) * prices - 1;
const theirs: Economy = {
  averagePay: (year) => pay2024 * payGrowth ** (year - 2024),
  prices: (year) => prices ** (year - 2024),
  savingsReturn: () => earned,
  yearsToLive: () => toLive,
};
const law2024 = withAmountsOf(2024), kept = assumed("assumption_annuity_factor"), regularAge = (): number => AGE * 12;
const full12 = law2024.map((entry) => (entry.what === "levyOnContributions" ? { ...entry, value: 0 } : entry));
const share = (law: typeof LAW, pay: number): number => {
  const life = steadyLife("OECD", BORN, assumed("career_start_age"), AGE * 12, pay);
  return ofLastPay(countryWith({ law, regularAge, kept }).pensionOf(life, AGE * 12, theirs), life, theirs);
};

test("the OECD's average earner: 3 points too low under the law as written, within 1 point if the 8% levy on contributions is left out", () => {
  assert.equal(law2024.findLast(({ what }) => what === "occupationalContribution")?.value, oecd("contribution_rate_accounts", "occupational"));
  const gaps = (law: typeof LAW): number[] => LEVELS.map((pay) => 100 * (share(law, pay) - printed("mandatory", pay)));
  assert.deepEqual(gaps(law2024).map((gap) => Number(gap.toFixed(1))), [-3.7, -3, -3.8]);
  for (const gap of gaps(full12)) assert.ok(Math.abs(gap) < 1, `with all of the 12% saved: ${gap}`);
});

test("second reader: three more pay levels of the OECD's country profile fit without the levy, and are 2.8 to 3.6 points too low with it", () => {
  const { levels } = examples.secondReader.oecdProfile, gaps = (law: typeof LAW) => levels.map(({ pay, share: theirs }) => 100 * (share(law, pay) - theirs));
  for (const gap of gaps(full12)) assert.ok(Math.abs(gap) < 1, `${gap}`);
  assert.deepEqual(gaps(law2024).map((gap) => Number(gap.toFixed(1))), [-3.2, -2.8, -3.6]);
});

test("impossible lives are refused", () => {
  const life = steadyLife("born 1963", 1963, 22, 68 * 12), at = (startAge: number, change = {}) => country.pensionOf({ ...life, ...change }, startAge, theirs);
  assert.ok(at(68 * 12).parts["basic"]! > 0);
  assert.throws(() => at(67 * 12), /only from 68/);
  assert.throws(() => at(79 * 12), /120 months/);
  assert.throws(() => at(68 * 12, { pay: [-1] }), /not a possible life/);
  assert.throws(() => at(68 * 12, { pay: [Number.NaN] }), /not a possible life/);
  assert.throws(() => at(68 * 12, { birthYear: 1963.5 }), /not a possible life/);
});

test("a life without work gets the full public pension and nothing from savings", () => {
  const { parts } = country.pensionOf({ name: "no work", birthYear: 1963, from: 22, pay: Array(46).fill(0), births: [] }, 68 * 12, theirs);
  assert.deepEqual([parts["atp"], parts["occupational"]], [0, 0]);
  assert.ok(parts["supplement"]! > parts["basic"]!);
});

test("working longer raises every part, and putting off without work adds nothing to the basic amount", () => {
  const until = (years: number, start: number) => country.pensionOf(steadyLife("x", 1963, 22, years * 12), start * 12, theirs).parts["basic"]!;
  const growth = theirs.averagePay(2033) / theirs.averagePay(2031);
  assert.ok(until(70, 70) / until(68, 68) > 1.1 * growth);
  assert.ok(Math.abs(until(68, 70) / until(68, 68) / growth - 1) < 0.001);
});

test("contributions, and ages from a path of life expectancy", () => {
  const { employee, employer } = country.contributions(2026);
  assert.ok(Math.abs(employee["occupational"]! + employer["occupational"]! - 0.13) < 1e-12);
  assert.ok(Math.abs(employer["atp"]! / employee["atp"]! - 2) < 1e-9);
  assert.throws(() => country.contributions(2010));
  assert.equal(agesFrom(() => 24)(2002), 70 * 12);
});

test("ten times the money gives ten times the pension from the agreements", () => {
  const life = steadyLife("x", 2002, 22, 74 * 12), tenfold = { ...theirs, averagePay: (year: number) => 10 * theirs.averagePay(year) };
  const of = (economy: Economy) => countryWith({ regularAge }).pensionOf(life, AGE * 12, economy).parts;
  assert.ok(Math.abs(of(tenfold)["occupational"]! / of(theirs)["occupational"]! - 10) < 1e-9);
  assert.equal(of(tenfold)["basic"], of(theirs)["basic"], "kroner of the law do not hang on the level of pay, only on its growth");
});
