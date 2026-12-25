import assert from "node:assert/strict";
import { test } from "node:test";
import { bySex, peopleIn, type Ages, type BySex } from "../../blocks/people/history.ts";
import { startAges, startedShare, yearAverage } from "../../blocks/pensioners/points.ts";
import { agesAt, extraVolume, lawAt, loadWorld, type World } from "./pensioners.ts";
import { casesOf } from "./pensioners-replay.ts";
import { fitStarts, learn } from "./profile.ts";

const world = loadWorld();

test("the shares of the kinds of start are found again", () => {
  const starts = { early: 0.12, between: 0.2, after45Years: 0.3, regular: 0.38 }, law = agesAt(2025);
  const seen = [62, 63, 64, 65, 66, 67].map((age) => {
    const ages = startAges("men", 2025 - age, law);
    return { age, ages, share: startedShare(starts, age, ages) };
  });
  assert.deepEqual(fitStarts(seen), starts);
});

test("where 45 years and the earliest age are the same, the start does not move with the 45 years later", () => {
  const law = agesAt(2014), seen = [62, 63, 64, 65, 66, 67].map((age) => {
    const ages = startAges("men", 2014 - age, law);
    return { age, ages, share: startedShare({ early: 0.5, between: 0, after45Years: 0, regular: 0.5 }, age, ages) };
  });
  assert.deepEqual(fitStarts(seen), { early: 0.5, between: 0, after45Years: 0, regular: 0.5 });
});

/** Figures of a year are printed in the next one. Whoever stands at the end of `year` has those up to the year before; everything later is wrong here. */
function blindFrom(year: number): World {
  const { facts, history } = world;
  const wrong = <T>(rows: ReadonlyMap<number, T>, last: number, spoil: (value: T) => T) => new Map([...rows].map(([y, v]) => [y, y <= last ? v : spoil(v)]));
  const doubled = (row: BySex<Ages>) => bySex((sex) => row[sex].map((n, age) => n * (1 + age / 50)));
  const refuse = (y: number) => assert.ok(y < year, `a figure of ${y} was read at the end of ${year}`);
  return {
    ...world,
    facts: {
      ...facts,
      stock: facts.stock.filter((row) => row.year < year),
      series: (figure, sex, y) => { refuse(y); return facts.series(figure, sex, y); },
      pensionValue: (y, place) => { refuse(y); return facts.pensionValue(y, place); },
    },
    history: {
      ...history,
      people: wrong(history.people, year, doubled), deaths: wrong(history.deaths, year - 1, doubled), moves: wrong(history.moves, year - 1, doubled),
      births: wrong(history.births, year - 1, (n) => 2 * n), breaks: new Set([...history.breaks].filter((y) => y <= year)),
    },
    costs: world.costs.filter((c) => Number(c.published.slice(0, 4)) <= year),
    spending: wrong(world.spending, year - 1, (n) => 2 * n),
  };
}

test("a forecast uses nothing that was printed or happened after its start", () => {
  for (let start = 2005; start <= 2014; start += 1) {
    const run = (from: World) => casesOf(from, start, [1, 5, 10], { people: "forecast", laws: "known then" })
      .map((c) => [c.own, c.simple, c.at({ startAge: 1, pointsPerPerson: 1 })]);
    assert.deepEqual(run(blindFrom(start)), run(world), `${start}`);
  }
});

test("the pension at 63 after 45 years is counted once: by its cost until a table shows it, by the ages from then on", () => {
  const without = { ...world, costs: world.costs.filter((c) => !c.part.includes("45 years")) }, born = 1952;
  for (const [year, known] of [[2015, 2014], [2016, 2015]] as const) {
    assert.equal(lawAt(world, known).longInsuredAge(born), 65 * 12);
    assert.ok(lawAt(world, known).extraVolume(year) > extraVolume(without, year, known) + 0.0005);
  }
  for (const known of [2016, 2025]) {
    assert.equal(lawAt(world, known).longInsuredAge(born), 63 * 12);
    assert.equal(lawAt(world, known).extraVolume(2030), extraVolume(without, 2030, known));
  }
});

test("a profile from a table gives back the points of the table", () => {
  const year = 2014, past = peopleIn(world.history, 1992, year + 1), law = agesAt(year - 1);
  const profile = learn(world.facts, past, year, law), persons = yearAverage(past, year);
  for (const sex of ["men", "women"] as const) {
    const table = world.facts.stock.filter((row) => row.year === year && row.sex === sex)
      .reduce((all, row) => all + row.old.euros / world.facts.pensionValue(year, row.place), 0);
    const old = profile.old[sex], last = old.from + old.byBirthYear.length - 1;
    const made = persons[sex].reduce((all, n, age) => {
      const born = year - age, full = old.byBirthYear[Math.min(born, last) - old.from]! * (1 + old.growth) ** Math.max(0, born - last);
      return all + n * full * startedShare(old.starts, age, startAges(sex, born, law));
    }, 0);
    assert.ok(Math.abs(made / table - 1) < 0.01, `${sex}: ${made / table}`);
  }
});

test("West and East had their own pension value until 2023", () => {
  assert.equal(world.facts.pensionValue(2024, "DE-W"), world.facts.pensionValue(2024, "DE-E"));
  assert.ok(world.facts.pensionValue(2005, "DE") < world.facts.pensionValue(2005, "DE-W"));
});
