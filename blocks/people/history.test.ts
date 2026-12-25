import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { OLDEST, readHistory, sum, type PlaceFile } from "./history.ts";

const folder = new URL("../../data/facts/people/", import.meta.url);
const read = (name: string): PlaceFile => JSON.parse(readFileSync(new URL(name, folder), "utf8"));

test("every file is read, and spreading the open age groups loses nobody", () => {
  const names = readdirSync(folder).filter((name) => name.endsWith(".json"));
  assert.equal(names.length, 49);
  for (const file of names.map(read)) {
    const { people, deaths } = readHistory(file);
    for (const [year, { men, women }] of people) {
      assert.equal(men.length, OLDEST + 1);
      assert.ok([...men, ...women].every((n) => n >= 0), `${file.place} ${year} has fewer than no people`);
      assert.ok(Math.abs(sum(men) - sum(file.population.men[year]!)) < 0.01, `${file.place} ${year}`);
    }
    for (const [year, { men, women }] of deaths) {
      const all = file.totals.deaths[year] ?? sum(file.deaths.men[year]!) + sum(file.deaths.women[year]!);
      assert.ok(Math.abs(sum(men) + sum(women) - all) < 0.01, `${file.place}: deaths of ${year}`);
    }
  }
});

test("single ages of an open group come close to the real ones", () => {
  const file = read("NL.json"), year = 2015, real = file.population.women[year]!;
  assert.equal(real.length, OLDEST + 1);
  const cut = [...real.slice(0, 85), sum(real, 85)];
  const { people } = readHistory({ ...file, population: { men: { [year]: file.population.men[year]! }, women: { [year]: cut } } });
  const spread = people.get(year)!.women;
  for (const from of [85, 90]) assert.ok(Math.abs(sum(spread, from, from + 5) / sum(real, from, from + 5) - 1) < 0.05, `ages from ${from}`);
  assert.ok(Math.abs(sum(spread, 95) / sum(real, 95) - 1) < 0.15);
});
