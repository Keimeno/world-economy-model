// Recalculates what the papers print from the inputs they print, rounded as the law says, and compares to the last digit.
//   node --test data/facts/de-pensions/extract/rwb-2021-2026.test.ts
// The papers of 2018 to 2020 come from the group before: 2021 has to carry on from them.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { after, test } from "node:test";

type Exact = readonly [bigint, bigint]; // a fraction, so that no digit gets lost on the way
const exact = (text: string): Exact => {
  const [whole = "", part = ""] = text.split(".");
  return [BigInt(whole + part), 10n ** BigInt(part.length)];
};
const ONE = exact("1"), HALF = exact("0.5"), POINTS_TIMES_MONTHS = exact("540"), THOUSAND = exact("1000");
const times = (...all: Exact[]): Exact => all.reduce(([a, b], [c, d]) => [a * c, b * d], ONE);
const over = ([a, b]: Exact, [c, d]: Exact): Exact => [a * d, b * c];
const plus = (...all: Exact[]): Exact => all.reduce(([a, b], [c, d]) => [a * d + c * b, b * d]);
const minus = (first: Exact, ...rest: Exact[]): Exact => rest.reduce(([a, b], [c, d]) => [a * d - c * b, b * d], first);
const equal = ([a, b]: Exact, [c, d]: Exact) => a * d === c * b;
const greatest = (...all: Exact[]): Exact => all.reduce((a, b) => (a[0] * b[1] >= b[0] * a[1] ? a : b));
const least = (...all: Exact[]): Exact => all.reduce((a, b) => (a[0] * b[1] <= b[0] * a[1] ? a : b));
/** Section 121 (2): a half goes up. */
const round = ([a, b]: Exact, places: number): Exact => [(2n * a * 10n ** BigInt(places) + b) / (2n * b), 10n ** BigInt(places)];
/** Section 255e (2): the value for the floor goes up to the next full cent. */
const roundUp = ([a, b]: Exact, places: number): Exact => [(a * 10n ** BigInt(places) + b - 1n) / b, 10n ** BigInt(places)];

const printed = new Map<string, Exact>(), untouched = new Set<string>();
for (const group of ["rwb-2016-2020", "rwb-2021-2026"]) {
  for (const line of readFileSync(new URL(`../figures/${group}.csv`, import.meta.url), "utf8").trim().split("\n").slice(1)) {
    const [doc, figure, place, , about, value = ""] = line.split(","), key = [doc, figure, place, about].join(" ");
    printed.set(key, exact(value));
    if (group === "rwb-2021-2026") untouched.add(key);
  }
}

type Paper = (figure: string, place: string, about: string | number) => Exact;
const paper = (y: number): Paper => (figure, place, about) => {
  const key = `rwb-${y} ${figure} ${place} ${about}`, value = printed.get(key);
  assert.ok(value, `not printed: ${key}`);
  untouched.delete(key);
  return value;
};

let compared = 0;
function same(what: string, calculated: Exact, print: Exact): void {
  const show = ([a, b]: Exact) => String(Number(a) / Number(b));
  assert.ok(equal(calculated, print), `${what}: calculated ${show(calculated)}, printed ${show(print)}`);
  compared += 1;
}

const YEARS = [2021, 2022, 2023, 2024, 2025, 2026], WEST_EAST = ["DE-W", "DE-E"];
const july = (y: number) => `${y}-07-01`, one = (y: number) => (y >= 2024 ? "DE" : "DE-W");
const payPlaces = (y: number) => (y <= 2023 ? WEST_EAST : y === 2024 ? ["DE-W"] : ["DE"]);

