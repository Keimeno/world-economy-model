// The second try of RULES.md, part A: the rule that follows ages, leaning on what other countries did. Works on five-year groups, without single ages.
import { bySex, GROUPS, total, midYear, type BySex } from "../../blocks/work/history.ts";
import { inside, logit, PRIME, SETTINGS, share } from "../../blocks/work/rates.ts";
import { places } from "./versions.ts";

/** Fifteen to 64: the tables have no usable count beyond. */
export const AGES = GROUPS.slice(0, -1);
export type Groups = BySex<readonly number[]>;
/** One country: people and people at work by group, for every year with both. */
export type Country = { readonly code: string; readonly people: ReadonlyMap<number, Groups>; readonly working: ReadonlyMap<number, Groups> };
export type Version = { readonly own: number; readonly catchUp: number };

export const VERSIONS: readonly Version[] = [1, 0.5, 0].flatMap((own) => [0, 0.01, 0.02, 0.04].map((catchUp) => ({ own, catchUp })));
export const nameOf = ({ own, catchUp }: Version): string => `${own * 100}% own trend, ${catchUp * 100}% catching up a year`;
/** The rule in use. */
export const IN_USE = 0;
const YEARS = SETTINGS.trendYears, AT_LEAST = 5, OLDER = GROUPS.indexOf(55), TO_10_PERCENT = 1.2816;
/** Share of the others that lie below the level to which a country catches up. */
const AHEAD_OF = 0.8;
const mean = (list: readonly number[]): number => list.reduce((a, b) => a + b, 0) / list.length;

/** The European countries of the first try. */
export const europe = (until: number): Country[] => places(until).map(({ code, people, employees }) => ({
  code,
  working: new Map([...employees].map(([year, row]) => [year, bySex((sex) => row[sex].slice(0, AGES.length))])),
  people: new Map([...employees.keys()].map((year) => [year, bySex((sex) => {
    const row = midYear(people[sex][year - people.from]!);
    return AGES.map((from) => total(row, from, from + 5));
  })])),
}));

const odds = ({ people, working }: Country, year: number): Groups =>
  bySex((sex) => AGES.map((_, group) => logit(inside(working.get(year)![sex][group]! / people.get(year)![sex][group]!))));
const has = ({ working }: Country, from: number, to: number): boolean =>
  Array.from({ length: to - from + 1 }, (_, i) => from + i).every((year) => working.has(year));
/** Groups that have a trend. Men of 25 to 54 move with the economy, and people under 25 stay as they are. */
const moves = (sex: "men" | "women", group: number): boolean => group >= OLDER || (sex === "women" && PRIME.includes(group));

/** Yearly trend by group: women of 25 to 54 without what men of that age did, everybody from 55 on as it was. */
function trendOf(country: Country, start: number): Groups {
  const now = odds(country, start), then = odds(country, start - YEARS), cycle = mean(PRIME.map((group) => now.men[group]! - then.men[group]!));
  return bySex((sex) => AGES.map((_, group) => (moves(sex, group) ? (now[sex][group]! - then[sex][group]! - (group >= OLDER ? 0 : cycle)) / YEARS : 0)));
}

/** The level that a fifth of the countries reach or exceed. */
function high(levels: readonly number[]): number {
  const sorted = levels.toSorted((a, b) => a - b), place = AHEAD_OF * (sorted.length - 1), below = Math.floor(place);
  return sorted[below]! + (place - below) * ((sorted[below + 1] ?? sorted[below]!) - sorted[below]!);
}

export type Case = {
  readonly place: string;
  readonly start: number;
  readonly ahead: number;
  readonly came: number;
  /** Growth of the number of people at work: every version, then "stays". */
  readonly said: readonly number[];
  /** 80% range as factors on the middle of each version. */
  readonly low: readonly number[];
  readonly high: readonly number[];
};

export function casesOf(all: readonly Country[], outcomes: { readonly from: number; readonly to: number }, horizons: readonly number[]): Case[] {
  const starts = [...new Set(all.flatMap(({ working }) => [...working.keys()]))].sort((a, b) => a - b);
  return starts.flatMap((start) => {
    const known = all.filter((country) => has(country, start - YEARS, start));
    const trends = new Map(known.map((country) => [country, trendOf(country, start)]));
    const levels = new Map(known.map((country) => [country, odds(country, start)]));
    return known.flatMap((country) => {
      const others = known.filter((other) => other !== country);
      if (others.length < AT_LEAST) return [];
      const usual = bySex((sex) => AGES.map((_, group) => mean(others.map((other) => trends.get(other)![sex][group]!))));
      const target = bySex((sex) => AGES.map((_, group) => high(others.map((other) => levels.get(other)![sex][group]!))));
      const now = levels.get(country)!, own = trends.get(country)!, swing = swingOf(country, start);
      const work = (year: number, at: (sex: "men" | "women", group: number) => number): number =>
        mean((["men", "women"] as const).flatMap((sex) => AGES.map((_, group) => at(sex, group) * country.people.get(year)![sex][group]!)));
      const counted = (year: number) => work(year, (sex, group) => country.working.get(year)![sex][group]! / country.people.get(year)![sex][group]!);
      const settled = (ahead: number) => start + ahead >= outcomes.from && start + ahead <= outcomes.to && country.working.has(start + ahead);
      return horizons.filter(settled).map((ahead): Case => {
        const faded = (SETTINGS.trendKept * (1 - SETTINGS.trendKept ** ahead)) / (1 - SETTINGS.trendKept), year = start + ahead, before = counted(start);
        const surprise = TO_10_PERCENT * swing.size * Math.sqrt(ahead + ahead ** 2 / swing.years);
        const rule = ({ own: weight, catchUp }: Version, extra: number) => work(year, (sex, group) => {
          const level = now[sex][group]!, trend = weight * own[sex][group]! + (1 - weight) * usual[sex][group]!;
          const gap = moves(sex, group) ? Math.max(0, target[sex][group]! - level) * (1 - (1 - catchUp) ** ahead) : 0;
          return share(level + trend * faded + gap + extra);
        }) / before;
        const middle = VERSIONS.map((version) => rule(version, 0));
        return {
          place: country.code, start, ahead, came: counted(year) / before,
          said: [...middle, work(year, (sex, group) => share(now[sex][group]!)) / before],
          low: VERSIONS.map((version, i) => rule(version, -surprise) / middle[i]!), high: VERSIONS.map((version, i) => rule(version, surprise) / middle[i]!),
        };
      });
    });
  });
}

/** How much the share of men of 25 to 54 moved from year to year up to the start, as in blocks/work/rates.ts. */
function swingOf(country: Country, start: number): { readonly size: number; readonly years: number } {
  const years = [...country.working.keys()].filter((year) => year <= start).sort((a, b) => a - b);
  const level = (year: number) => mean(PRIME.map((group) => odds(country, year).men[group]!));
  const steps = years.slice(1).map((year, i) => (level(year) - level(years[i]!)) / Math.sqrt(year - years[i]!));
  return { size: Math.sqrt(mean(steps.map((step) => step ** 2))), years: steps.length };
}
