import assert from "node:assert/strict";
import { test } from "node:test";
import { bySex, peopleIn, sum, type History } from "../../blocks/people/history.ts";
import { learn } from "../../blocks/people/learn.ts";
import { birthsPerWoman, deathRates, lifeExpectancy, mothers, survivors } from "../../blocks/people/project.ts";
import { projectWithRanges } from "../../blocks/people/ranges.ts";
import { forecast, openSources, startAt } from "./forecast.ts";
import { editionKnownOn, EDITIONS, pathOfEdition, secondPeople, startSecond, volumesOf } from "./second.ts";
import { assumed } from "./people.ts";

const sources = openSources(), { history } = sources.world;
const near = (a: number, b: number, distance: number, what: string) => assert.ok(Math.abs(a - b) <= distance, `${what}: ${a} against ${b}`);

test("with the people and the correction of the first version this is the first version", () => {
  for (const report of [2008, 2020]) {
    const first = startAt(report, sources), { middle } = projectWithRanges(history, report, first.input.to + 1);
    assert.deepEqual(volumesOf(first, middle, first.tooFast, sources), first.own);
  }
});

test("only people and the correction differ from the first version, and nothing comes from after the day of the report", () => {
  const first = startAt(2023, sources), second = startSecond(2023, sources);
  assert.deepEqual([second.input.path, second.input.volumes, second.past, second.published], [first.input.path, first.input.volumes, first.past, first.published]);
  assert.equal(second.tooFast, second.correction.tooFast);
  assert.notEqual(second.tooFast, first.tooFast);
  assert.ok(second.used.length >= first.used.length && second.used.every(({ published }) => published <= second.published));
  const until = <T>(rows: ReadonlyMap<number, T>, last: number) => new Map([...rows].filter(([year]) => year <= last));
  const then: History = { ...history, people: until(history.people, 2023), deaths: until(history.deaths, 2022), births: until(history.births, 2022),
    moves: until(history.moves, 2022), breaks: new Set([...history.breaks].filter((year) => year <= 2023)) };
  assert.deepEqual(secondPeople(2023, second.published, 2030, then).people.men, secondPeople(2023, second.published, 2030, history).people.men);
});

test("each report takes the edition that was out on its day", () => {
  const { ledger } = sources, editions = Array.from({ length: 22 }, (_, i) => editionKnownOn(ledger.from(`rvb-${2005 + i}`)[0]!.published));
  assert.deepEqual(editions, ["10", "11", "11", "11", ...Array(6).fill("12"), "13", "13", "13-2017", "13-2017", ...Array(4).fill("14"), "15", "15", "15", "16"]);
  // The report of 2022 came out one day before the 15th edition, that of 2025 thirteen days before the 16th.
  assert.deepEqual(["2022-12-01", "2022-12-02", "2025-12-10", "2025-12-11"].map(editionKnownOn), ["14", "15", "15", "16"]);
  assert.throws(() => editionKnownOn("2003-06-05"), /no projection/);
});

test("births, deaths and moves add up to the people, year by year", () => {
  for (const [report, day] of [[2012, "2012-11-29"], [2026, "2026-12-03"]] as const) {
    const { edition, people } = secondPeople(report, day, report + 15, history), office = pathOfEdition(edition, history);
    const ours = learn(history, report).middle.migration;
    assert.deepEqual(people.men[0], peopleIn(history, report).men[0]);
    for (let i = 0; i < 15; i += 1) {
      const year = report + i, path = office(year), rates = deathRates(path, year), now = bySex((sex) => people[sex][i]!), next = bySex((sex) => people[sex][i + 1]!);
      const born = birthsPerWoman(path, year) * mothers(now.women, next.women) * (path.births.alive.men + path.births.alive.women);
      const alive = sum(survivors(now.men, rates.men)) + sum(survivors(now.women, rates.women));
      const moved = (sum(ours.men) + sum(ours.women) + sum(path.migration.men) + sum(path.migration.women)) / 2;
      near(sum(next.men) + sum(next.women), alive + born + moved, 1, `${year}`);
    }
  }
});

test("the net migration of 2026 lies halfway between ours and the office's", () => {
  const net = (moves: { men: Float64Array; women: Float64Array }) => sum(moves.men) + sum(moves.women);
  const ours = net(learn(history, 2026).middle.migration), office = net(pathOfEdition("16", history)(2030).migration);
  near(office, assumed("net migration", "all", "W2", 2030), 1e-3, "the office in 2030");
  assert.deepEqual([ours, (ours + office) / 2].map((n) => Math.round(n / 1000)), [497, 374]);
});

test("every old edition ends at the life expectancy it prints", () => {
  const printed = { "10": [81.1, 86.6], "11": [83.5, 88], "12": [85, 89.2], "13": [84.8, 88.8], "13-2017": [84.7, 88.6], "14": [84.4, 88.1], "15": [84.6, 88.2] };
  const last = { "10": 2050, "11": 2050, "12": 2060, "13": 2060, "13-2017": 2060, "14": 2060, "15": 2070 } as const;
  assert.deepEqual(Object.keys(printed).sort(), Object.keys(EDITIONS).sort());
  for (const [name, [men, women]] of Object.entries(printed)) {
    const year = last[name as keyof typeof last], rates = deathRates(pathOfEdition(name, history)(year), year);
    near(lifeExpectancy(rates.men), men!, 1e-3, `${name}, men`);
    near(lifeExpectancy(rates.women), women!, 1e-3, `${name}, women`);
  }
});

test("the pension value of July 2027 is that of the first version, because the guaranteed level and the rates of 2027 are set", () => {
  const choice = { pay: "report", contributors: "ours", points: "ours" } as const;
  const [first, second] = [startAt, startSecond].map((start) => forecast(start(2026, sources), choice)[1]!);
  assert.deepEqual([second!.year, second!.value, second!.accounts.rate], [2027, first!.value, first!.accounts.rate]);
});
