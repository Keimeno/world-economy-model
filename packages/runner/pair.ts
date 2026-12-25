// Runs a model on draws. Two settings are compared on the same draws: what is uncertain in both runs cancels out, what remains is the change.
import { columnName, type Columns } from "./draws.ts";

/** Reads one drawn value: draw("births"), or draw("pay", 2030) for one year of a path. */
export type Draw = (name: string, year?: number) => number;

/** A calculation with named outcomes. The setting is what we decide, such as a law; the draw is everything uncertain. */
export type Model<Setting> = (setting: Setting, draw: Draw) => Readonly<Record<string, number>>;

export type Pair = {
  readonly before: Float64Array;
  readonly after: Float64Array;
  /** After minus before, draw by draw. */
  readonly change: Float64Array;
};

/** Both settings on the same draws. The range of a change comes from `change`, never from the ranges of the two runs. */
export const pair = <Setting>(model: Model<Setting>, before: Setting, after: Setting, draws: Columns): Record<string, Pair> => {
  const first = run(model, before, draws);
  const second = run(model, after, draws);
  const names = [...new Set([...Object.keys(first), ...Object.keys(second)])];
  return Object.fromEntries(names.map((name) => [name, compare(name, first[name], second[name])]));
};

const compare = (name: string, before: Float64Array | undefined, after: Float64Array | undefined): Pair => {
  if (!before || !after) throw new Error(`only one of the two runs gives "${name}"`);
  return { before, after, change: after.map((x, i) => x - before[i]!) };
};

/** One setting on every draw: a column per outcome. */
export const run = <Setting>(model: Model<Setting>, setting: Setting, draws: Columns): Columns => {
  const rows = Array.from({ length: countOf(draws) }, (_, i) => model(setting, readerOf(draws, i)));
  const names = [...new Set(rows.flatMap((row) => Object.keys(row)))];
  return Object.fromEntries(names.map((name) => [name, Float64Array.from(rows, (row, i) => numberOf(name, row[name], i))]));
};

const numberOf = (name: string, x: number | undefined, i: number): number => {
  if (x === undefined || !Number.isFinite(x)) throw new Error(`draw ${i} gives no number for "${name}", but ${x}`);
  return x;
};

const readerOf = (draws: Columns, i: number): Draw => (name, year) => {
  const column = draws[columnName(name, year)];
  if (!column) throw new Error(`nothing is drawn for "${columnName(name, year)}"`);
  return column[i]!;
};

/** Without anything uncertain, one run is enough. */
const countOf = (draws: Columns): number => {
  const lengths = [...new Set(Object.values(draws).map((column) => column.length))];
  if (lengths.length > 1 || lengths[0] === 0) throw new Error(`every column needs the same number of draws, at least one, not ${lengths.join(" and ")}`);
  return lengths[0] ?? 1;
};

/**
 * Which input decides: how closely the order of its draws follows the order of the outcome (rank correlation of Spearman, -1 to 1), strongest
 * first. Use separate draws for this: values that move together cannot be told apart.
 */
export const ranks = (inputs: Columns, outcome: ArrayLike<number>): { readonly name: string; readonly link: number }[] => {
  const order = placesOf(outcome);
  return Object.entries(inputs)
    .map(([name, column]) => ({ name, link: correlation(placesOf(column), order) }))
    .sort((a, b) => Math.abs(b.link) - Math.abs(a.link));
};

/** The place of every number from smallest to largest. Equal numbers share the average of their places. */
const placesOf = (numbers: ArrayLike<number>): Float64Array => {
  if (Array.from(numbers).some(Number.isNaN)) throw new Error("what is not a number has no place in an order");
  const order = Array.from(numbers, (_, i) => i).sort((a, b) => numbers[a]! - numbers[b]!);
  const places = new Float64Array(order.length);
  let first = 0;
  while (first < order.length) {
    let next = first + 1;
    while (next < order.length && numbers[order[next]!] === numbers[order[first]!]) next += 1;
    for (let i = first; i < next; i += 1) places[order[i]!] = (first + next - 1) / 2;
    first = next;
  }
  return places;
};

/** 0 if one of the two never moves. */
const correlation = (x: Float64Array, y: Float64Array): number => {
  if (x.length !== y.length) throw new Error(`cannot compare ${x.length} draws with ${y.length}`);
  const middle = (x.length - 1) / 2; // the average place, with and without ties
  let both = 0;
  let ofX = 0;
  let ofY = 0;
  x.forEach((place, i) => {
    both += (place - middle) * (y[i]! - middle);
    ofX += (place - middle) ** 2;
    ofY += (y[i]! - middle) ** 2;
  });
  return ofX > 0 && ofY > 0 ? both / Math.sqrt(ofX * ofY) : 0;
};
