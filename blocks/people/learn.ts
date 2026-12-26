// Learns from the past of one place how its population will probably go on, and how far off that can be. Nothing after `knownUntil` is used.
import { bySex, OLDEST, sum, type Ages, type BySex, type History } from "./history.ts";
import { mothers, survivors, type Path } from "./project.ts";

/**
 * The same for every place, chosen on forecasts that start in 1980 to 2000 only (README.md). replays/people/settings.test.ts checks that no step away does
 * better there.
 */
export const SETTINGS = {
  /** Death rates by age are the average of this many years, moved on to the last one. */
  rateYears: 3,
  /** The fall of death rates is learned from this many years. */
  fallYears: 20,
  /** So much of it is the place's own, the rest is the usual fall: a place that fell behind has mostly caught up later. */
  ownFall: 0.75,
  usualFall: 0.03,
  /** At 90 and older death rates fall this much as fast as below 80, in between in even steps. */
  oldestFall: 0.5,
  /** For migration a year counts this much of the year after it, so recent years count most. A plain average of up to 30 years missed 6% more. */
  moveMemory: 0.85,
  /**
   * From the middle to the 10% and 90% points: the drift of death rates and of birth rates (log change after one year, which grows with the square root of
   * time) and migration per person and year. An uncertain yearly fall of death rates on top of the drift scored no better.
   */
  deathDrift: 0.0275,
  birthDrift: 0.075,
  moveSpread: 0.0025,
  /** What migration adds to that: this share of the swings the place has seen at each age. */
  swingShare: 0.3,
};
export type Settings = typeof SETTINGS;

export type Outlook = {
  readonly middle: Path;
  /** Distance from the middle to the 10% and 90% points. */
  readonly spread: { readonly deathDrift: number; readonly birthDrift: number; readonly migration: BySex<Ages> };
};

/** Where each of the three lies in its range: 0 = middle, -1 = low, 1 = high (the 10% and 90% points). Numbers beyond that are the tails. */
export type Position = { readonly longevity?: number; readonly births?: number; readonly migration?: number };

/** One way the future can go. Low has fewer people than high: shorter lives, fewer births, less migration. */
export function pathAt({ middle, spread }: Outlook, { longevity = 0, births = 0, migration = 0 }: Position = {}): Path {
  return {
    longevity: { ...middle.longevity, drift: -longevity * spread.deathDrift },
    births: { ...middle.births, drift: births * spread.birthDrift },
    migration: bySex((sex) => middle.migration[sex].map((n, age) => n + migration * spread.migration[sex][age]!)),
  };
}

/** `knownUntil` is the last 1 January whose population is known; deaths, births and moves are known until the day before. */
export function learn(history: History, knownUntil: number, settings: Settings = SETTINGS): Outlook {
  const { people, deaths, births, breaks } = history;
  const years = [...deaths.keys()].filter((y) => y < knownUntil && people.has(y) && people.has(y + 1) && births.has(y)).sort((a, b) => a - b);
  // From one way of counting to the next the figures of two years do not fit together.
  const whole = years.filter((year) => !breaks.has(year + 1)), last = whole.at(-1)!;
  if (whole.length < 10) throw new Error(`${history.place}: fewer than 10 years of deaths by age before ${knownUntil}`);

  const recent = whole.filter((year) => year >= knownUntil - settings.fallYears);
  const fall = bySex((sex) => {
    const own = -yearlyChange(recent, (year) => oldAgeDeathRate(history, year, sex), breaks);
    const fall = settings.ownFall * own + (1 - settings.ownFall) * settings.usualFall;
    return Float64Array.from({ length: OLDEST + 1 }, (_, age) => fall * (1 - (1 - settings.oldestFall) * Math.min(1, Math.max(0, (age - 80) / 10))));
  });
  const migration = learnMigration(history, years, settings);
  return {
    middle: {
      longevity: { year: last, rates: startingRates(history, whole.slice(-settings.rateYears), fall), fall, drift: 0 },
      births: {
        year: last,
        perWoman: births.get(last)! / mothers(people.get(last)!.women, people.get(last + 1)!.women),
        drift: 0,
        alive: bySex((sex) => mean(whole.slice(-5).map((year) => people.get(year + 1)![sex][0]! / births.get(year)!))),
      },
      migration: migration.middle,
    },
    spread: { deathDrift: settings.deathDrift, birthDrift: settings.birthDrift, migration: migration.spread },
  };
}