for (const y of YEARS) {
  const at = paper(y), now = july(y), before = july(y - 1), place = one(y), payPlace = y >= 2025 ? "DE" : "DE-W";

  test(`${y}: pay factor, section 68 (2)`, () => {
    for (const land of payPlaces(y)) {
      const accounts = over(at("pay_before_last_then", land, y - 2), at("pay_third_last_then", land, y - 3));
      const insured = over(at("insured_pay_before_last", land, y - 2), at("insured_pay_third_last", land, y - 3));
      const adjusted = at("pay_before_last_adjusted", land, y - 2);
      same(`pay before last, ${land}`, round(times(at("pay_before_last_now", land, y - 2), over(accounts, insured)), 0), adjusted);
      same(`pay factor, ${land}`, round(over(at("pay_last", land, y - 1), adjusted), 4), at("pay_factor", land, now));
    }
  });

  if (y <= 2024) test(`${y}: pensioners and contributors, section 68 (4)`, () => {
    for (const t of y <= 2022 ? [y - 2, y - 1] : [y - 1]) {
      for (const land of WEST_EAST) {
        const heads = over(times(at("pension_volume", land, t), THOUSAND), at("standard_pension_year", land, t));
        same(`pensioners ${t}, ${land}`, round(heads, 0), at("equivalent_pensioners", land, t));
      }
      const sum = plus(at("equivalent_pensioners", "DE-W", t), at("equivalent_pensioners", "DE-E", t));
      same(`pensioners ${t}, sum`, sum, at("equivalent_pensioners", "DE", t));
    }
    if (y >= 2022) { // method since the law of 2022
      const growth = at("pay_factor_unadjusted", payPlace, now), rate = at("contribution_rate", "DE", y - 1), pay = at("average_pay", "DE", y - 2);
      same("pay growth", round(over(at("pay_last", payPlace, y - 1), at("pay_before_last_now", payPlace, y - 2)), 4), growth);
      same("average contribution", round(times(rate, pay, growth), 2), at("average_contribution", "DE", y - 1));
    }
    for (const t of y === 2021 ? [y - 2, y - 1] : [y - 1]) {
      const heads = over(times(at("contribution_volume", "DE", t), THOUSAND), at("average_contribution", "DE", t));
      same(`contributors ${t}`, round(heads, 0), at("equivalent_contributors", "DE", t));
    }
    for (const t of [y - 2, y - 1]) {
      const quotient = over(at("equivalent_pensioners", "DE", t), at("equivalent_contributors", "DE", t));
      same(`pensioners per contributor ${t}`, round(quotient, 4), at("pensioners_per_contributor", "DE", t));
    }
  });

  if (y <= 2024) test(`${y}: rate factor, ageing factor and value by formula, section 68 (1), (3), (4)`, () => {
    const left = (t: number) => minus(ONE, at("saving_share", "DE", t), at("contribution_rate", "DE", t));
    same("rate factor", round(over(left(y - 1), left(y - 2)), 4), at("rate_factor", "DE", now));
    const weight = at("ageing_weight", "DE", now);
    const change = over(at("pensioners_per_contributor", "DE", y - 1), at("pensioners_per_contributor", "DE", y - 2));
    same("ageing factor", round(minus(plus(ONE, weight), times(weight, change)), 4), at("ageing_factor", "DE", now));
    const grown = (start: Exact, land: string) =>
      round(times(start, at("pay_factor", land, now), at("rate_factor", "DE", now), at("ageing_factor", "DE", now)), 2);
    same("value by formula", grown(at("pension_value", "DE-W", before), "DE-W"), at("pension_value_formula", place, now));
    if (y <= 2023) same("comparison value, East", grown(at("pension_value_formula", "DE-E", before), "DE-E"), at("pension_value_formula", "DE-E", now));
  });

  test(`${y}: net average pay and the value for the floor, sections 154 (3a) and 255e`, () => {
    for (const t of y <= 2022 ? [y - 1, y] : [y]) {
      const branches = ["contribution_rate", "health_rate", "health_extra_rate", "care_rate", "unemployment_insurance_rate"];
      const total = at("social_contribution_total", "DE", t), half = at("social_contribution_employee", "DE", t);
      same(`all contributions ${t}`, plus(...branches.map((rate) => at(rate, "DE", t))), total);
      same(`employee's half ${t}`, times(HALF, total), half);
      same(`net share of pay ${t}`, minus(ONE, half), at("net_share_pay", "DE", t));
    }
    const change = at("net_share_pay_factor", "DE", now);
    same("change of the net share", round(over(at("net_share_pay", "DE", y), at("net_share_pay", "DE", y - 1)), 4), change);
    const pay = round(times(at("net_average_pay", "DE", y - 1), at("pay_factor", payPlace, now), change), 2);
    same("net average pay", pay, at("net_average_pay", "DE", y));
    const health = times(HALF, plus(at("health_rate", "DE", y), at("health_extra_rate", "DE", y)));
    same("pensioner's contributions", plus(health, at("care_rate", "DE", y)), at("social_contribution_pensioner", "DE", y));
    if (y === 2021) return; // that paper compares levels, not values
    same("net share of the pension", minus(ONE, at("social_contribution_pensioner", "DE", y)), at("net_share_pension", "DE", y));
    const needed = over(times(at("level_floor", "DE", y), pay), times(at("net_share_pension", "DE", y), POINTS_TIMES_MONTHS));
    same("value for the floor", roundUp(needed, 2), at("pension_value_floor", place, now));
  });

  if (y <= 2025) test(`${y}: pension level, section 154 (3a)`, () => {
    const pension = at("standard_pension_level", "DE", y), paid = at("standard_pension_contributions", "DE", y);
    const net = at("net_standard_pension", "DE", y), level = at("level_before_tax", "DE", y);
    same("standard pension", times(at("pension_value", place, now), POINTS_TIMES_MONTHS), pension);
    same("its contributions", round(times(pension, at("social_contribution_pensioner", "DE", y)), 2), paid);
    same("net standard pension", minus(pension, paid), net);
    same("level", round(over(net, at("net_average_pay", "DE", y)), 4), level);
    assert.equal(greatest(level, at("level_floor", "DE", y)), level, "the level is below the floor");
  });

  test(`${y}: the new value and its rise`, () => {
    const value = at("pension_value", place, now), old = at("pension_value", y >= 2025 ? "DE" : "DE-W", before);
    if (y === 2021) same("must not fall, section 68a (1)", greatest(old, at("pension_value_formula", place, now)), value);
    if (y === 2022) {
      const byFormula = at("pension_value_formula", place, now), factor = at("adjustment_factor", place, now), half = at("adjustment_factor_half", place, now);
      const halfRise = at("pension_value_half_rise", place, now), madeUp = at("pension_value_full_catch_up", place, now);
      same("rise as a factor", round(over(byFormula, old), 4), factor);
      same("half of the rise", round(plus(times(HALF, minus(factor, ONE)), ONE), 4), half);
      same("value with half of the rise", round(times(old, half), 2), halfRise);
      same("value with all cuts made up", round(times(byFormula, at("catch_up_factor", "DE", before)), 2), madeUp);
      same("highest of the three, section 255h (3)", greatest(at("pension_value_floor", place, now), halfRise, madeUp), value);
      same("nothing left to make up, section 255h (4)", ONE, at("catch_up_factor", "DE", now));
    }
    if (y === 2023 || y === 2024) {
      same("formula or floor, section 255e (1)", greatest(at("pension_value_formula", place, now), at("pension_value_floor", place, now)), value);
    }
    if (y >= 2025) same("floor, section 255i", at("pension_value_floor", place, now), value);
    if (y >= 2023) same("catch-up factor stays", at("catch_up_factor", "DE", before), at("catch_up_factor", "DE", now));
    same("rise", round(over(value, old), 4), plus(ONE, at("pension_increase", place, now)));
  });

  if (y <= 2023) test(`${y}: value for the East, section 255a`, () => {
    const west = at("pension_value", "DE-W", now), value = at("pension_value", "DE-E", now), step = at("pension_value_step", "DE-E", now);
    same("fixed step, (1)", round(times(west, at("east_share", "DE-E", now)), 2), step);
    same("step or comparison value, but not above the West, (2)", least(west, greatest(step, at("pension_value_formula", "DE-E", now))), value);
    same("rise", round(over(value, at("pension_value", "DE-E", before)), 4), plus(ONE, at("pension_increase", "DE-E", now)));
  });

  test(`${y}: carries on from the paper before`, () => {
    const last = paper(y - 1);
    if (y !== 2025) for (const land of payPlaces(y)) { // 2025 changed from western pay to pay in the whole country, section 255d (4)
      same(`pay ${y - 2} then, ${land}`, last("pay_last", land, y - 2), at("pay_before_last_then", land, y - 2));
      same(`pay ${y - 3} then, ${land}`, last("pay_before_last_now", land, y - 3), at("pay_third_last_then", land, y - 3));
      same(`insured pay ${y - 3}, ${land}`, last("insured_pay_before_last", land, y - 3), at("insured_pay_third_last", land, y - 3));
    }
    for (const t of y <= 2022 ? [y - 2, y - 1] : y <= 2024 ? [y - 1] : []) for (const land of WEST_EAST) {
      const set = (s: number) => paper(s)("pension_value", land, july(s)); // half a year at the old value, half at the new one
      same(`standard pension ${t}, ${land}`, times(HALF, plus(set(t - 1), set(t)), POINTS_TIMES_MONTHS), at("standard_pension_year", land, t));
    }
  });
}

