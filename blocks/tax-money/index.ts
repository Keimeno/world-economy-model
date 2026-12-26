// What a tax brings, from a table that shows taxpayers by class of income: how many there are and how much they have together. No country and no law here:
// the tax comes in as a function. Nobody changes what they do because of the tax. Plus is always more money for the state.

/** One class of a statistic. The first may be open below (`from` -Infinity), the last one above (`to` Infinity). */
export type IncomeClass = { readonly from: number; readonly to: number; readonly count: number; readonly sum: number };
/** So many taxpayers with exactly this income. */
export type Point = { readonly income: number; readonly count: number };

/** How incomes are spread within a class. All of them keep its number and its sum. */
export const SPREADS = ["all at the mean", "two flat parts", "one straight line"] as const;
export type Spread = (typeof SPREADS)[number];

/** A class as single points. `steps`: how many points for each part of it. */
export function pointsOf(group: IncomeClass, spread: Spread, steps: number): Point[] {
  const { from, to, count, sum } = group, mean = sum / count;
  if (count === 0) return [];
  if (!(mean >= from && mean <= to)) throw new Error(`a mean income of ${mean} does not fit into the class from ${from} to ${to}`);
  if (spread === "all at the mean" || from === -Infinity || mean === from || mean === to) return [{ income: mean, count }];
  if (to === Infinity) return openAbove(from, mean, count, steps);
  return spread === "two flat parts" ? twoFlatParts(group, mean, steps) : straightLine(group, mean, steps);
}

/** Evenly spread from the lower end to the mean, and evenly from there to the upper end; the shares of the two parts give the mean. */
function twoFlatParts({ from, to, count }: IncomeClass, mean: number, steps: number): Point[] {
  const below = (to - mean) / (to - from);
  return [...evenly(from, mean, count * below, steps), ...evenly(mean, to, count * (1 - below), steps)];
}
const evenly = (from: number, to: number, count: number, steps: number): Point[] =>
  Array.from({ length: steps }, (_, i) => ({ income: from + ((i + 0.5) / steps) * (to - from), count: count / steps }));

/** The number of people rises or falls in a straight line through the class. A mean too far from the middle for that needs the two flat parts. */
function straightLine(group: IncomeClass, mean: number, steps: number): Point[] {
  const { from, to, count } = group, middle = (from + to) / 2, slope = (6 * (mean - middle)) / (to - from), parts = 2 * steps;
  if (Math.abs(slope) > 1) return twoFlatParts(group, mean, steps);
  const line = evenly(from, to, count, parts).map(({ income }) => ({ income, weight: 1 + slope * ((2 * (income - middle)) / (to - from)) }));
  return keepMean(line.map(({ income, weight }) => ({ income, count: (count * weight) / parts })), from, mean);
}

/** Above the last limit incomes thin out as Pareto found: the same share of those above any income has twice that income. */
function openAbove(from: number, mean: number, count: number, steps: number): Point[] {
  const power = mean / (mean - from), parts = 2 * steps;
  return keepMean(Array.from({ length: parts }, (_, i) => ({ income: from * (1 - (i + 0.5) / parts) ** (-1 / power), count: count / parts })), from, mean);
}

/** Points stand for pieces of a curve, so their mean is a little off. The distances from the lower end are stretched to make up for it. */
function keepMean(points: readonly Point[], from: number, mean: number): Point[] {
  const count = total(points.map((point) => point.count)), found = total(points.map((point) => point.count * point.income)) / count;
  const stretch = (mean - from) / (found - from);
  return points.map((point) => ({ income: from + (point.income - from) * stretch, count: point.count }));
}

const total = (list: readonly number[]): number => list.reduce((sum, x) => sum + x, 0);

/** The same people in another year: each income times one factor, the number of people times another. */
export const carried = (points: readonly Point[], factor: { readonly income: number; readonly people: number }): Point[] =>
  points.map(({ income, count }) => ({ income: income * factor.income, count: count * factor.people }));

/** Money of all points together. */
export const moneyOf = (points: readonly Point[], tax: (income: number) => number): number => total(points.map(({ income, count }) => count * tax(income)));

/**
 * A deduction that some have as a flat amount and others above it. What is above is spread so that each further euro is claimed by the same share
 * of those left (`excess`: how much more than the flat amount they claim on average).
 */
export type Deduction = { readonly flat: number; readonly flatShare: number; readonly higherShare: number; readonly excess: number };

/** By how much the average deduction of one person moves with another flat amount, kept apart for the two kinds of people. */
export function deductionChange({ flat, excess }: Deduction, newFlat: number): { readonly flat: number; readonly higher: number } {
  const more = newFlat - flat;
  if (more <= 0) return { flat: more, higher: 0 }; // who has the flat amount today may have expenses below it: nobody counts them
  return { flat: more, higher: excess > 0 ? more - excess * (1 - Math.exp(-more / excess)) : more };
}

export type Part<Name extends string, Money> = { readonly name: Name; readonly money: Money };

/** Changes one after the other, each on top of those before it. So the parts add up to the whole, and what two of them do together falls to the later one. */
export function inOrder<Name extends string, Law, Money>(
  start: Law, steps: readonly { readonly name: Name; readonly law: Law }[], money: (law: Law) => Money, less: (after: Money, before: Money) => Money,
): Part<Name, Money>[] {
  let before = money(start);
  return steps.map(({ name, law }) => {
    const after = money(law), part = { name, money: less(after, before) };
    before = after;
    return part;
  });
}
