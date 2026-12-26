import assert from "node:assert/strict";
import { globSync } from "node:fs";
import { test } from "node:test";
import { check, type CheckedChange } from "../../../packages/questions/index.ts";
import { germany, settingOn } from "../what-if.ts";
import { LEVERS } from "./index.ts";
import { agesByBirth, bornFor, inYear } from "./steps.ts";
import type { Setting } from "./types.ts";

const today = settingOn("2026-12-25"), country = germany();
const change = (lever: string, from: number | "none", to: number | "none", starts: string, more: Partial<CheckedChange> = {}): CheckedChange =>
  ({ lever, place: "DE", from, to, starts, fullFrom: starts, unit: country.levers.get(lever)!.unit, moves: "", source: "test", ...more });
const now = (lever: string, day: string, setting: Setting = today) => LEVERS.get(lever)!.now(setting, day);
const after = (...changes: CheckedChange[]): Setting => changes.reduce((setting, c) => LEVERS.get(c.lever)!.apply(setting, c), today);
const near = (a: number | "none", b: number) => assert.ok(a !== "none" && Math.abs(a - b) < 1e-9, `${a} is not ${b}`);

test("every lever has a file of its own name, stands in the table, and says what it leaves out", () => {
  const files = globSync("*_*.ts", { cwd: import.meta.dirname }).map((file) => file.replace(".ts", ""));
  assert.deepEqual([...LEVERS.keys()].toSorted(), files.toSorted());
  for (const [name, { notes }] of LEVERS) assert.ok(country.levers.has(name) && notes.length > 0, name);
});

test("what holds today, read from the law and the middle case", () => {
  near(now("retirement_age", "2012-02-01"), 65 + 1 / 12); // born in January 1947
  near(now("retirement_age", "2031-01-01"), 67);
  near(now("retirement_age", "2032-01-01"), 67);
  near(now("early_full_pension_age", "2029-01-01"), 65);
  near(now("early_full_pension_age", "2015-06-01"), 63);
  for (const [day, level] of [["2027-01-01", 0.48], ["2031-07-01", 0.48], ["2031-07-02", "none"], ["2032-01-01", "none"]] as const) {
    assert.equal(now("pension_level_floor", day), level, day);
  }
  assert.equal(now("pension_floor_federal_refund", "2032-01-01"), 1);
  assert.equal(now("pension_contribution_rate_cap", "2028-01-01"), "none");
  assert.equal(now("pension_sustainability_weight", "2032-01-01"), 0.25);
  assert.equal(now("net_migration", "2030-01-01"), 250_000);
  assert.equal(now("share_at_work_60_to_66", "2030-01-01"), 0);
  assert.equal(now("pension_federal_extra", "2030-01-01"), 0);
  for (const name of ["retirement_age_follows_life", "pension_covers_civil_servants", "pension_covers_self_employed", "pensions_follow_prices"]) {
    assert.equal(now(name, "2030-01-01"), 0, name);
  }
  for (const name of ["early_pension_years_before_regular", "early_full_pension_years_before_regular", "pension_covers_self_employed_since"]) {
    assert.equal(now(name, "2030-01-01"), "none", name);
  }
  assert.equal(now("early_pension_deduction_month", "2028-07-01"), 0.003);
  assert.equal(now("rehab_budget_follows_ageing", "2027-01-01"), 1);
});

test("after a change every lever shows the new value once it holds in full, and the old one before", () => {
  const cases: [CheckedChange, before: string, later: string][] = [
    [change("retirement_age", 67, 68, "2032-01-01", { fullFrom: "2044-01-01" }), "2031-06-01", "2050-01-01"],
    [change("early_full_pension_age", 65, 67, "2029-01-01"), "2028-06-01", "2050-01-01"],
    [change("pension_level_floor", "none", 0.48, "2032-01-01"), "2031-07-02", "2060-01-01"],
    [change("pension_level_floor", 0.48, "none", "2027-01-01"), "2026-07-01", "2028-01-01"],
    [change("pension_floor_federal_refund", 1, 0, "2032-01-01"), "2031-07-01", "2060-01-01"],
    [change("pension_contribution_rate_cap", "none", 0.2, "2028-01-01"), "2027-01-01", "2040-01-01"],
    [change("pension_sustainability_weight", 0.25, 0.5, "2032-01-01"), "2031-07-01", "2040-01-01"],
    [change("net_migration", 250_000, 150_000, "2030-01-01"), "2029-07-01", "2040-01-01"],
    [change("share_at_work_60_to_66", 0, 0.05, "2028-01-01", { fullFrom: "2032-01-01" }), "2027-01-01", "2040-01-01"],
    [change("pension_federal_extra", 0, 10, "2028-01-01", { moves: "not at all" }), "2027-01-01", "2040-01-01"],
    [change("retirement_age_follows_life", 0, 0.5, "2035-01-01"), "2034-01-01", "2040-01-01"],
    [change("early_pension_years_before_regular", "none", 3, "2031-01-01"), "2030-01-01", "2040-01-01"],
    [change("early_full_pension_years_before_regular", "none", 2, "2033-01-01"), "2032-01-01", "2040-01-01"],
    [change("early_pension_deduction_month", 0.003, 0.004, "2028-07-01"), "2027-01-01", "2040-01-01"],
    [change("pension_covers_civil_servants", 0, 1, "2028-01-01"), "2027-01-01", "2040-01-01"],
    [change("pension_covers_self_employed", 0, 1, "2030-01-01"), "2029-01-01", "2040-01-01"],
    [change("pensions_follow_prices", 0, 1, "2028-01-01"), "2027-01-01", "2040-01-01"],
    [change("rehab_budget_follows_ageing", 1, 0, "2027-01-01"), "2026-07-01", "2040-01-01"],
  ];
  for (const [c, before, later] of cases) {
    // In a year in which the law itself changes, the guarantee ends on another day than the year does.
    if (!(c.lever === "pension_level_floor" && c.to !== "none")) assert.equal(now(c.lever, before, after(c)), now(c.lever, before), `${c.lever} before`);
    c.to === "none" ? assert.equal(now(c.lever, later, after(c)), "none") : near(now(c.lever, later, after(c)), c.to);
  }
});

