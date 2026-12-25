// Recalculates every printed result of the pension regulations 2016 to 2020 from its inputs and compares it to the last printed digit.
//   node data/facts/de-pensions/extract/rwb-2016-2020.check.mjs [another figures file]
// It reads only finished figures: ours, and those that the groups before and after read from papers of their own, if they are there.
// Rounding as section 121 SGB VI says: half up, divisions last.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const FIGURES = join(import.meta.dirname, "../figures"), WEST = "DE-W", EAST = "DE-E", SPLIT = [WEST, EAST];
const load = (file) => readFileSync(file, "utf8").trim().split("\n").slice(1).map((line) => {
  const [doc, figure, place, , about, value] = line.split(","); // no commas before the note
  return { doc, figure, place, about, value };
});
const ours = load(process.argv[2] ?? join(FIGURES, "rwb-2016-2020.csv"));
const neighbours = ["rwb-2011-2015.csv", "rwb-2021-2026.csv"].map((f) => join(FIGURES, f)).filter(existsSync).flatMap(load);
const book = new Map([...neighbours, ...ours].map((r) => [`${r.doc} ${r.figure} ${r.place} ${r.about}`, r.value]));

// Exact fractions, because a last digit can hang on a hair.
const exact = (text) => { const [a, b = ""] = String(text).split("."); return [BigInt(a + b), 10n ** BigInt(b.length)]; };
const times = (...all) => all.reduce(([a, b], [c, d]) => [a * c, b * d]);
const over = ([a, b], [c, d]) => [a * d, b * c];
const plus = (...all) => all.reduce(([a, b], [c, d]) => [a * d + c * b, b * d]);
const minus = (first, ...all) => all.reduce(([a, b], [c, d]) => [a * d - c * b, b * d], first);
const atLeast = (x, y) => x[0] * y[1] >= y[0] * x[1];
const larger = (x, y) => (atLeast(x, y) ? x : y);
const near = (x, y, gap) => atLeast(gap, minus(x, y)) && atLeast(gap, minus(y, x));
const ONE = exact(1), HALF = exact(0.5), THOUSAND = exact(1000);
function rounded([a, b], decimals) {
  const digits = ((2n * a * 10n ** BigInt(decimals) + b) / (2n * b)).toString().padStart(decimals + 1, "0"), cut = digits.length - decimals;
  return decimals ? `${digits.slice(0, cut)}.${digits.slice(cut)}` : digits;
}

let good = 0;
const wrong = [], open = [];
const say = (right, problem) => { if (right) good += 1; else wrong.push(problem); };
function get(key) {
  if (!book.has(key)) throw new Error(`missing: ${key}`);
  return exact(book.get(key));
}
/** Compares a result with the printed figure, to as many decimals as are printed. */
function compare(key, result) {
  const printed = book.get(key), again = printed && rounded(result, printed.split(".")[1]?.length ?? 0);
  say(printed !== undefined && again === printed, `${key}: printed ${printed}, recalculated ${again}`);
}

/** The tools for one paper: read a figure, test a figure. */
const paper = (y) => ({
  y, last: y - 1, two: y - 2, three: y - 3, now: `${y}-07-01`, before: `${y - 1}-07-01`,
  g: (figure, place, about) => get(`rwb-${y} ${figure} ${place} ${about}`),
  test: (figure, place, about, result) => compare(`rwb-${y} ${figure} ${place} ${about}`, result),
});

/** Section 68 (2). From 2020 on the base is the newer state of the data. */
function pay({ y, last, two, three, now, g, test }) {
  for (const place of SPLIT) {
    const then = g("pay_before_last_then", place, two), base = y >= 2020 ? g("pay_before_last_now", place, two) : then;
    const growth = over(then, g("pay_third_last_then", place, three));
    const insured = over(g("insured_pay_before_last", place, two), g("insured_pay_third_last", place, three));
    test("pay_before_last_adjusted", place, two, over(times(base, growth), insured));
    test("pay_factor", place, now, over(g("pay_last", place, last), g("pay_before_last_adjusted", place, two)));
  }
}

