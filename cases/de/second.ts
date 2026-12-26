// The second version of the pension forecast, next to the first (forecast.ts) and never instead of it. What it does was decided by the written rules in
// replays/work/RULES.md: births and death rates of the statistics office's newest projection of the day, net migration halfway between ours and the office's,
// and the correction of contributors made of parts (parts.ts). Pay, law, shares at work and points per person are those of the first version.
// How it would have done: replays/de-pensions/SECOND.md. It is untested.
import { bySex, OLDEST, peopleIn, sum, type Ages, type BySex, type History } from "../../blocks/people/history.ts";
import { learn, pastDeathRates } from "../../blocks/people/learn.ts";
import { lifeExpectancy, mothers, project, type Path, type PathByYear } from "../../blocks/people/project.ts";
import type { People } from "../../blocks/people/types.ts";
import { points, type AgesInLaw } from "../../blocks/pensioners/points.ts";
import { contributors } from "../../blocks/work/contributors.ts";
import { workHistory, type WorkHistory } from "../../blocks/work/history.ts";
import { onOneBase } from "../../blocks/work/one-base.ts";
import { rates } from "../../blocks/work/rates.ts";
import { recording } from "../../packages/records/index.ts";
import type { PensionLaw } from "../../rules/de/pension/types.ts";
import { cells, table, text } from "./facts.ts";
import { knownBy, startAt, type Sources, type Start } from "./forecast.ts";
import { partsCorrection, type Correction } from "./parts.ts";
import { officePath } from "./people.ts";
import { lawAt, profileAt, type World } from "./pensioners.ts";
import { payOf } from "./work.ts";

export type Second = Start & {
  /** Edition of the office's projection that was the newest on the day of the report. */
  readonly edition: string;
  /** 1 January of the report's year to that after its last year. Births, deaths and moves add up. */
  readonly people: People;
  readonly correction: Correction;
};

/** As `startAt`, with the people and the correction of the second version. `forecast` takes it like any other start. */
export function startSecond(report: number, sources: Sources): Second {
  const first = startAt(report, sources), { published, input: { to } } = first;
  const ledger = recording(knownBy(sources.ledger, published)), correction = partsCorrection(report, ledger, sources);
  const { edition, people } = secondPeople(report, published, to + 1, sources.world.history), { tooFast } = correction;
  const used = [...new Set([...first.used, ...ledger.used()])];
  return { ...first, edition, people, correction, tooFast, own: volumesOf(first, people, tooFast, sources), used };
}

// --- People ---

/** The count of 1 January of the report's year, moved on with one path, so that nobody appears or gets lost between the three parts. */
export function secondPeople(report: number, day: string, to: number, history: History): { readonly edition: string; readonly people: People } {
  const edition = editionKnownOn(day), office = pathOfEdition(edition, history), ours = learn(history, report).middle.migration;
  const halfway: PathByYear = (year) => {
    const path = office(year);
    return { ...path, migration: bySex((sex) => path.migration[sex].map((n, age) => (n + ours[sex][age]!) / 2)) };
  };
  return { edition, people: project(peopleIn(history, report), halfway, to) };
}

type Edition = {
  /** The first day, 1 January of this year. */
  readonly start: number;
  /** The variant that the office calls moderate or middle, or the two that stand for it: replays/people/OFFICE.md, section 1. */
  readonly middle: readonly string[];
  /** The three years of its life table, and the age besides birth for which it prints life expectancy. */
  readonly lifeTable: readonly [number, number];
  readonly older: 60 | 65;
  /** Years whose migrants give the ages of its net migration. Undefined: it says only that it follows past moves, so all since 1995 stand in. */
  readonly movedAsIn?: readonly number[];
  /** Another edition whose life expectancy at `older` stands in, because this one prints none. */
  readonly olderFrom?: string;
};
/** What the old editions assume is in data/facts/people/office-old.assumptions.csv; here is only how to read it. Gaps and what stands in: SECOND.md. */
export const EDITIONS: Readonly<Record<string, Edition>> = {
  "10": { start: 2002, middle: ["5"], lifeTable: [1999, 2001], older: 65 },
  "11": { start: 2006, middle: ["1-W1", "1-W2"], lifeTable: [2002, 2004], older: 60 },
  "12": { start: 2009, middle: ["1-W1", "1-W2"], lifeTable: [2006, 2008], older: 65 },
  "13": { start: 2014, middle: ["1", "2"], lifeTable: [2010, 2012], older: 65 },
  /** Its life table is not named either: the three years before its start stand in. */
  "13-2017": { start: 2016, middle: ["2-A"], lifeTable: [2013, 2015], older: 65, olderFrom: "13" },
  /** Report, PDF page 45: the middle assumption takes the ages of 2011 to 2013. */
  "14": { start: 2019, middle: ["2"], lifeTable: [2015, 2017], older: 65, movedAsIn: [2011, 2012, 2013] },
  /** Report on the web, chapter on migration: from 2025 on the average of these years, on the way there still many women and children from Ukraine. */
  "15": { start: 2022, middle: ["2"], lifeTable: [2019, 2021], older: 65, movedAsIn: [2018, 2019, 2021] },
};
/** The newest one, in office-2025.assumptions.csv, and the day it came out. people.ts has its path. */
const NEWEST = "16", NEWEST_PUBLISHED = "2025-12-11";