test("68: one month for each birth year from 1965 to 1976, as the law of 2007 did for its first twelve", () => {
  const { law } = after(change("retirement_age", 67, 68, "2032-01-01", { fullFrom: "2044-01-01" })).pensions;
  assert.deepEqual([1964, 1965, 1966, 1975, 1976, 1977, 2010].map((born) => law.retirementAge(born) - 67 * 12), [0, 1, 2, 11, 12, 12, 12]);
  assert.equal(law.longInsuredAge(1980), 65 * 12, "45 years stay as they are");
});

test("ages: at one stroke, down again, and only for a time", () => {
  const usual = () => 67 * 12, at = (c: CheckedChange) => [1964, 1965, 1970, 1980].map((born) => agesByBirth(c, usual)(born) / 12);
  assert.deepEqual(at(change("retirement_age", 67, 70, "2032-01-01")), [67, 70, 70, 70]);
  assert.deepEqual(at(change("retirement_age", 67, 65, "2032-01-01")), [67, 65, 65, 65]);
  assert.deepEqual(at(change("retirement_age", 67, 70, "2032-01-01", { ends: "2041-12-31" })), [67, 70, 70, 67]);
  assert.equal(bornFor("2032-01-01", usual), 1965);
  assert.equal(bornFor("2032-12-01", usual), 1965);
});

test("numbers move in a straight line, and the first group concerned has already moved", () => {
  const c = change("share_at_work_60_to_66", 0, 0.05, "2028-01-01", { fullFrom: "2032-01-01", ends: "2035-12-31" });
  const values = [2027, 2028, 2030, 2032, 2035, 2036].map((year) => inYear(c, year, "07-01"));
  assert.equal(values[0], undefined);
  assert.equal(values[5], undefined);
  [0.01, 0.03, 0.05, 0.05].forEach((x, i) => near(values[i + 1]!, x));
  assert.equal(inYear(change("pension_level_floor", "none", 0.48, "2032-10-01"), 2032, "07-01"), undefined, "1 July was over");
});

test("a guaranteed level brings its way of making up skipped cuts with it, and takes it along", () => {
  const { law } = today.pensions, kept = after(change("pension_level_floor", "none", 0.48, "2032-01-01", { ends: "2040-12-31" })).pensions.law;
  assert.equal(kept.valueRules(2035).catchUp, law.valueRules(2031).catchUp);
  assert.equal(kept.valueRules(2041).catchUp, law.valueRules(2041).catchUp);
  assert.equal(after(change("pension_level_floor", 0.48, "none", "2027-01-01")).pensions.law.valueRules(2028).catchUp, law.valueRules(2035).catchUp);
});

test("the refund comes and goes with its lever, also by a law that had none", () => {
  const refund = (from: number, to: number) => change("pension_floor_federal_refund", from, to, "2027-01-01", { ends: "2031-12-31" });
  const old = settingOn("2025-11-27"), shown = (setting: Setting) => ["2026-07-01", "2028-01-01", "2040-01-01"].map((day) => now("pension_floor_federal_refund", day, setting));
  assert.deepEqual(shown(old), [0, 0, 0]);
  const paid = LEVERS.get("pension_floor_federal_refund")!.apply(old, refund(0, 1));
  assert.deepEqual(shown(paid), [0, 1, 0]);
  assert.deepEqual([2026, 2028, 2040].map(paid.pensions.law.federalRefundsFloor), [false, true, false], "the loop asks the law itself");
  assert.deepEqual(shown(after(refund(1, 0))), [1, 0, 1]);
});

test("a highest rate leaves the lowest one of the law alone", () => {
  const cap = LEVERS.get("pension_contribution_rate_cap")!.apply(settingOn("2024-12-20"), change("pension_contribution_rate_cap", 0.2, 0.19, "2025-01-01"));
  assert.deepEqual(cap.pensions.law.rateLimits(2025), { lowest: 0.186, highest: 0.19 });
});