test("what two papers in a row print about the same year is the same, but for what the law of 2022 corrected", () => {
  const changed: string[] = [];
  for (const [key, value] of printed) {
    const y = Number(key.slice(4, 8)), rest = key.slice(8), last = printed.get(`rwb-${y - 1}${rest}`);
    if (!last || y < 2021) continue;
    if (equal(last, value)) compared += 1;
    else changed.push(key);
  }
  const corrected = ["net_average_pay DE 2021", "pension_value_formula DE-W 2021-07-01", "pension_value_formula DE-E 2021-07-01"];
  assert.deepEqual(changed.sort(), corrected.map((figure) => `rwb-2022 ${figure}`).sort());
});

test("2022: what the law corrected for the revised insurance statistics, sections 154 (3a), 255a (3), 255g", () => {
  const at = paper(2022), last = paper(2021), day = july(2021);
  const revision = (land: string) => over(at("insured_pay_unrevised", land, 2018), at("insured_pay_revised", land, 2018));
  const corrected = (value: Exact, land: string) => round(times(value, revision(land)), 2);
  for (const land of WEST_EAST) same(`unrevised insured pay, ${land}`, last("insured_pay_third_last", land, 2018), at("insured_pay_unrevised", land, 2018));
  same("net average pay 2021", corrected(last("net_average_pay", "DE", 2021), "DE-W"), at("net_average_pay", "DE", 2021));
  same("value by formula 2021", corrected(last("pension_value_formula", "DE-W", day), "DE-W"), at("pension_value_formula", "DE-W", day));
  same("comparison value 2021", corrected(last("pension_value_formula", "DE-E", day), "DE-E"), at("pension_value_formula", "DE-E", day));
  same("catch-up factor 2021", round(over(at("pension_value_formula", "DE-W", day), at("pension_value", "DE-W", day)), 4), at("catch_up_factor", "DE", day));
});

test("the extra spending of the first half year is half of a full year, up to rounding", () => {
  for (const y of YEARS) {
    const [a, b] = minus(paper(y)("rise_cost_full_year", "DE", y + 1), times(exact("2"), paper(y)("rise_cost_first_year", "DE", y)));
    assert.ok(Math.abs(Number(a) / Number(b)) <= 1, `${y}`);
  }
});

test("every figure took part in a calculation, but for two that the paper of 2021 only quotes", () => {
  assert.deepEqual([...untouched].sort(), ["rwb-2021 level_before_tax DE 2020", "rwb-2021 level_before_tax_adjusted DE 2021"]);
});

after(() => console.log(`${compared} printed numbers recalculated or found again, ${[...printed.keys()].filter((key) => key >= "rwb-2021").length} figures`));
