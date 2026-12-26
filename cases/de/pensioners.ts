// Germany's pensioners: the figures, the law and the people that the block pensioners needs, as they were known at the end of any year.
import { bySex, OLDEST, peopleIn, type History } from "../../blocks/people/history.ts";
import { pastDeathRates } from "../../blocks/people/learn.ts";
import { survivors } from "../../blocks/people/project.ts";
import { projectWithRanges } from "../../blocks/people/ranges.ts";
import type { People } from "../../blocks/people/types.ts";
import type { AgesInLaw, Profile, StartRules } from "../../blocks/pensioners/points.ts";
import { earliestAge } from "../../rules/de/pension/early-ages.ts";
import { agesFor } from "../../rules/de/pension/points.ts";
import { cells, openLedger, readPeople, text } from "./facts.ts";
import { readFacts, type Facts } from "./pensioner-tables.ts";
import { learn, SETTINGS, type Settings } from "./profile.ts";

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

const TODAY = "2026-12-25";

/** Everything from data/facts/ as it stands today. What a forecast may use of it is decided by the functions below. */
export function loadWorld(): World {
  const ledger = openLedger();
  const figure = (name: string, about: string | number, place = "DE") => ledger.known(name, about, { place, world: TODAY })?.value;
  const years = Array.from({ length: 23 }, (_, i) => 2003 + i);

  // After 2023 the regulations print no equivalent pensioners. They are worked out the same way: all pensions divided by a pension with 45 points.
  const value = (year: number) => figure("pension_value", `${year}-07-01`) ?? figure("pension_value", `${year}-07-01`, "DE-W")!;
  const worked = (year: number) => figure("spending_pensions", year)! / (45 * 6 * (value(year - 1) + value(year))) * 1000;
  const official = new Map(years.map((year) => [year, figure("equivalent_pensioners", year) ?? worked(year)]));
  const spending = new Map(years.map((year) => [year, figure("spending_pensions", year)! + figure("spending_health", year)!]));

  const later = [2020, 2021, 2022, 2023, 2024, 2025].flatMap((year) => ["DE-W", "DE-E"].map((place) =>
    `${year}-07-01,${place},${figure("pension_value", `${year}-07-01`, place) ?? value(year)}`));
  const values = `${text("de-pensioners/pension-values.csv").trim()}\n${later.join("\n")}`;
  const eastShare = figure("equivalent_pensioners", 2003, "DE-E")! / figure("equivalent_pensioners", 2003)!;
  const facts = readFacts({ stock: text("de-pensioners/stock-by-age.csv"), series: text("de-pensioners/time-series.csv"), values }, eastShare);
  const costs = cells(text("de-pensioners/laws.csv")).map(([law, published, part, year, cost]): Cost => (
    { law: law!, published: published!, part: part!, year: Number(year), cost: Number(cost) }));
  return { facts, history: readPeople(), costs, official, spending };
}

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

/** Retirement ages as the law stood at the end of a year: 65 for everybody until the law of 20 April 2007, 65 after 45 years until that of 23 June 2014. */
export function agesAt(knownIn: number): StartRules {
  const retirementAge = (born: number) => (knownIn < 2007 ? 65 * 12 : agesFor(born).regular);
  return {
    retirementAge,
    earliestAge: (sex, born) => earliestAge(sex, born, retirementAge),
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
    earliestAge: ages.earliestAge,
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

/** The last 1 January that is counted. */
const LAST_COUNT = 2026;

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