test("a second change of a lever leaves the first one alone", () => {
  const two = after(change("retirement_age_follows_life", 0, 0.5, "2032-01-01", { ends: "2036-12-31" }), change("retirement_age_follows_life", 0, 1, "2040-01-01"));
  assert.deepEqual(["2033-06-01", "2038-06-01", "2045-06-01"].map((day) => now("retirement_age_follows_life", day, two)), [0.5, 0, 1]);
});

test("extra federal money goes on as the question says", () => {
  const paid = (moves: string, year: number) => after(change("pension_federal_extra", 0, 10, "2028-01-01", { moves })).pensions.moreFederal(year);
  assert.deepEqual(["with pay", "with prices", "not at all"].map((moves) => paid(moves, 2028)), [10_000, 10_000, 10_000]);
  assert.ok(paid("with pay", 2040) > paid("with prices", 2040) && paid("with prices", 2040) > 10_000);
  assert.equal(paid("not at all", 2040), 10_000);
});

test("the order in which levers are applied changes nothing", () => {
  const all = [change("retirement_age", 67, 68, "2032-01-01"), change("pension_level_floor", "none", 0.48, "2032-01-01"),
    change("pension_sustainability_weight", 0.25, 0.5, "2030-01-01"), change("pension_contribution_rate_cap", "none", 0.2, "2028-01-01"),
    change("pension_floor_federal_refund", 1, 0, "2032-01-01"), change("early_full_pension_age", 65, 66, "2029-01-01")];
  const seen = (changes: CheckedChange[]) => {
    const { law } = after(...changes).pensions, years = Array.from({ length: 44 }, (_, i) => 2027 + i);
    return years.map((y) => [law.valueRules(y), law.floorLevel(y), law.rateLimits(y), law.retirementAge(y - 60), law.longInsuredAge(y - 60)]);
  };
  assert.deepEqual(seen(all), seen(all.toReversed()));
});

test("German questions are refused for what contradicts German law", () => {
  const askBy = (known: string, ...changes: CheckedChange[]) => check({
    format: 1, id: "DE-test", question: "?", made: "2026-12-26", place: "DE", known, until: 2060, sources: {},
    changes: changes.map(({ fullFrom, ends = "", ...c }) => ({ ...c, "full from": fullFrom, ends, source: "assumption: test" })),
  }, country);
  const ask = (...changes: CheckedChange[]) => askBy("2026-12-25", ...changes);
  const refused = (rule: number, words: RegExp, ...changes: CheckedChange[]) => {
    const result = ask(...changes);
    assert.ok(!result.ok && result.reasons.some((r) => r.rule === rule && words.test(r.text)), JSON.stringify(result));
  };
  assert.ok(ask(change("early_full_pension_age", 65, 67, "2029-01-01")).ok);
  refused(5, /is none on 2032-01-01/, change("pension_level_floor", 0.48, 0.5, "2032-01-01"));
  refused(5, /250000 on 2030/, change("net_migration", 300_000, 150_000, "2030-01-01"));
  refused(6, /after the regular age/, change("early_full_pension_age", 65, 68, "2029-01-01"));
  refused(6, /after the regular age/, change("retirement_age", 67, 64, "2032-01-01"));
  refused(3, /cannot move this lever yet/, change("child_years_before_1992", 3, 4, "2030-01-01"));
  const early = askBy("2025-06-01", change("pension_level_floor", 0.48, 0.5, "2025-07-01"));
  assert.ok(!early.ok && early.reasons.some(({ rule, text }) => rule === 4 && /the calculation starts from 2026/.test(text)), JSON.stringify(early));
  const old = askBy("2024-12-04", change("retirement_age", 67, 68, "2032-01-01"));
  assert.ok(!old.ok && old.reasons.some(({ rule, text }) => rule === 4 && /knows the law of the days from 2024-12-05/.test(text)), JSON.stringify(old));
  refused(2, /"none" is no value/, change("retirement_age", 67, "none", "2032-01-01"));
  refused(2, /"none" is no value/, change("pension_covers_civil_servants", 0, "none", "2032-01-01"));
  refused(3, /pensions_follow_prices only once/, change("pensions_follow_prices", 0, 1, "2030-01-01", { ends: "2034-12-31" }),
    change("pensions_follow_prices", 0, 1, "2040-01-01"));
  refused(3, /set the same thing/, change("early_full_pension_age", 65, 66, "2029-01-01"), change("early_full_pension_years_before_regular", "none", 2, "2033-01-01"));
  refused(6, /no self-employed person has to join/, change("pension_covers_self_employed_since", "none", 2027, "2030-01-01"));
  refused(6, /after the duty to join starts in 2030/, change("pension_covers_self_employed", 0, 1, "2030-01-01"),
    change("pension_covers_self_employed_since", "none", 2035, "2030-01-01"));
  refused(3, /can only move this amount/, change("pension_federal_extra", 0, 10, "2028-01-01", { moves: "with pensions" }));
});
