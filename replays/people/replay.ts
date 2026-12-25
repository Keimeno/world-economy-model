// Puts the forecast back to past dates, next to what came and to a simple rule. replay.test.ts scores it and keeps the tables in blocks/people/README.md true.
import { OLDEST, readHistory, sum, type History, type PlaceFile } from "../../blocks/people/history.ts";
import { SETTINGS, type Settings } from "../../blocks/people/learn.ts";
import { projectWithRanges, type Range } from "../../blocks/people/ranges.ts";

export const GROUPS = ["under 20", "20 to 64", "65 to 84", "85 and older"];
const FROM = [0, 20, 65, 85, OLDEST + 1];
export const AHEAD = [5, 10, 15, 20];
/** None from 2015 on: those years are locked until the one final test (replays/de-pensions/README.md). */
export const STARTS = [1980, 1985, 1990, 1995, 2000, 2005, 2010];
/** Settings were chosen on starts up to this one. */
export const CHOSEN_UP_TO = 2000;

type Row = readonly number[];
/** One entry for each of the four groups. */
export type Four<T = number> = readonly T[];

export type Case = {
  readonly place: string;
  readonly start: number;
  readonly ahead: number;
  readonly came: Four;
  readonly simple: Four;
  readonly apart: Four<Range>;
  readonly together: Four<Range>;
};

/** Men and women together, ages 0 to 84 and everybody from 85 on, as the office counted them. */
export function counted(file: PlaceFile, year: number): Row | undefined {
  const rows = [file.population.men[year], file.population.women[year]].filter((row) => row !== undefined);
  if (rows.length < 2 || rows.some((row) => row.length < 86)) return undefined;
  const all = Array.from({ length: 86 }, (_, age) => sum(rows.map((row) => (age < 85 ? row[age]! : sum(row, 85)))));
  return all.every((n) => n > 0) ? all : undefined;
}

const inGroup = (row: ArrayLike<number>, group: number): number => sum(row, FROM[group]!, Math.min(FROM[group + 1]!, row.length));
export const fourOf = (row: Row): Four => GROUPS.map((_, group) => inGroup(row, group));

/**
 * The rule of backtests/population/cohort.py: every five-year step, each age shrinks or grows as the same ages did in the last five years, and there are as
 * many children under 5 as today. The rule stops at 84; here those aged 80 and older become those aged 85 and older in the same way.
 */
export function simpleRule(file: PlaceFile, start: number, ahead: number): Four | undefined {
  const now = counted(file, start), before = counted(file, start - 5);
  if (!now || !before) return undefined;
  const older = (row: Row, age: number) => (age < 85 ? row[age - 5]! : sum(row, 80));
  let row = now;
  for (let step = 5; step <= ahead; step += 5) {
    const last = row;
    row = now.map((n, age) => (age < 5 ? n : (older(last, age) * n) / older(before, age)));
  }
  return fourOf(row);
}

/** Every start of one place that has ten years of deaths before it, five years of people for the simple rule, and an outcome after it. */
export function casesOf(file: PlaceFile, starts: readonly number[] = STARTS, settings: Settings = SETTINGS): Case[] {
  const history = readHistory(file);
  return starts.filter((start) => canLearn(history, start)).flatMap((start) => {
    const { range } = projectWithRanges(history, start, start + AHEAD.at(-1)!, settings);
    return AHEAD.flatMap((ahead) => {
      const came = counted(file, start + ahead), simple = simpleRule(file, start, ahead);
      if (!came || !simple) return [];
      const four = GROUPS.map((_, group) => range(({ men, women }, i) => inGroup(men[i]!, group) + inGroup(women[i]!, group), ahead));
      return [{ place: file.place, start, ahead, came: fourOf(came), simple, apart: four.map((r) => r.apart), together: four.map((r) => r.together) }];
    });
  });
}

function canLearn(history: History, start: number): boolean {
  const years = [...history.deaths.keys()].filter((y) => y < start && history.people.has(y) && history.people.has(y + 1) && !history.breaks.has(y + 1));
  return years.length >= 10 && history.people.has(start);
}

/** How far outcomes were from the simple rule, as a factor, with the year in which that was known. Its range at a start comes from those known by then. */
export function simpleMisses(files: readonly PlaceFile[]): { known: number; ahead: number; factors: Four }[] {
  const starts = Array.from({ length: 60 }, (_, i) => 1965 + i);
  return files.flatMap((file) => starts.flatMap((start) => AHEAD.flatMap((ahead) => {
    const came = counted(file, start + ahead), simple = came && simpleRule(file, start, ahead);
    return came && simple ? [{ known: start + ahead, ahead, factors: fourOf(came).map((n, i) => n / simple[i]!) }] : [];
  })));
}