/** Death rates of the last of these years. One year alone can be far off: a flu wave moves the rates of the oldest by a tenth. */
function startingRates(history: History, years: readonly number[], fall: BySex<Ages>): BySex<Ages> {
  const behind = years.at(-1)! - mean(years), rates = pastDeathRates(history, ...years);
  return bySex((sex) => rates[sex].map((rate, age) => rate * Math.exp(-fall[sex][age]! * behind)));
}

/** Deaths per person and year in all these years together. */
export function pastDeathRates({ people, deaths }: History, ...years: readonly number[]): BySex<Ages> {
  const seen = years.map((year) => ({ before: people.get(year)!, after: people.get(year + 1)!, dead: deaths.get(year)! }));
  return bySex((sex) => Float64Array.from({ length: OLDEST + 1 }, (_, age) => {
    let lived = 0, died = 0;
    for (const { before, after, dead } of seen) {
      lived += (before[sex][age]! + after[sex][age]!) / 2;
      died += dead[sex][age]!;
    }
    return died / Math.max(0.5, lived);
  }));
}

/** Death rate at 65 to 84 in logs, every five years of age counting the same. It leads the other ages and is measured best. */
function oldAgeDeathRate({ people, deaths }: History, year: number, sex: "men" | "women"): number {
  const before = people.get(year)![sex], after = people.get(year + 1)![sex];
  return mean([65, 70, 75, 80].map((a) => Math.log((sum(deaths.get(year)![sex], a, a + 5) + 0.5) / ((sum(before, a, a + 5) + sum(after, a, a + 5)) / 2))));
}

/** Slope of the best straight line, where every break starts a new level. */
function yearlyChange(years: readonly number[], value: (year: number) => number, breaks: ReadonlySet<number>): number {
  let top = 0, bottom = 0;
  for (const piece of Map.groupBy(years, (year) => [...breaks].filter((first) => first <= year).length).values()) {
    const middleYear = mean(piece), level = mean(piece.map(value));
    for (const year of piece) {
      top += (year - middleYear) * (value(year) - level);
      bottom += (year - middleYear) ** 2;
    }
  }
  return bottom ? top / bottom : 0;
}

/** Net migration by age: the average of the past, and how far a period of years can be from it. */
function learnMigration(history: History, years: readonly number[], settings: Settings): { middle: BySex<Ages>; spread: BySex<Ages> } {
  const { people, moves, breaks } = history, newest = people.get(years.at(-1)! + 1)!;
  // Across a break the difference is mostly a correction of the count, so only registered moves can be used there.
  const flows = years.filter((year) => !breaks.has(year + 1) || moves.has(year))
    .map((year) => ({ weight: settings.moveMemory ** (years.at(-1)! - year), moved: breaks.has(year + 1) ? moves.get(year)! : unexplained(history, year) }));
  const weights = sum(flows.map((f) => f.weight));
  const average = (sex: "men" | "women", age: number) => sum(flows.map((f) => f.weight * f.moved[sex][age]!)) / weights;
  // Hardly anybody moves at 85. What is left there are errors in the count.
  const middle = bySex((sex) => newest[sex].map((_, age) => (age > 0 && age < 85 ? average(sex, age) : 0)));
  const swing = bySex((sex) => middle[sex].map((m, age) => (age > 0 ? Math.sqrt(mean(flows.map((f) => (f.moved[sex][age]! - m) ** 2))) : 0)));
  const more = (settings.moveSpread * (sum(newest.men) + sum(newest.women))) / (sum(swing.men, 0, 65) + sum(swing.women, 0, 65));
  return { middle, spread: bySex((sex) => swing[sex].map((s, age) => s * (settings.swingShare + (age < 65 ? more : 0)))) };
}

/** People who are there although nobody survived into that place, or missing although nobody died: moves, and errors in the figures. */
function unexplained(history: History, year: number): BySex<Ages> {
  const rates = pastDeathRates(history, year);
  return bySex((sex) => {
    const expected = survivors(history.people.get(year)![sex], rates[sex]);
    return history.people.get(year + 1)![sex].map((n, age) => n - expected[age]!);
  });
}

const mean = (list: readonly number[]): number => sum(list) / list.length;
