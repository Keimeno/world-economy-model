import assert from "node:assert/strict";
import { test } from "node:test";
import { check, isDay, readLevers, readTable, type Country, type Movable, type Reason, type Value } from "./index.ts";

// An invented country: a school age and a leaving age, a yes or no, and an amount of money.
type Law = Readonly<Record<string, Value>>;
const lever = (name: string, more: Partial<Movable<Law>> = {}): [string, Movable<Law>] => [name, {
  now: (law, day) => (name === "leaving_age" && day >= "2040-01-01" ? 17 : law[name]!),
  apply: (law, change) => ({ ...law, [name]: change.to }),
  ...more,
}];
const country: Country<Law> = {
  levers: readLevers('lever,area,unit,min,max,block,about\nschool_age,school,years,3,10,,"first year, at school"\nleaving_age,school,years,10,25,,\n',
    "lever,area,unit,min,max,block,about\nfree_lunch,school,yes or no,0,1,,\nschool_money,school,euros a year,0,5000,,\nteachers,school,people,0,100,,\n"
      + "new_school_since,school,year,2000,2100,,\nyears_of_school,school,years,0,20,,\n"),
  places: new Set(["AA", "AA-1", "BB"]),
  calculators: new Map([["AA", new Map([
    lever("school_age", { none: true }), lever("leaving_age", { first: 2027 }), lever("free_lunch", { once: true }), lever("school_money", { moves: ["with prices"] }),
    lever("new_school_since", { none: true }), lever("years_of_school", { notWith: ["leaving_age"] }),
  ])]]),
  laws: { from: "2025-07-01", to: "2027-12-31" },
  today: () => ({ school_age: 6, leaving_age: 16, free_lunch: 0, school_money: 100, new_school_since: "none", years_of_school: 10 }),
  contradictions: (law) => (Number(law["school_age"]) >= Number(law["leaving_age"]) - 4 ? ["school ends before four years are over"] : []),
};

type File = Record<string, any>;
const change = (more: File = {}): File => ({
  lever: "school_age", place: "AA", from: 6, to: 5, unit: "years", starts: "2030-08-01", "full from": "2032-08-01", ends: "", moves: "", source: "paper",
  ...more,
});
const file = (more: File = {}): File => ({
  format: 1, id: "AA-school", question: "What if school began at five?", made: "2026-12-26", place: "AA", known: "2026-12-25", until: 2060,
  changes: [change()], sources: { paper: { what: "Paper, page 3", published: "2026-06", url: "https://example.org/paper" } }, ...more,
});
const reasons = (f: unknown): readonly Reason[] => {
  const result = check(f, country);
  return result.ok ? [] : result.reasons;
};
const without = (f: File, name: string): File => Object.fromEntries(Object.entries(f).filter(([key]) => key !== name));

test("the correct file is accepted, with everything read", () => {
  const result = check(file(), country);
  assert.ok(result.ok, JSON.stringify(result));
  assert.deepEqual(result.question.changes, [{
    lever: "school_age", place: "AA", unit: "years", moves: "", source: "paper", from: 6, to: 5, starts: "2030-08-01", fullFrom: "2032-08-01",
  }]);
});

test("other correct ways to write a change", () => {
  const good: File[] = [
    change({ "full from": "" }), change({ ends: "2035-12-31" }), change({ source: "assumption: nobody has proposed it" }),
    change({ to: "none", "full from": "" }), change({ lever: "free_lunch", from: 0, to: 1, unit: "yes or no" }),
    change({ to: { low: 4.5, middle: 5, high: 5.5, reason: "\"earlier\" is all it says" } }),
    change({ lever: "school_money", from: 100, to: 200, unit: "euros a year", moves: "with prices" }),
    change({ lever: "leaving_age", from: 17, to: 18, starts: "2041-01-01", "full from": "" }),
  ];
  for (const row of good) assert.deepEqual(reasons(file({ changes: [row] })), [], JSON.stringify(row));
  assert.deepEqual(reasons(file({ changes: [change({ ends: "2034-12-31" }), change({ starts: "2035-01-01", "full from": "", to: 4 })] })), []);
});

test("a reading carries the limits of its lever, and a yes holds from its first day", () => {
  const vague = check(file({ changes: [change({ to: { low: 4, middle: 5, high: 5.5, reason: "x" } })] }), country);
  assert.ok(vague.ok);
  assert.deepEqual(vague.question.changes[0]!.reading, { low: 4, middle: 5, high: 5.5, reason: "x", min: 3, max: 10 });
  const yes = check(file({ changes: [change({ lever: "free_lunch", from: 0, to: 1, unit: "yes or no" })] }), country);
  assert.ok(yes.ok);
  assert.equal(yes.question.changes[0]!.fullFrom, "2030-08-01");
});

test("the order of the changes in the file does not matter", () => {
  const rows = [change(), change({ lever: "leaving_age", from: 16, to: 18 }), change({ lever: "free_lunch", from: 0, to: 1, unit: "yes or no" })];
  const [a, b] = [rows, rows.toReversed()].map((changes) => check(file({ changes }), country));
  assert.ok(a!.ok && b!.ok);
  assert.deepEqual(a!.question.changes, b!.question.changes);
});

