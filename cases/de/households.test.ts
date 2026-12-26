import assert from "node:assert/strict";
import { globSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { readTable, type CheckedChange, type Question } from "../../packages/questions/index.ts";
import { householdTaxes } from "../../rules/de/tax/household.ts";
import { taxLaw } from "../../rules/de/tax/law.ts";
import { answerHouseholds, HOMES, incomeOf, type Home, type HomeOutcome } from "./households.ts";
import { plannedLaw } from "./levers/tax.ts";
import { germany, read, settingOn, withChanges } from "./what-if.ts";

const ROOT = new URL("../../", import.meta.url), country = germany(), OPTIONS = { draws: 50, seed: 1 };
const PARTIES = ["afd", "bsw", "cdu-csu", "die-linke", "fdp", "gruene", "spd"];
const text = (file: string): string => readFileSync(new URL(file, ROOT), "utf8");
const programme = (party: string): Record<string, unknown> => JSON.parse(text(`questions/de/programme-2025-${party}.json`));
const checked = (file: unknown): Question => {
  const result = read(file, country);
  assert.ok(result.ok, JSON.stringify(result));
  return result.question;
};
const row = (lever: string, from: number | "none", to: unknown, more: Record<string, unknown> = {}) => {
  const { unit } = country.levers.get(lever)!;
  return { lever, place: "DE", from, to, unit, starts: "2025-01-01", "full from": "", ends: "", moves: unit.includes("euro") ? "not given" : "",
    source: "assumption: test", ...more };
};
const ask = (...changes: unknown[]) => ({ ...programme("spd"), changes });
const answered = (...changes: unknown[]) => answerHouseholds(checked(ask(...changes)), OPTIONS);
const refused = (words: RegExp, ...changes: unknown[]) => {
  const result = read(ask(...changes), country);
  assert.ok(!result.ok && result.reasons.some(({ text: reason }) => words.test(reason)), JSON.stringify(result));
};
/** Income by the law of 2024 with changes, for any household. */
const income = (changes: readonly CheckedChange[], home: Home): number =>
  incomeOf(plannedLaw(withChanges(settingOn("2024-12-20"), changes).households, 2025), home);
const near = (a: number, b: number) => assert.ok(Math.abs(a - b) <= 1e-6, `${a} is not ${b}`);

test("all seven programmes are asked in the same way", () => {
  assert.deepEqual(globSync("questions/de/programme-2025-*.json", { cwd: ROOT }).sort(), PARTIES.map((party) => `questions/de/programme-2025-${party}.json`));
  const shape = (party: string) => {
    const { id, question, made, known, until, sources, changes } = checked(programme(party)), { what, published, url } = sources.zew!;
    const isNamed = (source: string) => source === "zew" || source.startsWith("assumption");
    assert.equal(id, `DE-programme-2025-${party}`);
    assert.match(what, /page \d+ of the PDF \(printed \d+\)/);
    assert.ok(changes.every(({ starts, fullFrom, source }) => starts === "2025-01-01" && fullFrom === starts && isNamed(source)));
    const [asked, paper] = [question.replace(/of .* for the/, "of ... for the"), what.replace(/\d+ of the PDF \(printed \d+\)/, "...")];
    return { asked, paper, made, known, until, published, url };
  };
  for (const party of PARTIES) assert.deepEqual(shape(party), shape("spd"), party);
});

const zew = new Map(readTable(text("data/facts/zew-2025/results.csv")).map(({ household, party, change }) => [`${household} ${party}`, Number(change)]));
/** Our result less that of the study, for every household. */
const missesOf = (party: string): number[] => answerHouseholds(checked(programme(party)), OPTIONS).outcomes
  .map(({ home: { adults, pay }, change }) => change - zew.get(`${adults === 2 ? "couple" : "single"}-${pay} ${party}`)!);

test("five programmes match ZEW: 7 euros a year on average, never more than 60", () => {
  const misses = ["spd", "cdu-csu", "gruene", "fdp", "afd"].flatMap(missesOf).map(Math.abs);
  assert.equal(misses.length, 40);
  assert.ok(Math.max(...misses) < 60, String(Math.max(...misses)));
  assert.ok(misses.reduce((a, b) => a + b) / 40 < 8);
});

test("BSW matches ZEW as well. Known miss, Die Linke: basic support is not joined and ZEW does not print one corner, so we always give less", () => {
  assert.ok(missesOf("bsw").every((miss) => Math.abs(miss) < 3));
  const misses = missesOf("die-linke");
  assert.ok(misses.every((miss) => miss < 0), String(misses));
  assert.equal(Math.round(Math.min(...misses)), -745);
});

test("without a change the calculator gives the income of the tax code, although it draws the curve from its corners", () => {
  for (const known of ["2024-12-20", "2025-06-01", "2026-12-25"]) {
    const law = taxLaw(Number(known.slice(0, 4))), planned = plannedLaw(settingOn(known).households, 2030);
    for (const home of HOMES) {
      const person = (salary: number) => ({ salary, pension: 0, pensionTaxableShare: 1, childless: true, age: 40 });
      const { takeHome } = householdTaxes(law, home.adults === 2 ? [person(home.pay), person(0)] : [person(home.pay)]);
      near(incomeOf(planned, home), takeHome);
    }
  }
});

test("worked out by hand: a payment, no surcharge, an extra step that ends where the highest rate begins", () => {
  const change = (o: HomeOutcome[], adults: number) => o.filter(({ home }) => home.adults === adults).map((x) => x.change);
  const paid = [...answered(row("payment_per_person", "none", 100)).outcomes];
  change(paid, 1).forEach((x) => near(x, 100));
  change(paid, 2).forEach((x) => near(x, 200));

  const rich: Home = { adults: 1, pay: 500_000 }, today = income([], rich), step = [["extra_rate_from", 100_000], ["extra_rate", 0.01]] as const;
  const changes = checked(ask(...step.map(([lever, to]) => row(lever, "none", to)))).changes;
  // 1% of 277,825 less 100,000 euros, and the surcharge of 5.5% on it.
  near(income(changes, rich) - today, -1778.25 * 1.055);
  const above = checked(ask(row("extra_rate_from", "none", 300_000), row("extra_rate", "none", 0.01))).changes;
  const taxable = (law: ReturnType<typeof taxLaw>) => householdTaxes(law, [{ salary: 500_000, pension: 0, pensionTaxableShare: 1, childless: true, age: 40 }]);
  near(income(above, rich) - today, -0.01 * (taxable(taxLaw(2024)).taxableIncome - 300_000) * 1.055);
});

test("a couple pays twice the extra step on half of its income", () => {
  const { changes } = checked(ask(row("extra_rate_from", "none", 100_000), row("extra_rate", "none", 0.01))), home: Home = { adults: 2, pay: 400_000 };
  const person = (salary: number) => ({ salary, pension: 0, pensionTaxableShare: 1, childless: true, age: 40 });
  const { taxableIncome } = householdTaxes(taxLaw(2024), [person(home.pay), person(0)]);
  near(income(changes, home) - income([], home), -2 * 0.01 * (taxableIncome / 2 - 100_000) * 1.055);
});

test("the order of the changes does not matter, also when brackets do not fit together halfway", () => {
  const { changes } = checked(ask(row("basic_allowance", 11784, 30_000), row("second_zone_from", 17005, 80_000), row("top_rate_from", 66760, 300_000),
    row("highest_rate_from", 277825, 400_000)));
  for (const home of HOMES) assert.equal(income(changes, home), income(changes.toReversed(), home));
});

test("impossible tax plans are refused with the reason", () => {
  refused(/top rate begins at 66,760 euros, below the start of the second zone at 70,000 euros/, row("second_zone_from", 17005, 70_000));
  refused(/highest rate begins at .* below the start of the top rate/, row("highest_rate_from", 277825, 60_000));
  refused(/only one of its two numbers/, row("extra_rate", "none", 0.1));
  refused(/below the start of the top rate/, row("extra_rate_from", "none", 50_000), row("extra_rate", "none", 0.1));
  refused(/a rate of 1\.1/, row("extra_rate_from", "none", 300_000), row("extra_rate", "none", 0.65));
  refused(/a curve without a number for topRate/, row("top_rate", 0.42, "none"));
  refused(/basic_allowance is 11784 on 2025-01-01/, row("basic_allowance", 12096, 13_000));
  // The zones only cross in the last of the five years.
  const slow = read({ ...ask(row("second_zone_from", 17005, 77_005, { "full from": "2029-01-01" })), until: 2030 }, country);
  assert.ok(!slow.ok && slow.reasons.some(({ rule, text: reason }) => rule === 6 && /the tax law of 2029 /.test(reason)), JSON.stringify(slow));
  // Only the high end of a reading is impossible.
  refused(/below the start of the second zone/, row("second_zone_from", 17005, { low: 18_000, middle: 20_000, high: 70_000, reason: "test" }));
});

test("steps: every year in which something new holds is shown, and a limit in between is checked", () => {
  const slow = answered(row("basic_allowance", 11784, 12_784)).outcomes.map(({ year }) => year);
  assert.deepEqual([...new Set(slow)], [2025]);
  const file = { ...ask(row("basic_allowance", 11784, 12_784, { "full from": "2029-01-01" })), until: 2030 };
  const { outcomes } = answerHouseholds(checked(file), OPTIONS);
  assert.deepEqual([...new Set(outcomes.map(({ year }) => year))], [2025, 2029]);
  const [first, full] = [outcomes[0]!.change, outcomes[HOMES.length]!.change];
  assert.ok(first > 0 && Math.abs(full / first - 5) < 0.1, `a fifth of the way in the first of five years: ${first} and ${full}`);
});

test("a vague text gives ranges and the lowest grade, a clear one gives neither", () => {
  const { outcomes, grade } = answered(row("solidarity_rate", 0.055, { low: 0, middle: 0.02, high: 0.04, reason: "test" }),
    row("top_rate", 0.42, { low: 0.42, middle: 0.44, high: 0.46, reason: "test" }));
  assert.equal(grade, "weak");
  for (const { ranges, change } of outcomes) for (const { low, high } of [ranges!.apart, ranges!.together]) assert.ok(low <= change + 5 && change - 5 <= high);
  // A higher surcharge and a higher top rate both take from a high income, so moving together they reach further.
  const [apart, together] = (["apart", "together"] as const).map((kind) => outcomes.at(-1)!.ranges![kind]).map(({ low, high }) => high - low);
  assert.ok(together! > apart!, `${together} is not more than ${apart}`);
  const clear = answerHouseholds(checked(programme("fdp")), OPTIONS);
  assert.equal(clear.grade, "fair");
  assert.ok(clear.outcomes.every(({ ranges }) => ranges === undefined));
});