const publishedOn = new Map([...cells(text("people/office-old.csv")).map(([edition, day]) => [edition!, day!] as const), [NEWEST, NEWEST_PUBLISHED] as const]);

/** The newest edition that was out on this day. */
export function editionKnownOn(day: string): string {
  const out = [...publishedOn].filter(([edition, published]) => (edition in EDITIONS || edition === NEWEST) && published <= day);
  const newest = out.sort(([, a], [, b]) => a.localeCompare(b)).at(-1);
  if (!newest) throw new Error(`no projection of the statistics office from before ${day} is among our figures`);
  return newest[0];
}

/** Births, death rates and net migration of the office's middle, as one path. */
export function pathOfEdition(name: string, history: History): PathByYear {
  if (name === NEWEST) return officePath(history);
  const edition = EDITIONS[name]!, longevity = longevityOf(name, edition, history), births = birthsOf(name, edition, history);
  const ages = moversOf(edition, history), net = assumedBy(name, edition.middle, "net migration", "all");
  return (year) => ({ longevity, births: births(year), migration: bySex((sex) => ages[sex].map((share) => share * net(year))) });
}

type Point = readonly [number, number];
const ASSUMED = Map.groupBy(table("people/office-old.assumptions.csv"), (r) => [r.edition, r.variant, r.figure, r.sex].join());
/** The years an edition names. A life table of several years is not among them. */
const named = (edition: string, variant: string, figure: string, sex: string): Point[] =>
  (ASSUMED.get([edition, variant, figure, sex].join()) ?? []).filter((r) => /^\d+$/.test(r.year!)).map((r): Point => [Number(r.year), Number(r.value)]);

/** Average of the variants, on straight lines between the years they name, and flat before the first and after the last. */
function assumedBy(edition: string, variants: readonly string[], figure: string, sex: string): (year: number) => number {
  const lines = variants.map((variant) => named(edition, variant, figure, sex));
  if (lines.some((line) => line.length === 0)) throw new Error(`office-old.assumptions.csv: no ${figure} (${sex}) in edition ${edition}`);
  return (year) => mean(lines.map((line) => onLine(line, year)));
}

function onLine(line: readonly Point[], year: number): number {
  const after = line.findIndex(([y]) => y >= year);
  if (after < 1) return line.at(after)![1];
  const [y0, v0] = line[after - 1]!, [y1, v1] = line[after]!;
  return v0 + ((v1 - v0) * (year - y0)) / (y1 - y0);
}

/** The death rates of its life table fall by one share below 60 or 65 and another from there on, so that they reach its life expectancy in its last year. */
function longevityOf(name: string, { middle, lifeTable: [from, to], older, olderFrom = name }: Edition, history: History): Path["longevity"] {
  // Across a census the people of two years do not fit together.
  const years = Array.from({ length: to - from + 1 }, (_, i) => from + i).filter((y) => !history.breaks.has(y + 1));
  const year = mean(years), seen = pastDeathRates(history, ...years);
  const fall = bySex((sex) => {
    const goal = (edition: string, figure: string) => named(edition, edition === name ? middle[0]! : EDITIONS[edition]!.middle[0]!, figure, sex).at(-1)!;
    const [last, atBirth] = goal(name, "life expectancy at birth"), [, later] = goal(olderFrom, `life expectancy at ${older}`);
    const then = (young: number, old: number) => seen[sex].map((rate, age) => rate * Math.exp(-(age < older ? young : old) * (last - year)));
    const old = zeroOf((share) => lifeExpectancy(then(0, share), older) - later);
    const young = zeroOf((share) => lifeExpectancy(then(share, old)) - atBirth);
    return Float64Array.from({ length: OLDEST + 1 }, (_, age) => (age < older ? young : old));
  });
  return { year, rates: seen, fall, drift: 0 };
}

