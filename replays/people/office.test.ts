// The comparison with the statistics office's old forecasts. The tables and the choice in OFFICE.md are compared with a fresh run.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { peopleIn, sum, type History } from "../../blocks/people/history.ts";
import { projectWithRanges } from "../../blocks/people/ranges.ts";
import { AHEAD, beside, cases, choose, EDITIONS, history, MIDDLE, MIGRATION, movedIn, of, officeMigration, officePeople, OLDER, ourMigration, ourPeople,
  perEdition, printed, startOf, tables, type Case, type Three, WORKING, yearsShared } from "./office.ts";

const page = readFileSync(new URL("OFFICE.md", import.meta.url), "utf8");
const near = (a: number, b: number, share: number) => assert.ok(Math.abs(a / b - 1) < share, `${a} and ${b}`);

test("both sides are compared on the same day: the people an edition starts from are those we count one day later", () => {
  for (const edition of EDITIONS) {
    const start = startOf(edition), { men, women } = peopleIn(history, start), limit = edition === "9" ? 60 : 65;
    const ours = (from: number, to: number) => sum(men[0]!, from, to) + sum(women[0]!, from, to);
    // The 14th prints an average of the year 2018 instead of the last day.
    const share = edition === "14" ? 0.006 : 0.0002;
    near(officePeople(edition, start - 1, 20, limit - 1)!, ours(20, limit), share);
    near(officePeople(edition, start - 1, limit, Infinity)!, ours(limit, 101), share);
  }
});

test("our forecast uses nothing after the 1 January it starts from", () => {
  for (const edition of EDITIONS) {
    const start = startOf(edition), until = <T>(rows: ReadonlyMap<number, T>, last: number) => new Map([...rows].filter(([year]) => year <= last));
    const known: History = { ...history, people: until(history.people, start), deaths: until(history.deaths, start - 1),
      births: until(history.births, start - 1), moves: until(history.moves, start - 1), breaks: new Set([...history.breaks].filter((year) => year <= start)) };
    const { men, women } = projectWithRanges(known, start, start + 20).middle;
    near(ourPeople(edition, 20, WORKING), sum(men[20]!, 20, 65) + sum(women[20]!, 20, 65), 1e-12);
    near(ourMigration(history, start), ourMigration(known, start), 1e-12);
  }
});

test("five-year groups add up to the wide groups the office prints itself", () => {
  // Printed in the article on the 10th edition, PDF page 8, and in the tables of the 12th, sheet AQ, average of 1-W1 and 1-W2.
  assert.equal(officePeople("10", 2010, 20, 64), 50_953_300);
  assert.equal(officePeople("10", 2010, 65, Infinity), 16_588_700);
  const wide = printed.filter((p) => p.figure === "people" && p.sex === "all" && ((p.from === 20 && p.to === 64) || (p.from === 65 && p.to === Infinity)));
  let compared = 0;
  for (const { edition, variant, year, from, to, persons } of wide.filter((p) => MIDDLE[p.edition]!.includes(p.variant))) {
    const parts = printed.filter((p) => p.edition === edition && p.variant === variant && p.year === year && p.sex === "all" && p.figure === "people"
      && p.from >= from && p.to <= to && (p.to === p.from + 4 || (p.to === Infinity && p.from >= 90)));
    if (parts.length === 0) continue;
    compared += 1;
    assert.ok(Math.abs(sum(parts.map((p) => p.persons)) - persons) <= 12_000, `${edition} ${variant} ${year} ${from}`);
  }
  assert.ok(compared > 50);
});

test("every edition has every distance that is printed and counted, and no other", () => {
  const ahead = (edition: string, quantity: string) => of(quantity).filter((c) => c.edition === edition).map((c) => c.ahead);
  for (const edition of EDITIONS) {
    const counted = AHEAD.filter((years) => startOf(edition) + years <= 2026);
    assert.deepEqual(ahead(edition, MIGRATION), counted);
    for (const { name } of [WORKING, OLDER]) assert.deepEqual(ahead(edition, name), edition === "9" ? [] : counted);
  }
  assert.deepEqual(beside.map((c) => `${c.edition} ${c.ahead}`), ["9 13", "9 13", "9 23", "9 23", "15 4", "15 4", "15 4"]);
});

test("averages of net migration cover the same years for all; only 1999 and 2002 are missing", () => {
  const missing = EDITIONS.flatMap((edition) => Array.from({ length: 2025 - startOf(edition) }, (_, i) => startOf(edition) + i)
    .filter((year) => year < startOf(edition) + 20 && officeMigration(edition, year) === undefined).map((year) => `${edition}: ${year}`));
  assert.deepEqual(missing, ["9: 1999", "10: 2002"]);
  const five = of(MIGRATION).find((c) => c.edition === "10" && c.ahead === 5)!;
  assert.equal(five.came, sum([2003, 2004, 2005, 2006].map(movedIn)) / 4);
  assert.throws(() => movedIn(2026));
});

test("the rule: every edition counts once, and a lead below 5% goes to the average of both", () => {
  const made = (edition: string, ours: number, office: number, both: number): Case => {
    const counted: Three = { ours, office, both };
    return { edition, quantity: "", start: 0, ahead: 5, forecast: counted, came: 1, cameSpread: 1, miss: { counted, spread: counted, sameBase: counted } };
  };
  // Signs do not matter, and three cases of one edition weigh as much as one of the other.
  const three = [made("a", 1, -3, 2), made("a", -1, 3, 2), made("a", 1, 3, 2), made("b", 5, 1, 3)];
  assert.deepEqual(choose(three).misses, { ours: 3, office: 2, both: 2.5 });
  assert.equal(choose(three).chosen, "office");
  assert.equal(choose([made("a", 0.96, 2, 1)]).chosen, "both");
  assert.equal(choose([made("a", 0.94, 2, 1)]).chosen, "ours");
  assert.equal(choose([made("a", 2, 2, 1)]).chosen, "both");
  assert.equal(perEdition(three).size, 2);
});

test("the choice, and every table, stand in OFFICE.md", () => {
  assert.deepEqual([WORKING.name, OLDER.name, MIGRATION].map((quantity) => choose(of(quantity)).chosen), ["both", "office", "both"]);
  for (const table of tables()) assert.ok(page.includes(table), `not in OFFICE.md:\n${table}`);
  assert.deepEqual(yearsShared(), { years: 28, sum: 100, single: 4 });
  assert.equal(cases.length, 16 + 16 + 20);
});
