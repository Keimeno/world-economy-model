import assert from "node:assert/strict";
import { test } from "node:test";
import { bySex, OLDEST, sum, type Ages } from "./history.ts";
import { deathRates, lifeExpectancy, project, type Path } from "./project.ts";
import type { People } from "./types.ts";

const ages = (n: (age: number) => number): Ages => Float64Array.from({ length: OLDEST + 1 }, (_, age) => n(age));
const near = (a: number, b: number) => assert.ok(Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b)), `${a} is not ${b}`);

/** Nobody dies, moves or is born, unless a test says so. */
const still: Path = {
  longevity: { year: 2000, rates: bySex(() => ages(() => 0)), fall: bySex(() => ages(() => 0)), drift: 0 },
  births: { year: 2000, perWoman: 0, drift: 0, alive: { men: 0.51, women: 0.49 } },
  migration: bySex(() => ages(() => 0)),
};
const start: People = { place: "X", from: 2000, men: [ages((age) => 1000 + age)], women: [ages((age) => 2000 + age)] };

test("without deaths, births and moves everybody just gets older", () => {
  const { from, men, women } = project(start, still, 2003);
  assert.deepEqual([from, men.length, women.length], [2000, 4, 4]);
  assert.equal(men[3]![2], 0);
  assert.equal(men[3]![40], 1037);
  near(men[3]![OLDEST]!, 1097 + 1098 + 1099 + 1100);
  near(sum(women[3]!), sum(start.women[0]!));
});

test("the people of next year are those of this year minus deaths plus births and moves", () => {
  const rate = 0.02, path: Path = {
    longevity: { ...still.longevity, rates: bySex(() => ages(() => rate)) },
    births: { ...still.births, perWoman: 1.5 },
    migration: { men: ages((age) => (age === 30 ? 50 : 0)), women: ages((age) => (age === 31 ? -20 : 0)) },
  };
  const { men, women } = project(start, path, 2001), stay = Math.exp(-rate);
  near(sum(men[1]!, 1), sum(start.men[0]!) * stay + 50);
  near(sum(women[1]!, 1), sum(start.women[0]!) * stay - 20);
  const births = (1.5 * (sum(start.women[0]!, 20, 40) + sum(women[1]!, 20, 40))) / 2 / 20;
  near(men[1]![0]!, births * 0.51);
  near(women[1]![0]!, births * 0.49);
});

test("more people leave than there are: nobody, not fewer", () => {
  const { men } = project(start, { ...still, migration: bySex(() => ages(() => -5000)) }, 2005);
  assert.ok(men[5]!.every((n) => n === 0));
});

test("death rates fall by their share every year, and a drift grows with the square root of time", () => {
  const longevity = { year: 2000, rates: bySex(() => ages(() => 0.1)), fall: bySex(() => ages((age) => (age < 90 ? 0.02 : 0.01))), drift: 0 };
  near(deathRates({ ...still, longevity }, 2000).men[50]!, 0.1);
  near(deathRates({ ...still, longevity }, 2010).men[50]!, 0.1 * Math.exp(-0.2));
  near(deathRates({ ...still, longevity }, 2010).men[95]!, 0.1 * Math.exp(-0.1));
  near(deathRates({ ...still, longevity: { ...longevity, drift: 0.03 } }, 2009).men[50]!, 0.1 * Math.exp(0.09 - 0.18));
});

test("it goes on from the last year it is given", () => {
  const twice = project(project(start, still, 2002), still, 2004);
  assert.equal(twice.from, 2002);
  assert.deepEqual(twice.men.at(-1), project(start, still, 2004).men.at(-1));
});

test("a path may differ from year to year", () => {
  const moves = (year: number): Path => ({ ...still, migration: bySex(() => ages((age) => (age === 30 ? year - 2000 : 0))) });
  const { men } = project(start, moves, 2003);
  assert.equal(sum(men[3]!), sum(start.men[0]!) + 0 + 1 + 2);
});

test("life expectancy: with the same death rate at every age it is one over that rate, at any age", () => {
  const rates = ages(() => 0.02);
  near(lifeExpectancy(rates), 50);
  near(lifeExpectancy(rates, 65), 50);
});
