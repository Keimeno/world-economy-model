import assert from "node:assert/strict";
import { test } from "node:test";
import { run } from "../../blocks/pension-money/index.ts";
import { bySex, type Ages, type BySex } from "../../blocks/people/history.ts";
import type { Figure, Ledger } from "../../packages/records/index.ts";
import { CHOICES, coveringRate, forecast, openSources, payGrowth, rangesFromDraws, startAt, surprises, type Choice, type Sources } from "./forecast.ts";
import type { World } from "./pensioners.ts";
import { reportCase, rules } from "./report.ts";

const sources = openSources();
const REPORTS = Array.from({ length: 21 }, (_, i) => 2005 + i);
const AS_REPORT: Choice = { pay: "report", contributors: "report", points: "report" };
/** Touches everything of our own. */
const OURS: Choice = { pay: "report then past", contributors: "ours", points: "ours" };

test("there are 27 choices, each once", () => assert.equal(new Set(CHOICES.map((c) => JSON.stringify(c))).size, 27));

test("the covering rate: 100 of 200 come from contributions at 20%, 210 are spent, so contributions have to bring 110", () => {
  assert.ok(Math.abs(coveringRate({ rate: 0.2, contributions: 100, income: 200, spending: 210 }) - 0.22) < 1e-12);
});

test("pay: the report for two years, then the past; or halfway", () => {
  assert.deepEqual([1, 2, 3, 14].map((ahead) => payGrowth("report then past", 0.03, 0.01, ahead)), [0.03, 0.03, 0.01, 0.01]);
  assert.deepEqual([1, 14].map((ahead) => payGrowth("halfway", 0.03, 0.01, ahead)), [0.02, 0.02]);
});

test("with everything as in the report it is the calculation of the report, and what later documents print is not missed", () => {
  for (const report of REPORTS) {
    const start = startAt(report, sources), rows = forecast(start, AS_REPORT);
    const plain = run({ ...reportCase(sources.ledger, report), rules });
    assert.equal(rows.length, 15);
    rows.forEach(({ year, value, accounts, level }, i) => {
      assert.deepEqual([year, value, accounts.rate], [plain[i]!.year, plain[i]!.value, plain[i]!.accounts.rate], `report of ${report}`);
      assert.ok(Math.abs(accounts.reserve - plain[i]!.accounts.reserve) < 0.01, `reserve ${year} in the report of ${report}`);
      // The papers on contributions print care and additional health rates that the regulations before 2019 leave out. That moves the level alone.
      assert.ok(Math.abs(level - plain[i]!.level) < 0.001, `level ${year} in the report of ${report}`);
    });
  }
});

test("the past ten years of pay are those before the report, and grow as the paper of 2005 prints them", () => {
  const { past, published } = startAt(2005, sources);
  assert.equal(published, "2006-03-09");
  // Table A1 on page 546 of Bundestag paper 16/65, in percent.
  assert.deepEqual(past.pay.map((g) => Number((100 * g).toFixed(1))), [3.1, 1.4, 0.2, 0.9, 1.4, 1.4, 1.8, 1.4, 1.2, 0.5]);
  for (const report of REPORTS) assert.equal(startAt(report, sources).past.pay.length, 10);
});

/** Everything that was printed after `day` is wrong or gone. */
function spoiledLedger(ledger: Ledger, day: string, gone: boolean): Ledger {
  const spoil = (figures: readonly Figure[]) => figures.flatMap((f) => (f.published <= day ? [f] : gone ? [] : [{ ...f, value: f.value * 1.5 + 0.01 }]));
  return {
    known: (figure, about, lookup) => spoil([ledger.known(figure, about, lookup)].filter((f) => f !== undefined))[0],
    series: (figure, lookup) => spoil(ledger.series(figure, lookup)),
    from: (doc, us) => spoil(ledger.from(doc, us)),
  };
}