/** Section 68 (3) and (4). Volumes are in millions, persons in thousands. */
function factors({ y, last, two, now, g, test }) {
  const left = (t) => minus(ONE, g("saving_share", "DE", t), g("contribution_rate", "DE", t)), whole = y >= 2020;
  const count = (volume, each, place, t) => times(over(g(volume, place, t), g(each, place, t)), THOUSAND);
  test("rate_factor", "DE", now, over(left(last), left(two)));
  for (const t of [two, last]) {
    for (const place of SPLIT) test("equivalent_pensioners", place, t, count("pension_volume", "standard_pension_year", place, t));
    for (const place of whole ? ["DE"] : SPLIT) test("equivalent_contributors", place, t, count("contribution_volume", "average_contribution", place, t));
    const split = ["equivalent_pensioners", ...(whole ? [] : ["equivalent_contributors"])];
    for (const figure of split) test(figure, "DE", t, plus(...SPLIT.map((p) => g(figure, p, t))));
    test("pensioners_per_contributor", "DE", t, over(g("equivalent_pensioners", "DE", t), g("equivalent_contributors", "DE", t)));
  }
  const change = over(g("pensioners_per_contributor", "DE", last), g("pensioners_per_contributor", "DE", two));
  test("ageing_factor", "DE", now, plus(times(minus(ONE, change), g("ageing_weight", "DE", now)), ONE));
}

/** The value by formula, then what was set. From 2018 on the East gets the larger of the fixed step and the comparison value, section 255a. */
function values({ y, now, before, g, test }) {
  const steps = y >= 2018, byFormula = (place, old) => times(old, g("pay_factor", place, now), g("rate_factor", "DE", now), g("ageing_factor", "DE", now));
  // The papers of 2019 and 2020 do not print the old eastern value.
  const old = { [WEST]: g("pension_value", WEST, before), [EAST]: get(`rwb-${y >= 2019 ? y - 1 : y} pension_value ${EAST} ${before}`) };
  test("pension_value_formula", WEST, now, byFormula(WEST, old[WEST]));
  test("pension_value_formula", EAST, now, byFormula(EAST, steps ? g("pension_value_formula", EAST, before) : old[EAST]));
  if (steps) test("pension_value_step", EAST, now, times(g("pension_value", WEST, now), g("east_share", EAST, now)));
  test("pension_value", WEST, now, g("pension_value_formula", WEST, now));
  const formula = g("pension_value_formula", EAST, now);
  test("pension_value", EAST, now, steps ? larger(formula, g("pension_value_step", EAST, now)) : formula);
  for (const place of SPLIT) test("pension_increase", place, now, minus(over(g("pension_value", place, now), old[place]), ONE));
  // Nothing is left to make up, so the catch-up factor stays 1 while pensions rise. Not printed after 2018.
  if (y <= 2018) for (const place of SPLIT) test("catch_up_factor", place, before, ONE);
  if (y <= 2018) for (const place of y <= 2017 ? SPLIT : ["DE"]) test("catch_up_factor", place, now, ONE);
}

/** The pension level, sections 154 (3a) and 255e, printed since 2019. */
function level({ y, last, now, g, test }) {
  const pension = g("standard_pension_level", "DE", y), half = (...all) => times(plus(...all), HALF);
  test("standard_pension_level", "DE", y, times(g("pension_value", WEST, now), exact(12 * 45)));
  test("social_contribution_pensioner", "DE", y, plus(half(g("health_rate", "DE", y), g("health_extra_rate", "DE", y)), g("care_rate", "DE", y)));
  test("standard_pension_contributions", "DE", y, times(pension, g("social_contribution_pensioner", "DE", y)));
  test("net_standard_pension", "DE", y, minus(pension, g("standard_pension_contributions", "DE", y)));
  for (const t of [last, y]) {
    const shared = ["contribution_rate", "care_rate", "unemployment_insurance_rate", "health_rate"].map((r) => g(r, "DE", t));
    const extra = g("health_extra_rate", "DE", t); // paid by employees alone until 2018
    test("social_contribution_total", "DE", t, plus(...shared, extra));
    test("social_contribution_employee", "DE", t, plus(half(...shared), t <= 2018 ? extra : half(extra)));
    test("net_share_pay", "DE", t, minus(ONE, g("social_contribution_employee", "DE", t)));
  }
  test("net_share_pay_factor", "DE", now, over(g("net_share_pay", "DE", y), g("net_share_pay", "DE", last)));
  test("net_average_pay", "DE", y, times(g("net_average_pay", "DE", last), g("pay_factor", WEST, now), g("net_share_pay_factor", "DE", now)));
  test("level_before_tax", "DE", y, over(g("net_standard_pension", "DE", y), g("net_average_pay", "DE", y)));
  say(atLeast(g("level_before_tax", "DE", y), g("level_floor", "DE", y)), `rwb-${y}: the level is below the floor, but no value for the floor is printed`);
}