const one = (more: File) => file({ changes: [change(more)] });
/** What is wrong, the rule that has to refuse it, words of the reason, and the file. */
const MISTAKES: readonly [string, Reason["rule"], RegExp, unknown][] = [
  ["not a file of fields", 1, /named fields/, ["x"]],
  ["a field is missing", 1, /missing "until"/, without(file(), "until")],
  ["an unknown field", 1, /unknown "engine"/, file({ engine: "0.1" })],
  ["a later version of the format", 1, /version 2/, file({ format: 2 })],
  ["an unknown place", 1, /"XX" is not a known place/, file({ place: "XX" })],
  ["a year after the last", 1, /to 2070, not 2090/, file({ until: 2090 })],
  ["a year that is over", 1, /from 2027/, file({ until: 2020 })],
  ["no change at all", 1, /at least one change/, file({ changes: [] })],
  ["a column is missing", 1, /missing "ends"/, file({ changes: [without(change(), "ends")] })],
  ["an unknown column", 1, /unknown "note"/, one({ note: "x" })],
  ["a number written as text", 1, /"from" needs a number/, one({ from: "6" })],
  ["no number at all", 1, /"to" needs a number/, one({ to: null })],
  ["a reading without its middle", 1, /reading: missing "middle"/, one({ to: { low: 4, high: 5, reason: "x" } })],
  ["a reading with the middle outside", 1, /lies between low and high/, one({ to: { low: 4, middle: 7, high: 5, reason: "x" } })],
  ["a reading from large to small", 1, /low is the smallest number/, one({ to: { low: 5.5, middle: 5, high: 4, reason: "x" } })],
  ["an answer that ends where the calculation starts", 1, /needs a year after 2027/,
    file({ until: 2027, changes: [change({ lever: "leaving_age", from: 16, to: 17, starts: "2027-01-01", "full from": "" })] })],
  ["two changes at the same time", 1, /overlap: 2030-08-01 to open/, file({ changes: [change(), change({ starts: "2040-01-01", "full from": "", to: 4 })] })],
  ["one ends on the day on which the next starts", 1, /overlap: 2030-08-01 to 2040-01-01 and from 2040-01-01/,
    file({ changes: [change({ ends: "2040-01-01" }), change({ starts: "2040-01-01", "full from": "", to: 4 })] })],
  ["an amount of money that does not say how it goes on", 1, /how the amount goes on/, one({ lever: "school_money", from: 100, to: 90, unit: "euros a year" })],
  ["years that go on with prices", 1, /for money only/, one({ moves: "with prices" })],
  ["an unknown lever", 2, /"shool_age" is not in the table/, one({ lever: "shool_age" })],
  ["another unit", 2, /the unit is "years", not "months"/, one({ unit: "months" })],
  ["a value outside the limits", 2, /50 is outside 3 to 10 years/, one({ to: 50 })],
  ["a reading that leaves the limits", 2, /1 is outside 3 to 10/, one({ to: { low: 1, middle: 5, high: 5, reason: "x" } })],
  ["nothing changes", 2, /are the same/, one({ to: 6 })],
  ["half a yes", 2, /0.5 is neither/, one({ lever: "free_lunch", from: 0, to: 0.5, unit: "yes or no" })],
  ["no rule at all where there has to be one", 2, /"none" is no value for it/, one({ lever: "leaving_age", from: 16, to: "none", "full from": "" })],
  ["a yes or no that is not there", 2, /"none" is no value for it/, one({ lever: "free_lunch", from: 0, to: "none", unit: "yes or no" })],
  ["something between yes and no", 2, /nothing to read/,
    one({ lever: "free_lunch", from: 0, to: { low: 0, middle: 0, high: 1, reason: "x" }, unit: "yes or no" })],
  ["half a year as a year", 2, /not a whole year/, one({ lever: "new_school_since", from: "none", to: 2027.5, unit: "year", "full from": "" })],
  ["a second change where only one fits", 3, /free_lunch only once/, file({ changes: ["2030-01-01", "2040-01-01"].map((starts, i) =>
    change({ lever: "free_lunch", from: 0, to: 1, unit: "yes or no", starts, "full from": "", ends: i ? "" : "2035-12-31" })) })],
  ["one thing changed in two ways", 3, /years_of_school and leaving_age set the same thing/,
    file({ changes: [change({ lever: "years_of_school", from: 10, to: 11 }), change({ lever: "leaving_age", from: 16, to: 18 })] })],
  ["a lever without a file in the calculator", 3, /cannot move this lever yet/, one({ lever: "teachers", from: 10, to: 20, unit: "people" })],
  ["a country without a calculator", 3, /no calculator for BB/, file({ place: "BB", changes: [change({ place: "BB" })] })],
  ["a rule of one region alone", 3, /cannot change a rule of AA-1 alone/, one({ place: "AA-1" })],
  ["money that moves in a way the calculator cannot follow", 3, /can only move this amount "with prices"/,
    one({ lever: "school_money", from: 100, to: 90, unit: "euros a year", moves: "with pay" })],
  ["a day that is none", 4, /"starts" is no day: "2030-02-30"/, one({ starts: "2030-02-30" })],
  ["a day written another way", 4, /"known" is no day: "25.12.2026"/, file({ known: "25.12.2026" })],
  ["the law of a later day", 4, /nobody could know/, file({ known: "2027-01-15" })],
  ["the law of a day that the calculator does not know", 4, /from 2025-07-01 to 2027-12-31, not of 2014-05-01/, file({ known: "2014-05-01" })],
  ["a start before the first year of the calculation", 4, /the calculation starts from 2027/,
    file({ known: "2026-01-01", changes: [change({ lever: "leaving_age", from: 16, to: 17, starts: "2026-08-01", "full from": "" })] })],
  ["a start after the last year of the answer", 4, /after the last year of the answer \(2060\)/, one({ starts: "2061-01-01", "full from": "" })],
  ["a source from the future", 4, /published on 2027-01, after the question was made/,
    file({ sources: { paper: { what: "Paper", published: "2027-01", url: "https://example.org/paper" } } })],
  ...["2026-", "2026-1", "2026-06-1"].map((published): [string, Reason["rule"], RegExp, unknown] => [`half a date: ${published}`, 4, /is no day, month or year/,
    file({ sources: { paper: { what: "Paper", published, url: "https://example.org/paper" } } })]),
  ["a start before the law is known", 4, /before the day of the law/, one({ starts: "2025-01-01" })],
  ["in full before the start", 4, /before it starts/, one({ "full from": "2029-01-01" })],
  ["an end before it holds in full", 4, /before it holds in full/, one({ ends: "2031-01-01" })],
  ["an end before the start", 4, /before it starts/, one({ ends: "2028-01-01" })],
  ["a rule that goes in steps", 4, /on one day/, one({ to: "none" })],
  ["a wrong picture of today", 5, /school_age is 6 on 2030-08-01 without this change, not 7/, one({ from: 7 })],
  ["what holds later is already another value", 5, /leaving_age is 17 on 2041-01-01/,
    one({ lever: "leaving_age", from: 16, to: 18, starts: "2041-01-01", "full from": "" })],
  ["values that contradict each other", 6, /school ends before four years/,
    file({ changes: [change({ to: 9 }), change({ lever: "leaving_age", from: 16, to: 12 })] })],
  ["a contradiction at one end of a reading", 6, /school ends before four years/,
    one({ lever: "leaving_age", from: 16, to: { low: 10, middle: 15, high: 15, reason: "x" } })],
  ["two readings that only contradict each other at opposite ends", 6, /school ends before four years/, file({ changes: [
    change({ to: { low: 5, middle: 6.5, high: 9, reason: "x" } }), change({ lever: "leaving_age", from: 16, to: { low: 12, middle: 15, high: 18, reason: "x" } }),
  ] })],
  ["no source", 7, /names no source/, one({ source: "" })],
  ["a source that is not there", 7, /no source "book"/, one({ source: "book" })],
  ["an assumption without a reason", 7, /needs its reason/, one({ source: "assumption: " })],
  ["a source without an address", 7, /has no address/, file({ sources: { paper: { what: "Paper", published: "2026", url: "paper.pdf" } } })],
];