/** Everything that happened after the report is wrong, and whatever is a lookup refuses to answer. People are known on 1 January, the rest a year before. */
function spoiled(report: number, gone: boolean): Sources {
  const { ledger, world, employees, near } = sources, { facts, history } = world, before = report - 1, day = ledger.from(`rvb-${report}`)[0]!.published;
  const wrong = <T>(rows: ReadonlyMap<number, T>, last: number, spoil: (value: T) => T) =>
    new Map([...rows].flatMap(([y, v]): [number, T][] => (y <= last ? [[y, v]] : gone ? [] : [[y, spoil(v)]])));
  const ages = (row: BySex<Ages>) => bySex((sex) => row[sex].map((n, age) => n * (1 + age / 50)));
  const groups = (row: BySex<readonly number[]>) => bySex((sex) => row[sex].map((n, i) => n * (0.9 - i / 50)));
  const refuse = (y: number) => assert.ok(y <= before, `a figure of ${y} was read for the report of ${report}`);
  const blind: World = {
    facts: {
      ...facts,
      stock: facts.stock.filter((row) => row.year <= before),
      series: (figure, sex, y) => { refuse(y); return facts.series(figure, sex, y); },
      pensionValue: (y, place) => { refuse(y); return facts.pensionValue(y, place); },
    },
    history: {
      ...history,
      people: wrong(history.people, report, ages), deaths: wrong(history.deaths, before, ages), moves: wrong(history.moves, before, ages),
      births: wrong(history.births, before, (n) => 2 * n), breaks: new Set([...history.breaks].filter((y) => y <= report)),
    },
    costs: world.costs.filter((c) => c.published <= day),
    official: wrong(world.official, before, (n) => 2 * n),
    spending: wrong(world.spending, before, (n) => 2 * n),
  };
  return {
    ledger: spoiledLedger(ledger, day, gone),
    world: blind,
    employees: wrong(employees, before, groups),
    near: wrong(near, before, groups),
  };
}

const RANGES_OF = [2005, 2014, 2025];
test("no forecast changes if everything that came later is wrong or gone, and no figure was printed after the report", () => {
  for (const report of REPORTS) {
    const start = startAt(report, sources), late = start.used.filter((f) => f.published > start.published);
    assert.ok(start.used.length > 200);
    assert.deepEqual(late, []);
    for (const gone of [false, true]) {
      const blind = startAt(report, spoiled(report, gone));
      for (const choice of [AS_REPORT, OURS]) assert.deepEqual(forecast(blind, choice), forecast(start, choice), `report of ${report}`);
      if (RANGES_OF.includes(report)) assert.deepEqual(rangesFromDraws(blind, OURS, 20), rangesFromDraws(start, OURS, 20), `ranges of ${report}`);
    }
  }
});

test("the test above would notice: a wrong figure that was known does change the forecast", () => {
  const start = startAt(2012, sources);
  // The regulation of April 2012 was known in November, but it is wrong here.
  const { published } = start, regulation = spoiledLedger(sources.ledger, "2012-04-01", false);
  const ledger: Ledger = { ...sources.ledger, from: (doc, us) => (doc === "rwb-2012" ? regulation : sources.ledger).from(doc, us) };
  assert.ok(sources.ledger.from("rwb-2012")[0]!.published < published);
  assert.notDeepEqual(forecast(startAt(2012, { ...sources, ledger }), OURS), forecast(start, OURS));
  assert.notDeepEqual(startAt(2012, { ...sources, employees: spoiled(2010, false).employees }).tooFast, start.tooFast);
  assert.notDeepEqual(startAt(2012, { ...sources, near: spoiled(2010, false).near }).own.contributors, start.own.contributors);
});

test("shares at work are counted on people as known then: the census of 2011 and that of 2022 change nothing before", () => {
  for (const [report, census] of [[2010, 2011], [2022, 2023]] as const) {
    const { history } = sources.world, people = new Map(history.people), wrong = people.get(census)!;
    people.set(census, bySex((sex) => wrong[sex].map((n, age) => n * (1 + age / 500))));
    const other = { ...sources, world: { ...sources.world, history: { ...history, people } } };
    assert.deepEqual(startAt(report, other).own.contributors, startAt(report, sources).own.contributors);
    assert.notDeepEqual(startAt(census, other).own.contributors, startAt(census, sources).own.contributors);
  }
});

test("a surprise in pay raises the pension value, more contributors lower the covering rate, more points raise it", () => {
  const start = startAt(2010, sources), at = (what?: string) => forecast(start, AS_REPORT, (name) => (name === what ? 0.01 : 0)).at(-1)!;
  assert.ok(at("pay").value > at().value * 1.05);
  assert.ok(at("contributors").covering < at().covering - 0.005);
  assert.ok(at("points").covering > at().covering + 0.005);
});

test("ranges come from the past alone, widen with the years and hold the middle", () => {
  const start = startAt(2010, sources), { pay, contributors, points } = surprises(start);
  for (const path of [pay, contributors, points]) {
    assert.equal(path.from, 2011);
    assert.ok(path.yearlyError.high > 0.002 && path.yearlyError.high < 0.03);
  }
  const ranges = rangesFromDraws(start, OURS, 200), middle = new Map(forecast(start, OURS).map((row) => [row.year, row]));
  const width = (year: number) => ranges.get(year)!.covering.high - ranges.get(year)!.covering.low;
  assert.ok(width(2020) > width(2012));
  for (const [year, { value, covering }] of ranges) {
    assert.ok(value.low <= middle.get(year)!.value && middle.get(year)!.value <= value.high, `${year}`);
    assert.ok(covering.low < middle.get(year)!.covering && middle.get(year)!.covering < covering.high, `${year}`);
  }
});
