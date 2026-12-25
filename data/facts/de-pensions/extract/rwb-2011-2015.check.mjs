// Recalculates everything the regulations of 2011 to 2015 calculate, from the figures in the CSV file, and compares it with the print to the last digit.
//   node data/facts/de-pensions/extract/rwb-2011-2015.check.mjs
// Every step is rounded before the next one uses it: four decimals, 5 to 9 up (section 121 SGB VI), money to the cent (section 123).
import { readFileSync } from "node:fs";
import { join } from "node:path";

const cells = readFileSync(join(import.meta.dirname, "../figures/rwb-2011-2015.csv"), "utf8").trim().split("\n").slice(1).map((line) => line.split(","));
const print = new Map(cells.map(([doc, figure, place, , about, value]) => [`${doc} ${figure} ${place} ${about}`, value]));
const W = "DE-W", E = "DE-E", DE = "DE", YEARS = [2011, 2012, 2013, 2014, 2015], wrong = [];
let checks = 0;

/** The number as printed. A missing one stops the check. */
function printed(key) {
  if (!print.has(key)) throw new Error(`${key} is missing`);
  return print.get(key);
}

// Exact fractions [top, bottom]: half of a rise by 1.0199 is 1.00995, which has to go up to 1.0100, but as an ordinary number it can lie just below.
const exact = (text) => {
  const [whole, part = ""] = text.split(".");
  return [BigInt(whole + part), 10n ** BigInt(part.length)];
};
const ONE = exact("1"), times = ([a, b], [c, d]) => [a * c, b * d], over = ([a, b], [c, d]) => [a * d, b * c];
const plus = ([a, b], [c, d]) => [a * d + c * b, b * d], minus = ([a, b], [c, d]) => [a * d - c * b, b * d], isLess = (a, b) => minus(a, b)[0] < 0n;
function show([top, bottom], decimals) {
  const digits = String((2n * top * 10n ** BigInt(decimals) + bottom) / (2n * bottom)).padStart(decimals + 1, "0"), cut = digits.length - decimals;
  return decimals ? `${digits.slice(0, cut)}.${digits.slice(cut)}` : digits;
}
const round = (x, decimals) => exact(show(x, decimals));

/** Compares a result with the print, rounded to as many digits as are printed, and hands it on. */
function same(key, value) {
  const official = printed(key), got = show(value, official.split(".")[1]?.length ?? 0);
  checks += 1;
  if (got !== official) wrong.push(`${key}: printed ${official}, calculated ${got}`);
  return exact(got);
}

/** Section 68 (3) and (4): the two factors that West and East share. */
function shared(y, now) {
  const given = (figure, place, t) => exact(printed(`rwb-${y} ${figure} ${place} ${t}`));
  const heads = (figure, volume, each, t) => {
    const thousands = (place) => over(times(given(volume, place, t), exact("1000")), given(each, place, t));
    const [west, east] = [W, E].map((place) => same(`rwb-${y} ${figure} ${place} ${t}`, thousands(place)));
    return same(`rwb-${y} ${figure} DE ${t}`, plus(west, east));
  };
  const ratio = (t) => same(`rwb-${y} pensioners_per_contributor DE ${t}`, over(heads("equivalent_pensioners", "pension_volume", "standard_pension_year", t),
    heads("equivalent_contributors", "contribution_volume", "average_contribution", t)));
  const left = (t) => minus(minus(ONE, given("saving_share", DE, t)), given("contribution_rate", DE, t));
  const ageing = plus(times(minus(ONE, over(ratio(y - 1), ratio(y - 2))), given("ageing_weight", DE, now)), ONE);
  return { ageing: same(`rwb-${y} ageing_factor DE ${now}`, ageing), rate: same(`rwb-${y} rate_factor DE ${now}`, over(left(y - 1), left(y - 2))) };
}

/** Section 68 (2): pay growth, with the year before corrected by how insured pay had grown. */
function payFactor(y, now, place) {
  const given = (figure, t) => exact(printed(`rwb-${y} ${figure} ${place} ${t}`)), before = given("pay_before_last_then", y - 2);
  const grown = over(before, given("pay_third_last_then", y - 3));
  const insured = over(given("insured_pay_before_last", y - 2), given("insured_pay_third_last", y - 3));
  const adjusted = same(`rwb-${y} pay_before_last_adjusted ${place} ${y - 2}`, over(times(before, grown), insured));
  return same(`rwb-${y} pay_factor ${place} ${now}`, over(given("pay_last", y - 1), adjusted));
}

/** Section 68a: while skipped cuts are open only half of a rise is paid, or what is left of it once all of them are made up. */
function madeUp(y, now, place, old, formula, open) {
  const own = (figure, value) => same(`rwb-${y} ${figure} ${place} ${now}`, value), factor = own("adjustment_factor", over(formula, old));
  own("pension_increase_formula", minus(over(formula, old), ONE));
  const half = own("adjustment_factor_half", over(plus(factor, ONE), exact("2"))), catchUp = round(times(open, half), 4);
  if (!isLess(ONE, catchUp)) return { value: round(times(old, half), 2), catchUp, rule: "half of the rise" };
  own("catch_up_factor_unlimited", catchUp);
  return { value: round(times(old, own("adjustment_factor_full_catch_up", times(open, factor))), 2), catchUp: ONE, rule: "all open cuts at once" };
}