for (const [what, rule, words, f] of MISTAKES) test(`refused by rule ${rule}: ${what}`, () => {
  const found = reasons(f);
  assert.ok(found.some((reason) => reason.rule === rule && words.test(reason.text)), JSON.stringify(found));
  // One mistake may break two rules at once, but it must not drag in others that have nothing to do with it.
  assert.ok(found.length <= 2, JSON.stringify(found));
});

test("all reasons come at once", () => {
  const found = reasons(file({ format: 3, until: 1999, changes: [change({ unit: "months", source: "" }), change({ lever: "x", starts: "soon" })] }));
  assert.deepEqual([...new Set(found.map(({ rule }) => rule))].sort(), [1, 2, 4, 7]);
  assert.ok(found.length >= 6);
});

test("days, tables and levers are read as written", () => {
  for (const day of ["2028-02-29", "2026-12-31"]) assert.ok(isDay(day), day);
  for (const day of ["2026-02-29", "2100-02-29", "2026-13-01", "2026-00-10", "2026-1-1", 20260101, undefined]) assert.ok(!isDay(day), String(day));
  assert.deepEqual(readTable('a,b,c\n1,"x, ""y""",\n,,3'), [{ a: "1", b: 'x, "y"', c: "" }, { a: "", b: "", c: "3" }]);
  assert.throws(() => readLevers("lever,unit,min,max\na,years,0,1", "lever,unit,min,max\na,years,0,2"), /two tables/);
  assert.throws(() => readLevers("lever,unit,min,max\na,years,3,1"), /limits/);
});
