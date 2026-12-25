// Puts the forecast back to past years, next to what came and to a simple rule. replay.test.ts scores it and keeps the tables in README.md true.
import { agesFor } from "../../rules/de/pension/points.ts";
import { bySex, OLDEST, peopleIn, sum, type History } from "../people/history.ts";
import { pastDeathRates } from "../people/learn.ts";
import { projectWithRanges } from "../people/ranges.ts";
import { survivors } from "../people/project.ts";
import type { People } from "../people/types.ts";
import type { Facts } from "./facts.ts";
import { learn, SETTINGS, type Settings } from "./learn.ts";
import { points, yearAverage, type AgesInLaw, type Position, type Profile } from "./points.ts";

/** Cost of one part of a law in a year, as the bill put it. */
export type Cost = { readonly law: string; readonly published: string; readonly part: string; readonly year: number; readonly cost: number };

export type World = {
  readonly facts: Facts;
  readonly history: History;
  readonly costs: readonly Cost[];
  /** Equivalent pensioners in thousands, by year. */
  readonly official: ReadonlyMap<number, number>;
  /** Pensions and the health subsidy on them, million euros. */
  readonly spending: ReadonlyMap<number, number>;
};

/** What the laws add to the volume against the year before, as known at the end of `knownIn`. Costs between the years a bill names lie on a line. */
export function extraVolume(world: World, year: number, knownIn: number): number {
  const parts = Map.groupBy(world.costs.filter((c) => Number(c.published.slice(0, 4)) <= knownIn), (c) => `${c.law} ${c.part}`);
  const share = (rows: readonly Cost[], y: number) => {
    const next = rows.find((r) => r.year >= y), last = rows.findLast((r) => r.year <= y);
    if (!last) return 0;
    const cost = !next || next.year === last.year ? last.cost : last.cost + ((next.cost - last.cost) * (y - last.year)) / (next.year - last.year);
    // Bills count in money of their own time, so the last full year before them is the measure.
    return cost / world.spending.get(Number(last.published.slice(0, 4)) - 1)!;
  };
  const all = (y: number) => [...parts.values()].reduce((total, rows) => total + share(rows, y), 0);
  return (1 + all(year)) / (1 + all(year - 1)) - 1;
}

type Ageing = Pick<AgesInLaw, "retirementAge" | "longInsuredAge">;

/** Retirement ages as the law stood at the end of a year: 65 for everybody until the law of 20 April 2007, 65 after 45 years until that of 23 June 2014. */
export function agesAt(knownIn: number): Ageing {
  return {
    retirementAge: (born) => (knownIn < 2007 ? 65 * 12 : agesFor(born).regular),
    longInsuredAge: (born) => (knownIn < 2014 ? 65 * 12 : agesFor(born).after45Years),
  };
}

/** The first table that shows who starts at 63 after 45 years. */
const FIRST_SHOWN = 2015, SHOWN = "full pension at 63 after 45 years";

/**
 * Law for a forecast that starts in `knownIn` with the profile of the year before. The start at 63 is counted once: by the cost in the bill as long as no
 * profile can show it, by the ages from then on.
 */
export function lawAt(world: World, knownIn: number, extraKnownIn = knownIn): AgesInLaw {
  const shown = knownIn > FIRST_SHOWN, ages = agesAt(knownIn), costs = shown ? world.costs.filter((c) => c.part !== SHOWN) : world.costs;
  return {
    retirementAge: ages.retirementAge,
    longInsuredAge: shown ? ages.longInsuredAge : () => 65 * 12,
    extraVolume: (year) => extraVolume({ ...world, costs }, year, extraKnownIn),
  };
}

