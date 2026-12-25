import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { peopleIn, sum } from "../../blocks/people/history.ts";
import { deathRates, lifeExpectancy } from "../../blocks/people/project.ts";
import { readPeople } from "./facts.ts";
import { AGE_GROUPS, assumed, atYearEnd, forecast, newest, office, officePath, withOfficeAssumptions, type AgeGroup, type Variant } from "./people.ts";

const history = readPeople(), readme = readFileSync(new URL("../../blocks/people/README.md", import.meta.url), "utf8");
const groups = Object.keys(AGE_GROUPS) as AgeGroup[], VARIANTS: readonly Variant[] = [1, 2, 3];
const near = (ours: number, theirs: number, share: number, what: string) => assert.ok(Math.abs(ours / theirs - 1) < share, `${what}: ${ours}, not ${theirs}`);

test("the newest start is 1 January 2026 and fits births, deaths and moves of 2025", () => {
  assert.equal(newest(history), 2026);
  const { totals, births } = JSON.parse(readFileSync(new URL("../../data/facts/people/DE.json", import.meta.url), "utf8"));
  const all = (year: number) => sum(history.people.get(year)!.men) + sum(history.people.get(year)!.women);
  assert.equal(all(2026), totals.population[2026]);
  assert.equal(all(2026) - all(2025), births[2025] - totals.deaths[2025] + totals.netMigration[2025]);
  const { men, women } = history.deaths.get(2025)!;
  near(sum(men) + sum(women), totals.deaths[2025], 1e-9, "deaths by age");
});

test("a forecast starts where it is told to, by default today, and goes 20 years", () => {
  assert.equal(forecast().middle.from, 2026);
  const { middle } = forecast(2005, { history });
  assert.deepEqual([middle.from, middle.men.length, middle.men[0]], [2005, 21, peopleIn(history, 2005).men[0]]);
  assert.equal(forecast(2005, { history, to: 2010 }).middle.men.length, 6);
});

test("the office's life expectancy comes out at both ends", () => {
  const path = officePath(history)(2025);
  for (const sex of ["men", "women"] as const) for (const age of [0, 65]) {
    const at = (year: number) => lifeExpectancy(deathRates(path, year)[sex], age), figure = `life expectancy at ${age}`;
    assert.ok(Math.abs(at(2024) - assumed(figure, sex, "Lk", 2024)) < 0.06, `${figure}, ${sex}: ${at(2024)}`);
    assert.ok(Math.abs(at(2070) - assumed(figure, sex, "L2", 2070)) < 0.001, `${figure}, ${sex}: ${at(2070)}`);
  }
});

test("net migration is what the office assumes, year by year and by sex", () => {
  for (const variant of VARIANTS) for (const year of [2025, 2027, 2030, 2070]) for (const sex of ["men", "women"] as const) {
    assert.ok(Math.abs(sum(officePath(history, variant)(year).migration[sex]) - office(variant, year, "migration", sex)) < 51, `${variant}, ${year}`);
  }
});

test("with the office's assumptions this calculator gives the office's results", () => {
  for (const variant of VARIANTS) {
    const people = withOfficeAssumptions(variant, 2025, 2071, history);
    for (let year = 2025; year <= 2070; year += 1) {
      for (const group of groups) {
        near(atYearEnd(people, year, group), office(variant, year, "people", group), group === "all" ? 0.01 : 0.02, `${variant}, ${year}, ${group}`);
      }
      const babies = office(variant, year, "births", "men") + office(variant, year, "births", "women"), i = year + 1 - people.from;
      near(people.men[i]![0]! + people.women[i]![0]!, babies, 0.03, `${variant}, babies of ${year}`);
    }
  }
});

test("the office's assumptions are refused for replays of earlier years", () => {
  assert.throws(() => withOfficeAssumptions(2, 2024, 2030, history), /not known on 1 January 2024/);
  assert.throws(() => assumed("net migration", "all", "W2", 2024), /no assumption/);
});

test("Germany from 2026 on, next to the office", () => {
  const ours = forecast(2026, { to: 2071, history }).middle, theirs = withOfficeAssumptions(2, 2026, 2071, history);
  const millions = (n: number) => (n / 1e6).toFixed(1), shown: readonly AgeGroup[] = ["all", "0-19", "20-64", "65+", "80+"];
  const rows = [2030, 2040, 2050, 2060, 2070].flatMap((year) => shown.map((group) => {
    const [low, middle, high] = VARIANTS.map((variant) => millions(office(variant, year, "people", group)));
    return [year, group, millions(atYearEnd(ours, year, group)), millions(atYearEnd(theirs, year, group)), middle, `${low} to ${high}`];
  }));
  const head = ["31 December", "Age", "Our forecast", "Office's assumptions, our calculator", "Office, variant 2", "Variants 1 and 3"];
  const text = [head, head.map(() => "---"), ...rows].map((cells) => `| ${cells.join(" | ")} |`).join("\n");
  assert.ok(readme.includes(text), `blocks/people/README.md should hold this table:\n${text}\n`);
});
