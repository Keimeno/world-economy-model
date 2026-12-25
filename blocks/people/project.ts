// Moves a population forward one year at a time: everybody still alive gets a year older, babies are born, people move in and out.
import { bySex, OLDEST, sum, type Ages, type BySex } from "./history.ts";
import type { People } from "./types.ts";

/** Everything a population needs to know about its future. learn.ts makes one from the past, a test or a report may write its own. */
export type Path = {
  readonly longevity: {
    /** Year the rates belong to. */
    readonly year: number;
    /** Deaths per person and year, by single age. */
    readonly rates: BySex<Ages>;
    /** Share by which they fall every year after it, by age. */
    readonly fall: BySex<Ages>;
    /** Change on top of it after one year, in logs. It grows with the square root of time, as past surprises did. */
    readonly drift: number;
  };
  readonly births: {
    readonly year: number;
    /** Births per woman, if she has them between 20 and 39. */
    readonly perWoman: number;
    /** The same for birth rates. */
    readonly drift: number;
    /** Babies alive on 1 January per birth of the year before. */
    readonly alive: BySex<number>;
  };
  /** People moving in minus out, every year, by the age they reach in it. */
  readonly migration: BySex<Ages>;
};

/** A path whose births or migration are not the same every year. */
export type PathByYear = (year: number) => Path;

/** From the last year of `start` to 1 January of `to`. The result begins with that last year. */
export function project(start: People, future: Path | PathByYear, to: number): People {
  const from = start.from + start.men.length - 1, men = [start.men.at(-1)!], women = [start.women.at(-1)!];
  for (let year = from; year < to; year += 1) {
    const path = typeof future === "function" ? future(year) : future;
    const now = { men: men.at(-1)!, women: women.at(-1)! }, rates = deathRates(path, year);
    const next = bySex((sex) => survivors(now[sex], rates[sex]).map((n, age) => Math.max(0, n + path.migration[sex][age]!)));
    const births = birthsPerWoman(path, year) * mothers(now.women, next.women);
    next.men[0] = births * path.births.alive.men;
    next.women[0] = births * path.births.alive.women;
    men.push(next.men);
    women.push(next.women);
  }
  return { place: start.place, from, men, women };
}

/** Deaths per person during a year. */
export function deathRates({ longevity }: Path, year: number): BySex<Ages> {
  const { rates, fall, drift } = longevity, ahead = year - longevity.year;
  return bySex((sex) => rates[sex].map((rate, age) => rate * Math.exp(drift * Math.sqrt(ahead) - fall[sex][age]! * ahead)));
}

export function birthsPerWoman({ births }: Path, year: number): number {
  return births.perWoman * Math.exp(births.drift * Math.sqrt(year - births.year));
}

/**
 * Women who can have the births of a year: those aged 20 to 39, on average over the year, one twentieth of them for each year of age. Births by the real
 * age of the mother are not among our figures.
 */
export const mothers = (before: Ages, after: Ages): number => (sum(before, 20, 40) + sum(after, 20, 40)) / 2 / 20;

/** Those of `people` who live until the next 1 January, by their age then. Nobody is 0 yet. */
export function survivors(people: Ages, rates: Ages): Ages {
  const next = new Float64Array(OLDEST + 1);
  // Between two birthdays half of the year is spent at the old age and half at the new one.
  for (let age = 1; age <= OLDEST; age += 1) next[age] = people[age - 1]! * Math.exp(-(rates[age - 1]! + rates[age]!) / 2);
  next[OLDEST]! += people[OLDEST]! * Math.exp(-rates[OLDEST]!);
  return next;
}

/** Years still to live on average at this age, if the death rates of today stayed as they are. */
export function lifeExpectancy(rates: Ages, from = 0): number {
  let alive = 1, years = 0;
  for (let age = from; age < OLDEST; age += 1) {
    const after = alive * Math.exp(-rates[age]!);
    years += (alive - after) / rates[age]!;
    alive = after;
  }
  return years + alive / rates[OLDEST]!;
}