/** Real people from `from` on, counted all the way as in the first year: a census moved the figures of 2011 and 2023, not the people. */
export function countedAlike(history: History, from: number, to: number): People {
  const real = peopleIn(history, from, to);
  let factors = bySex(() => new Float64Array(OLDEST + 1).fill(1));
  const rows = real.men.map((_, i) => {
    const year = from + i, now = { men: real.men[i]!, women: real.women[i]! };
    if (i > 0) factors = bySex((sex) => factors[sex].map((_, age) => (age === 0 ? 1 : factors[sex][age - 1]!)));
    if (i > 0 && history.breaks.has(year)) {
      const rates = pastDeathRates(history, year - 2), before = history.people.get(year - 1)!;
      factors = bySex((sex) => survivors(before[sex], rates[sex]).map((n, age) => (age < 50 ? 1 : (factors[sex][age]! * n) / Math.max(1, now[sex][age]!))));
    }
    return bySex((sex) => now[sex].map((n, age) => n * factors[sex][age]!));
  });
  return { place: real.place, from, men: rows.map((r) => r.men), women: rows.map((r) => r.women) };
}

const LAST_COUNT = 2025;

/** Real people as long as they are counted, then the forecast of the people block. */
export function realPeople(history: History, from: number, to: number): People {
  const counted = countedAlike(history, from, Math.min(to, LAST_COUNT));
  return to <= LAST_COUNT ? counted : join(counted, projectWithRanges(history, LAST_COUNT, to).middle);
}

/** `later` starts on the last day of `first`. */
function join(first: People, later: People): People {
  const days = (sex: "men" | "women") => [...first[sex], ...later[sex].slice(1)];
  return { place: first.place, from: first.from, men: days("men"), women: days("women") };
}

/** Profile of a year from its own figures, which are printed in the next one. People are counted up to 1 January of `year`, the next ones are a forecast.
 * Who starts when is read with the law of the year before: a table of 1 July 2014 cannot show a rule that began that day. */
export function profileAt(world: World, year: number, settings: Settings = SETTINGS): Profile {
  const ahead = projectWithRanges(world.history, year, year + 1).middle;
  return learn(world.facts, join(peopleIn(world.history, 1992, year), ahead), year, agesAt(year - 1), settings);
}

export type Case = {
  readonly start: number;
  readonly ahead: number;
  /** Growth of the volume from the start, 1 = none. */
  readonly came: number;
  readonly own: number;
  /** Points per person aged 65 and older stay as they are, same people. */
  readonly simple: number;
  readonly at: (position: Position) => number;
};

export type View = { readonly people: "forecast" | "real"; readonly laws: "known then" | "all" };

/**
 * All cases of one starting year, seen from its end: laws and people of that year are known, spending and pensions only of the year before. With
 * `laws: "all"` the retirement ages of 2007 and the extra volume of later laws are handed in, the latter to the simple rule too.
 */
export function casesOf(world: World, start: number, ahead: readonly number[], view: View, settings: Settings = SETTINGS): Case[] {
  const to = start + Math.max(...ahead) + 1, { history, official } = world;
  const people = view.people === "real" ? realPeople(history, start, to) : projectWithRanges(history, start, to).middle;
  const law = view.laws === "all" ? lawAt(world, Math.max(start, 2007), Infinity) : lawAt(world, start), profile = profileAt(world, start - 1, settings);
  const run = (position: Position) => points(people, profile, law, start, position), middle = run({});
  const simple = simpleRule(people, law);
  return ahead.filter((h) => official.has(start + h)).map((h) => ({
    start, ahead: h, own: middle[h]!, simple: simple[h]!,
    came: official.get(start + h)! / official.get(start)!,
    at: (position: Position) => run(position)[h]!,
  }));
}

export function simpleRule(people: People, law: AgesInLaw): number[] {
  let byLaw = 1;
  const old = Array.from({ length: people.men.length - 1 }, (_, i) => {
    const persons = yearAverage(people, people.from + i);
    if (i > 0) byLaw *= 1 + law.extraVolume(people.from + i);
    return byLaw * (sum(persons.men, 65) + sum(persons.women, 65));
  });
  return old.map((n) => n / old[0]!);
}
