// Scores the block on past years. The tables in README.md are compared with the result, so they cannot be out of date.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { projectWithRanges } from "../../blocks/people/ranges.ts";
import { points } from "../../blocks/pensioners/points.ts";
import { extraVolume, lawAt, loadWorld, profileAt, realPeople } from "./pensioners.ts";
import { casesOf, type Case, type View } from "./pensioners-replay.ts";

const world = loadWorld(), readme = readFileSync(new URL("../../blocks/pensioners/README.md", import.meta.url), "utf8");
/** Starting years from 2015 on are locked (BUILD.md) and not scored here. */
const STARTS = Array.from({ length: 10 }, (_, i) => 2005 + i), AHEAD = [1, 3, 5, 10];
const VIEWS: readonly { readonly name: string; readonly view: View }[] = [
  { name: "Real people, later laws handed in", view: { people: "real", laws: "all" } },
  { name: "People forecast then, later laws handed in", view: { people: "forecast", laws: "all" } },
  { name: "Only what was known then", view: { people: "forecast", laws: "known then" } },
];

const percent = (n: number, digits = 1) => `${(100 * n).toFixed(digits).replace(/^-(0\.0*)$/, "$1")}%`;
const table = (head: readonly string[], rows: readonly (readonly (string | number)[])[]) =>
  [head, head.map(() => "---"), ...rows].map((cells) => `| ${cells.join(" | ")} |`).join("\n");
const inReadme = (text: string) => { if (!readme.includes(text)) assert.fail(`README.md needs this table:\n${text}`); };
const mean = (values: readonly number[]) => values.reduce((a, b) => a + b, 0) / values.length;

const scored = VIEWS.map(({ name, view }) => ({ name, cases: STARTS.flatMap((start) => casesOf(world, start, AHEAD, view)) }));
const miss = (some: readonly Case[], kind: "own" | "simple") => mean(some.map((c) => Math.abs(c[kind] / c.came - 1)));
const lean = (some: readonly Case[], kind: "own" | "simple") => mean(some.map((c) => c[kind] / c.came - 1));

/** Low and high ends of the 80% range, the two surprises drawn separately or moving together. */
function range(at: Case["at"], together: boolean): { low: number; high: number } {
  const away = (z: number) => {
    const alone = [at({ startAge: z }), at({ pointsPerPerson: z })].map((v) => Math.log(v / at({})));
    return together ? Math.log(at({ startAge: z, pointsPerPerson: z }) / at({})) : z * Math.hypot(...alone);
  };
  return { low: at({}) * Math.exp(away(-1)), high: at({}) * Math.exp(away(1)) };
}
const held = (some: readonly Case[], together: boolean) => mean(some.map((c) => {
  const { low, high } = range(c.at, together);
  return c.came >= low && c.came <= high ? 1 : 0;
}));

test("one start in 2005, real people and laws: the index follows the official one", () => {
  const cases = casesOf(world, 2005, Array.from({ length: 20 }, (_, i) => i + 1), VIEWS[0]!.view);
  const growth = (kind: "came" | "own" | "simple", i: number) => cases[i]![kind] / (i ? cases[i - 1]![kind] : 1) - 1;
  inReadme(table(["Year", "Official", "This block", "of it by law", "Simple rule", "Gap so far", "Simple rule"], cases.map((c, i) => [
    c.start + c.ahead, percent(growth("came", i)), percent(growth("own", i)),
    percent(extraVolume(world, c.start + c.ahead, Infinity)), percent(growth("simple", i)),
    percent(c.own / c.came - 1), percent(c.simple / c.came - 1)])));
  cases.forEach((c, i) => assert.ok(Math.abs(growth("own", i) - growth("came", i)) < 0.0125, `${c.start + c.ahead}`));
  assert.ok(Math.abs(cases.at(-1)!.own / cases.at(-1)!.came - 1) < 0.07);
});

test("later laws handed in means the later retirement age too", () => {
  const people = realPeople(world.history, 2005, 2026), profile = profileAt(world, 2004);
  const [own] = casesOf(world, 2005, [20], VIEWS[0]!.view), later = points(people, profile, lawAt(world, 2007, Infinity), 2005)[20]!;
  assert.equal(own!.own, later);
  assert.ok(points(people, profile, lawAt(world, 2005, Infinity), 2005)[20]! > later * 1.02);
});

test("years in which the official volume jumps are years of a new law", () => {
  const years = Array.from({ length: 20 }, (_, i) => 2006 + i), jump = (year: number) => world.official.get(year)! / world.official.get(year - 1)! - 1;
  assert.deepEqual(years.filter((year) => jump(year) > 0.015), [2014, 2015, 2019]);
  assert.deepEqual(years.filter((year) => extraVolume(world, year, Infinity) > 0.01), [2014, 2015, 2019]);
});

test("forecasts of 2005 to 2014 beat the simple rule", () => {
  const head = ["What was given", "Years ahead", "Miss", "Simple rule", "Too high by", "Simple rule"];
  inReadme(table(head, scored.flatMap(({ name, cases }) => AHEAD.map((ahead) => {
    const some = cases.filter((c) => c.ahead === ahead);
    return [name, ahead, percent(miss(some, "own")), percent(miss(some, "simple")), percent(lean(some, "own")), percent(lean(some, "simple"))];
  }))));
  for (const { name, cases } of scored) for (const ahead of AHEAD) {
    const some = cases.filter((c) => c.ahead === ahead);
    assert.ok(miss(some, "own") < miss(some, "simple"), `${name}, ${ahead}`);
  }
});

test("every starting year, only what was known then", () => {
  const { cases } = scored[2]!;
  inReadme(table(["Start", ...AHEAD.flatMap((a) => [`${a} ahead`, "simple"])], STARTS.map((start) => [start, ...AHEAD.flatMap((ahead) => {
    const c = cases.find((x) => x.start === start && x.ahead === ahead)!;
    return [percent(c.own / c.came - 1), percent(c.simple / c.came - 1)];
  })])));
});

test("the ranges hold about 80% where only this block can be wrong", () => {
  const { cases } = scored[0]!;
  inReadme(table(["Years ahead", "Held", "Held, together", "Width to one side"], AHEAD.map((ahead) => {
    const some = cases.filter((c) => c.ahead === ahead);
    return [ahead, percent(held(some, false), 0), percent(held(some, true), 0), percent(mean(some.map((c) => range(c.at, false).high / c.own - 1)))];
  })));
  assert.ok(held(cases, false) >= 0.7);
});

test("what today's figures give for the years ahead", () => {
  const people = projectWithRanges(world.history, 2025, 2046).middle, profile = profileAt(world, 2025), law = lawAt(world, 2025);
  const rows = [5, 10, 15, 20].map((ahead) => {
    const at: Case["at"] = (position) => points(people, profile, law, 2025, position)[ahead]!;
    const apart = range(at, false), together = range(at, true);
    const ends = ({ low, high }: typeof apart) => `${low.toFixed(3)} to ${high.toFixed(3)}`;
    return [2025 + ahead, at({}).toFixed(3), ends(apart), ends(together)];
  });
  inReadme(table(["Year", "Index, 2025 = 1", "80% range, separately", "80% range, together"], rows));
});