/** Inputs that follow from something else: standard pension from the pension values, average contribution from average pay, cost of half a year. */
function inputs({ y, last, two, g, test }) {
  const value = (place, t) => [t, t + 1].map((p) => book.get(`rwb-${p} pension_value ${place} ${t}-07-01`)).find(Boolean);
  for (const t of [two, last]) {
    for (const place of SPLIT) {
      const halves = [value(place, t - 1), value(place, t)];
      if (halves.every(Boolean)) test("standard_pension_year", place, t, times(plus(...halves.map(exact)), exact(6 * 45)));
      else open.push(`rwb-${y} standard_pension_year ${place} ${t}`);
    }
    // Average pay is set in whole euros. For the East it is divided by a factor with four decimals (Anlage 10).
    const place = y >= 2020 ? "DE" : WEST, rate = g("contribution_rate", "DE", t);
    const average = exact(rounded(over(g("average_contribution", place, t), rate), 0));
    test("average_contribution", place, t, times(average, rate));
    if (y >= 2020) continue;
    const factor = exact(rounded(over(g("average_contribution", WEST, t), g("average_contribution", EAST, t)), 4));
    test("average_contribution", EAST, t, over(times(average, rate), factor));
  }
  const first = g("rise_cost_first_year", "DE", y), full = g("rise_cost_full_year", "DE", y + 1);
  say(near(times(first, exact(2)), full, ONE), `rwb-${y}: a full year does not cost twice as much as the first half`);
}

/** Section 68 (7): each paper takes last year's data over from the paper before, one name further back. */
function takenOver(y) {
  const newest = book.has(`rwb-${y - 1} pay_before_last_now ${WEST} ${y - 3}`) ? "pay_before_last_now" : "pay_before_last_then";
  const insured = ["insured_pay_before_last", "insured_pay_third_last", y - 3];
  const names = [["pay_last", "pay_before_last_then", y - 2], [newest, "pay_third_last_then", y - 3], insured];
  for (const place of SPLIT) for (const [name, next, t] of names) compare(`rwb-${y} ${next} ${place} ${t}`, get(`rwb-${y - 1} ${name} ${place} ${t}`));
}

for (const y of [2016, 2017, 2018, 2019, 2020]) {
  const start = good, tools = paper(y);
  pay(tools);
  factors(tools);
  values(tools);
  if (y >= 2019) level(tools);
  inputs(tools);
  if (book.has(`rwb-${y - 1} pay_last ${WEST} ${y - 2}`)) takenOver(y);
  console.log(`rwb-${y}: ${good - start} results as printed`);
}
if (book.has(`rwb-2021 pay_before_last_then ${WEST} 2019`)) takenOver(2021);
// The contributions of 2018 stand in two papers, once for West and East and once as a whole, each rounded to a thousand euros.
const apart = plus(...SPLIT.map((p) => get(`rwb-2019 contribution_volume ${p} 2018`)));
say(near(apart, get("rwb-2020 contribution_volume DE 2018"), exact("0.001")), "contributions of 2018: rwb-2019 does not add up to rwb-2020");

/** The same figure in two papers. The later one has to repeat it, except where it says that it counted anew. */
function repeated(first, second) {
  const known = new Map(first.map((r) => [`${r.figure} ${r.place} ${r.about}`, r])), found = { same: 0, anew: [] };
  const newCount = /^(equivalent_contributors|pensioners_per_contributor) DE 2018$/;
  for (const r of second) {
    const key = `${r.figure} ${r.place} ${r.about}`, before = known.get(key);
    if (!before || before.doc === r.doc) continue;
    if (Number(before.value) === Number(r.value)) found.same += 1;
    else (newCount.test(key) ? found.anew : wrong).push(`${key}: ${before.value} in ${before.doc}, ${r.value} in ${r.doc}`);
  }
  return found;
}
const among = [2017, 2018, 2019, 2020].map((y) => repeated(ours.filter((r) => r.doc === `rwb-${y - 1}`), ours.filter((r) => r.doc === `rwb-${y}`)));
console.log(`${among.reduce((n, f) => n + f.same, 0)} figures stand in the next paper with the same value`);
console.log(`counted anew by the next paper: ${among.flatMap((f) => f.anew).join("; ")}`);
console.log(`${repeated(neighbours, ours).same} figures were also read by the groups before and after from papers of their own, with the same value`);
if (open.length) console.log(`not checked, a pension value before 2015 is missing: ${open.join(", ")}`);
console.log(wrong.length ? `WRONG: ${wrong.length}\n${wrong.join("\n")}` : `all ${good} results as printed`);
process.exitCode = wrong.length ? 1 : 0;
