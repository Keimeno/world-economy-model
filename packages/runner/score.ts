// Scores of ranges against what came. Smaller is better, and saying anything other than what one believes makes the expected score worse.
// Interval score and CRPS are formulas 43 and 21 of Gneiting and Raftery, "Strictly proper scoring rules, prediction, and estimation" (2007).
// Scores of cases are averaged by shock: many countries in 2020, or many forecasts of the same year, count as one case.
import type { Range } from "./ranges.ts";

/** Score of an 80% range: its width, plus ten times the distance if the outcome lies outside (2 / (1 - 0.8) = 10). */
export const intervalScore = (range: Range, outcome: number): number => range.high - range.low + 10 * outside(range, outcome);

/** 1 if the outcome lies in the range, else 0. The average is the share of ranges that held; it should be 0.8. */
export const hit = (range: Range, outcome: number): number => 1 - Math.sign(outside(range, outcome));

/** Distance from the range, 0 inside it. A missing outcome stays "not a number", so that `average` refuses it instead of counting a miss. */
const outside = ({ low, high }: Range, outcome: number): number => Math.max(0, low - outcome, outcome - high);

/** Score of all three points, the average of their pinball losses: a miss costs more on the side where the outcome should rarely be. */
export const pinball = ({ low, middle, high }: Range, outcome: number): number =>
  (pinballAt(0.1, low, outcome) + pinballAt(0.5, middle, outcome) + pinballAt(0.9, high, outcome)) / 3;

/** Loss of one point that should have this share of all outcomes below it. */
const pinballAt = (share: number, point: number, outcome: number): number =>
  outcome < point ? (1 - share) * (point - outcome) : share * (outcome - point);

/**
 * Score of a whole set of draws (CRPS): their average distance from the outcome, minus half their average distance from each other. A single
 * draw scores its plain miss, so a forecast without a range can be compared with one that has a range. Compare sets of the same size: n draws
 * of the truth itself score 1/n worse than the truth, which is 11% with 9 past misses and next to nothing with 2,000 draws.
 */
export const crps = (draws: ArrayLike<number>, outcome: number): number => {
  const sorted = Float64Array.from(draws).sort();
  const n = sorted.length;
  if (n === 0) throw new Error("no draws, no score");
  let fromOutcome = 0;
  let fromEachOther = 0;
  sorted.forEach((x, i) => {
    fromOutcome += Math.abs(x - outcome) / n;
    fromEachOther += (2 * (2 * i + 1 - n) * x) / n ** 2; // in sorted order this adds up the distances of all pairs
  });
  return fromOutcome - fromEachOther / 2;
};

/** Name of the shock a case shares with others, for example the year. Where neighbouring years share one too, name the block of years instead. */
export type Shock = string | number;

/** Average over shocks. `shocks[i]` is the shock behind `scores[i]`. */
export const average = (scores: readonly number[], shocks: readonly Shock[]): number => mean(byShock(scores, shocks));

export type Skill = {
  /** 0.1 means a score 10% better than that of the reference, less than 0 means worse. */
  readonly better: number;
  /** Over shocks, not over cases. Infinite if all hangs on one shock, because one shock says nothing about the next. */
  readonly standardError: number;
  /** Number of shocks. With few of them use the limits of Student's t, with one degree of freedom less, not the normal ones. */
  readonly shocks: number;
};

/** Compares two forecasts of the same cases, scored in the same way. */
export const skill = (own: readonly number[], reference: readonly number[], shocks: readonly Shock[]): Skill => {
  const a = byShock(own, shocks);
  const b = byShock(reference, shocks);
  const [sumA, sumB, n] = [sum(a), sum(b), a.length];
  if (sumB === 0) throw new Error("the reference never missed, so nothing can be better and no skill can be worked out");
  // Leave out one shock at a time and see how much the skill moves. With few shocks this comes closer to the truth than the usual formula.
  const without = a.map((x, i) => 1 - (sumA - x) / (sumB - b[i]!));
  const middle = mean(without);
  const standardError = Math.sqrt((n - 1) * mean(without.map((x) => (x - middle) ** 2)));
  return { better: 1 - sumA / sumB, standardError: Number.isFinite(standardError) ? standardError : Infinity, shocks: n };
};

/** One average per shock, so that every shock has the same weight however many cases it has. */
const byShock = (scores: readonly number[], shocks: readonly Shock[]): number[] => {
  if (scores.length === 0) throw new Error("no cases, no average");
  if (scores.length !== shocks.length) throw new Error(`every score needs its shock, but there are ${scores.length} scores and ${shocks.length} shocks`);
  if (!scores.every(Number.isFinite)) throw new Error("every score has to be a number");
  return Array.from(Map.groupBy(scores, (_, i) => String(shocks[i])).values(), mean); // 2020 and "2020" are one year
};

const sum = (x: readonly number[]): number => x.reduce((total, v) => total + v, 0);

const mean = (x: readonly number[]): number => sum(x) / x.length;