/** Our births per woman count women of 20 to 39 only, so the office's give the change since the first year it names, not the level. */
function birthsOf(name: string, { start, middle }: Edition, history: History): (year: number) => Path["births"] {
  const { alive } = learn(history, start).middle.births, assumed = assumedBy(name, middle, "births per woman", "women");
  // The update of 2017 names 2060 only and calls it "nearly constant", so births stay as in the year before its start.
  const base = Math.min(start - 1, named(name, middle[0]!, "births per woman", "women")[0]![0]);
  const counted = history.births.get(base)! / mothers(history.people.get(base)!.women, history.people.get(base + 1)!.women);
  return (year) => ({ year, drift: 0, alive, perWoman: (counted * assumed(year)) / assumed(base) });
}

/** Share of each age and sex in all net migration. Together 1. */
function moversOf({ start, movedAsIn }: Edition, { moves }: History): BySex<Ages> {
  const seen = [...moves].filter(([year]) => (movedAsIn ? movedAsIn.includes(year) : year < start)).map(([, moved]) => moved);
  // Babies who come in the year of their birth are already in the babies alive per birth.
  const net = bySex((sex) => Float64Array.from({ length: OLDEST + 1 }, (_, age) => (age > 0 ? sum(seen.map((row) => row[sex][age]!)) : 0)));
  const all = sum(net.men) + sum(net.women);
  return bySex((sex) => net[sex].map((n) => n / all));
}

/** Where a rising function of a yearly share between 0 and 10% crosses zero. */
function zeroOf(rising: (share: number) => number): number {
  let low = 0, high = 0.1;
  if (rising(low) > 0 || rising(high) < 0) throw new Error("no yearly fall between 0 and 10% reaches the life expectancy of the office");
  for (let step = 0; step < 40; step += 1) {
    const middle = (low + high) / 2;
    if (rising(middle) < 0) low = middle;
    else high = middle;
  }
  return low;
}

// --- Contributors and points: the first version's calculation with other people. Its helpers in forecast.ts are private; second.test.ts compares both. ---

const FIRST_EMPLOYEES = 1999, CENSUS_BEFORE = 1987;
/** The only pay levels by age from before the first report. */
const payByAge = payOf(2003);

/** Indexes from the year of the report on, 1 in the first. */
export function volumesOf({ report, input: { law, to } }: Start, people: People, tooFast: number, sources: Sources): Start["own"] {
  const shares = rates(workKnownBy(report, sources), report - 1, law.retirementAge).middle, { world } = sources;
  const index = contributors(people, shares, payByAge).slice(0, to - report + 1);
  return {
    contributors: index.map((level, ahead) => level / (1 + tooFast) ** ahead),
    points: points(people, profileAt(world, report - 1), agesAndExtras(world, report, law), report),
  };
}

/** Shares at work, counted on people as known on 1 January of the report's year. */
function workKnownBy(report: number, { world: { history }, employees, near }: Sources): WorkHistory {
  const until = <T>(rows: ReadonlyMap<number, T>, last: number) => new Map([...rows].filter(([year]) => year <= last));
  const people = until(history.people, report), breaks = new Set([...history.breaks].filter((year) => year <= report));
  return workHistory(onOneBase({ ...history, people, breaks }, FIRST_EMPLOYEES, CENSUS_BEFORE), until(employees, report - 1), near);
}

/** As long as no table shows who starts at 63 after 45 years, that is counted by its cost and not by the ages. */
function agesAndExtras(world: World, report: number, law: PensionLaw): AgesInLaw {
  const byCost = lawAt(world, report), born = report - 63;
  if (byCost.longInsuredAge(born) === law.longInsuredAge(born)) return law;
  return { ...byCost, retirementAge: law.retirementAge, earliestAge: law.earliestAge };
}

const mean = (list: readonly number[]): number => list.reduce((all, x) => all + x, 0) / list.length;
