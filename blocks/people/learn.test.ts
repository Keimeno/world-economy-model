import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { bySex, OLDEST, peopleIn, readHistory, sum, type Ages, type BySex, type History } from "./history.ts";
import { learn, pathAt, SETTINGS } from "./learn.ts";
import { project, survivors, type Path } from "./project.ts";
import { projectWithRanges } from "./ranges.ts";

const germany = readHistory(JSON.parse(readFileSync(new URL("../../data/facts/people/DE.json", import.meta.url), "utf8")));

const FALL = 0.01, BABIES = 10_000;
const ages = (n: (age: number) => number): Ages => Float64Array.from({ length: OLDEST + 1 }, (_, age) => n(age));

/** A made-up place: death rates fall by the same share every year, 100 men and 100 women aged 30 come every year, births stay the same. */
function madeUp(breaks: readonly number[] = []): History {
  const people = new Map<number, BySex<Ages>>(), deaths = new Map<number, BySex<Ages>>(), births = new Map<number, number>();
  people.set(1960, bySex(() => ages((age) => BABIES / 2 * Math.exp(-0.0001 * Math.exp(0.09 * age)))));
  for (let year = 1960; year < 2000; year += 1) {
    const rates = ages((age) => 0.0001 * Math.exp(0.09 * age - FALL * (year - 1960))), now = people.get(year)!;
    const next = bySex((sex) => {
      const row = survivors(now[sex], rates);
      row[30]! += 100;
      row[0] = BABIES / 2;
      // A census finds a tenth fewer people than the old count.
      return breaks.includes(year + 1) ? row.map((n) => n * 0.9) : row;
    });
    people.set(year + 1, next);
    births.set(year, BABIES);
    deaths.set(year, bySex((sex) => rates.map((rate, age) => (rate * (now[sex][age]! + next[sex][age]!)) / 2)));
  }
  return { place: "X", people, deaths, births, moves: new Map(), breaks: new Set(breaks) };
}

test("it finds what was built into a made-up place", () => {
  const { middle } = learn(madeUp(), 2000);
  const expected = SETTINGS.ownFall * FALL + (1 - SETTINGS.ownFall) * SETTINGS.usualFall;
  for (const sex of ["men", "women"] as const) {
    assert.ok(Math.abs(middle.longevity.fall[sex][70]! - expected) < 0.0002);
    assert.ok(Math.abs(middle.migration[sex][30]! - 100) < 1);
    assert.ok(Math.abs(middle.migration[sex][50]!) < 1);
    assert.ok(Math.abs(middle.births.alive[sex] - 0.5) < 1e-9);
  }
});

test("a census that finds fewer people is not taken for people who left", () => {
  const { middle } = learn(madeUp([1990]), 2000);
  assert.ok(Math.abs(sum(middle.migration.men) - 100) < 1);
  assert.ok(sum(learn({ ...madeUp([1990]), breaks: new Set() }, 2000).middle.migration.men) < -500);
});

test("nothing after the last known day is used", () => {
  const knownUntil = 2005, before = <T>(all: ReadonlyMap<number, T>, last: number) => new Map([...all].filter(([year]) => year <= last));
  const past: History = {
    ...germany,
    people: before(germany.people, knownUntil),
    deaths: before(germany.deaths, knownUntil - 1),
    births: before(germany.births, knownUntil - 1),
    moves: before(germany.moves, knownUntil - 1),
    breaks: new Set([...germany.breaks].filter((year) => year <= knownUntil)),
  };
  assert.deepEqual(learn(germany, knownUntil), learn(past, knownUntil));
  assert.deepEqual(projectWithRanges(germany, knownUntil, 2020).middle, projectWithRanges(past, knownUntil, 2020).middle);
});

test("low has shorter lives, fewer births and less migration than high", () => {
  const outlook = learn(germany, 2005), [low, high] = [-1, 1].map((z) => pathAt(outlook, { longevity: z, births: z, migration: z })) as [Path, Path];
  assert.ok(low.longevity.drift > 0 && high.longevity.drift < 0);
  assert.ok(low.births.drift < 0 && high.births.drift > 0);
  assert.ok(sum(low.migration.men) < sum(outlook.middle.migration.men) && sum(outlook.middle.migration.men) < sum(high.migration.men));
});

test("with the migration that the Federal Statistical Office assumes, there are as many people of working age as in its forecast", () => {
  const { middle } = learn(germany, 2025), { migration } = middle, net = sum(migration.men) + sum(migration.women);
  /** Aged 20 to 66 at the end of `last`, in millions, if net migration goes from `first` in 2025 to `later` in 2030 and stays there. */
  const working = (first: number, later: number, last: number) => {
    let now = peopleIn(germany, 2025);
    for (let year = 2025; year <= last; year += 1) {
      const share = (first + (later - first) * Math.min(1, (year - 2025) / 5)) / net;
      const next = project(now, { ...middle, migration: bySex((sex) => migration[sex].map((n) => n * share)) }, year + 1);
      now = { ...next, from: year + 1, men: next.men.slice(1), women: next.women.slice(1) };
    }
    return (sum(now.men[0]!, 20, 67) + sum(now.women[0]!, 20, 67)) / 1e6;
  };
  // 16th coordinated projection, statement of 11 December 2025, pages 10 and 17: variants 3, 1 and 2.
  for (const [first, later, last, official] of [[300_000, 350_000, 2040, 48.0], [150_000, 150_000, 2040, 45.4], [225_000, 250_000, 2045, 46.5]] as const) {
    assert.ok(Math.abs(working(first, later, last) / official - 1) < 0.01, `${later}: ${working(first, later, last)}`);
  }
});

test("too short a past is refused", () => assert.throws(() => learn(germany, 1965), /fewer than 10 years/));
