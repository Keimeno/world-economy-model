import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { sum } from "../blocks/people/history.ts";
import { learn } from "../blocks/people/learn.ts";
import { groupOf } from "../blocks/work/history.ts";
import { rates } from "../blocks/work/rates.ts";
import { forecast, openSources, startAt } from "../cases/de/forecast.ts";
import { office, withOfficeAssumptions } from "../cases/de/people.ts";
import { profileAt } from "../cases/de/pensioners.ts";
import { history as workSeen, payOf } from "../cases/de/work.ts";
import { END, longRun, MIDDLE, peopleOf, SCENARIOS, START, table, type Row, type Scenario } from "./long-run.ts";

const sources = openSources();
const near = (a: number, b: number, limit: number, what: string) => assert.ok(Math.abs(a - b) <= limit, `${what}: ${a} and ${b}`);
const at = (rows: readonly Row[], year: number): Row => rows[year - START]!;
const middle = longRun(sources), last = at(middle, END);
const run = (name: string): Row => at(longRun(sources, SCENARIOS[name]!), END);

test("until 2040 our own path is the tested forecast of the report of 2026", () => {
  const long = longRun(sources, { migration: "ours" });
  const short = forecast(startAt(START, sources), { pay: "report", contributors: "ours", points: "ours" });
  assert.equal(short.at(-1)!.year, 2040);
  // Births and life expectancy are the office's here and our own there.
  for (const { year, accounts, level } of short) {
    near(at(long, year).rate, accounts.rate, 0.002, `rate ${year}`);
    near(at(long, year).level, level, 0.001, `level ${year}`);
  }
});

test("people: the middle is the office's calculation, and all three variants of migration come close to its printed results", () => {
  const same = withOfficeAssumptions(2, START, END + 1, sources.world.history), ours = peopleOf(sources, MIDDLE);
  ours.women.forEach((row, i) => near(sum(row), sum(same.women[i]!), 100, `women, row ${i}`));
  // We start from the count a year later. The largest gap: 1.7% more people of 20 to 66 in 2070 with high migration.
  const share = (migration: 1 | 2 | 3, group: "20-66" | "67+", from: number, to?: number) => {
    const { men, women } = peopleOf(sources, { ...MIDDLE, migration });
    return (sum(men.at(-1)!, from, to) + sum(women.at(-1)!, from, to)) / office(migration, END, "people", group);
  };
  for (const migration of [1, 2, 3] as const) {
    near(share(migration, "67+", 67), 1, 0.02, `67 and older, variant ${migration}`);
    near(share(migration, "20-66", 20, 67), 1, 0.02, `20 to 66, variant ${migration}`);
  }
});

test("our own path has 497,000 people more coming than leaving, every year", () => {
  const { migration } = learn(sources.world.history, START).middle;
  near(sum(migration.men) + sum(migration.women), 497_000, 500, "net migration");
});

test("the level is guaranteed until 2031 and falls afterwards", () => {
  for (const { year, level } of middle.filter((row) => row.year <= 2031)) assert.ok(level >= 0.4799, `${year}: ${level}`);
  assert.ok(at(middle, 2032).level < 0.48 && last.level < at(middle, 2040).level);
});

test("growth of pay hardly matters: one point more or less for 40 years moves rate and level by less than half a point", () => {
  for (const name of ["Pay grows 2% from 2031 on", "Pay grows 4% from 2031 on"]) {
    near(run(name).rate, last.rate, 0.005, `rate, ${name}`);
    near(run(name).level, last.level, 0.005, `level, ${name}`);
  }
});

test("more migration, more work and shorter lives make it lighter, the opposite heavier", () => {
  const [good, bad] = [run("All three good for the pension system"), run("All three bad for it")];
  assert.ok(good.rate < last.rate && last.rate < bad.rate);
  assert.ok(good.level > last.level && last.level > bad.level);
  assert.ok(good.perOlder > last.perOlder && last.perOlder > bad.perOlder);
});

test("no drift: points per person rise from birth year 1980 to 2003 about as fast as what these people earn at work in the block work", () => {
  const { law } = startAt(START, sources).input, pay = payOf(2003), ahead = rates(workSeen, START - 1, law.retirementAge).middle;
  const profile = profileAt(sources.world, START - 1);
  const shareOf = (sex: "men" | "women", age: number, year: number) =>
    (year < START ? workSeen.shares.get(year)![sex][groupOf(age)]! : ahead(year)[sex][age]!);
  const earned = (born: number) => (["men", "women"] as const).reduce((all, sex) =>
    all + sum(Array.from({ length: 55 }, (_, i) => shareOf(sex, 19 + i, born + 19 + i) * pay[sex][19 + i]!)), 0);
  const paid = (born: number) => (["men", "women"] as const).reduce((all, sex) => {
    const { from, byBirthYear, growth } = profile.old[sex];
    return all + byBirthYear.at(-1)! * (1 + growth) ** (born - from - byBirthYear.length + 1);
  }, 0);
  near(paid(2003) / paid(1980), earned(2003) / earned(1980), 0.02, "growth over 23 birth years");
});

test("LONG-RUN.md shows this table", () => {
  assert.ok(readFileSync(new URL("LONG-RUN.md", import.meta.url), "utf8").includes(table(sources)));
});

test("the prediction quotes the middle of this view next to its own numbers", () => {
  const percent = (year: number, item: "rate" | "level") => `${(100 * at(middle, year)[item]).toFixed(1)}%`, rate = (year: number) => percent(year, "rate");
  const text = readFileSync(new URL("../predictions/de-pensions/README.md", import.meta.url), "utf8").replace(/\s+/g, " ");
  assert.ok(text.includes(`${rate(2028)} in 2028, ${rate(2030)} in 2030, ${rate(2035)} in 2035 and ${rate(2040)} in 2040`));
  assert.ok(text.includes(`${percent(2035, "level")} in 2035 and ${percent(2040, "level")} in 2040`));
});

test("a scenario changes only what it names", () => {
  const names: readonly (keyof Scenario)[] = ["migration", "lives", "workTrendKept", "payGrowth", "pointsGrow"];
  for (const changes of Object.values(SCENARIOS)) assert.ok(Object.keys(changes).every((name) => names.some((n) => n === name)));
  assert.deepEqual(longRun(sources, SCENARIOS["Middle"]!), longRun(sources, MIDDLE));
});