/** Section 255a (2) and (4): the East gets at least the western rise. */
function asInTheWest(y, now, old, formula, open, westernRise, half) {
  same(`rwb-${y} pension_value_half_rise ${E} ${now}`, half);
  const value = round(times(old, plus(ONE, westernRise)), 2), step = same(`rwb-${y} catch_up_step ${E} ${now}`, over(formula, value));
  return { value, catchUp: times(open, step), rule: "the western rise" };
}

/** One rule for all five years. Which part of it decides is printed. */
function regulation(y) {
  const now = `${y}-07-01`, { ageing, rate } = shared(y, now), rise = (value, old) => minus(over(value, old), ONE);
  let westernRise = exact("0");
  for (const place of [W, E]) {
    const [old, open] = ["pension_value", "catch_up_factor"].map((figure) => exact(printed(`rwb-${y} ${figure} ${place} ${y - 1}-07-01`)));
    const pay = payFactor(y, now, place), formula = same(`rwb-${y} pension_value_formula ${place} ${now}`, times(times(times(old, pay), rate), ageing));
    if (isLess(formula, old)) throw new Error(`rwb-${y} ${place}: a cut, which these rules do not cover`);
    let result = isLess(open, ONE) ? madeUp(y, now, place, old, formula, open) : { value: formula, catchUp: open, rule: "the formula" };
    if (place === E && isLess(rise(result.value, old), westernRise)) result = asInTheWest(y, now, old, formula, open, westernRise, result.value);
    same(`rwb-${y} pension_value ${place} ${now}`, result.value);
    same(`rwb-${y} catch_up_factor ${place} ${now}`, result.catchUp);
    const own = same(`rwb-${y} pension_increase ${place} ${now}`, rise(result.value, old));
    if (place === W) westernRise = own;
    const factors = [pay, rate, ageing].map((x) => show(x, 4)).join(" x ");
    console.log(`${now} ${place}: ${show(old, 2)} x ${factors} = ${show(formula, 2)}, decided by ${result.rule}: ${show(result.value, 2)}`);
  }
}

/** Section 68 (7): the figures of the years before are those of last year's regulation. So what stands in two papers has to be the same number. */
function betweenPapers() {
  const twins = [...Map.groupBy(cells, ([, figure, place, , about]) => `${figure} ${place} ${about}`)].filter(([, rows]) => rows.length > 1);
  const moved = { // name, name in the paper before, years back
    pay_before_last_then: ["pay_last", 2], pay_third_last_then: ["pay_before_last_then", 3], insured_pay_third_last: ["insured_pay_before_last", 3],
  };
  const pairs = twins.map(([name, rows]) => [name, ...rows.map((r) => r[5])]);
  for (const y of YEARS.slice(1)) for (const [figure, [earlier, back]] of Object.entries(moved)) for (const place of [W, E]) {
    const about = `${place} ${y - back}`;
    pairs.push([`${figure} ${about} in rwb-${y}`, printed(`rwb-${y} ${figure} ${about}`), printed(`rwb-${y - 1} ${earlier} ${about}`)]);
  }
  for (const [name, first, ...others] of pairs) if (others.some((v) => Number(v) !== Number(first))) wrong.push(`${name}: ${[first, ...others].join(" and ")}`);
  return pairs.length;
}

/** The standard pension is 45 points for a year, six months at the old value and six at the new one. For 2009 and 2010 these papers do not have both values. */
function standardPension() {
  for (const t of [2011, 2012, 2013, 2014]) for (const place of [W, E]) {
    const old = exact(printed(`rwb-${t} pension_value ${place} ${t - 1}-07-01`)), next = exact(printed(`rwb-${t} pension_value ${place} ${t}-07-01`));
    same(`rwb-${t + 1} standard_pension_year ${place} ${t}`, times(plus(old, next), exact("270")));
  }
}

/** The western contribution is the rate times an average pay, which the law sets in whole euros. */
function averageContribution() {
  for (const y of YEARS) for (const t of [y - 2, y - 1]) {
    const key = `rwb-${y} average_contribution ${W} ${t}`, rate = exact(printed(`rwb-${y} contribution_rate DE ${t}`));
    same(key, times(round(over(exact(printed(key)), rate), 0), rate));
  }
}

YEARS.forEach(regulation);
standardPension();
averageContribution();
console.log(`${checks} results recalculated, ${betweenPapers()} figures compared between papers, ${wrong.length} differences`);
wrong.forEach((w) => console.log(`  ${w}`));
process.exitCode = wrong.length ? 1 : 0;
