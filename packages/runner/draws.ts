// Draws of uncertain values. A random number depends only on its key: the seed, the number of the draw and a name. So the order of calls changes
// nothing, one more uncertain value leaves all others as they were, and two runs of a model see exactly the same draws.
import { checkRange, type Limits, type Range, value, within } from "./ranges.ts";

/** An uncertain value with one number for every year. */
export type UncertainPath = Limits & {
  readonly from: number;
  /** The middle of every year. Index 0 is the year `from`. */
  readonly trend: readonly number[];
  /** A range around 0: the error that stays the same in all years. */
  readonly levelError: Range;
  /** A range around 0: the error that every year adds, the first one included. */
  readonly yearlyError: Range;
  /**
   * Share of the yearly errors so far that stays: with 1 they add up to a random walk around the trend, with 0 an odd year is forgotten in the
   * next. Growth rates need 0 or little: the level that grows by them is then a random walk already.
   */
  readonly memory: number;
};

/** Values that move together. In { "strong economy": { pay: 1, unemployed: -1 } } a strong economy pushes pay up and the unemployed down. */
export type Themes = Readonly<Record<string, Readonly<Record<string, 1 | -1>>>>;

export type Options = {
  /** A whole number. */
  readonly seed: number;
  /** Number of draws. */
  readonly n: number;
  /** False: every value is drawn on its own. True: the values of a theme move together. An answer shows both. */
  readonly together: boolean;
  readonly themes: Themes;
};

/** One column of draws per name. */
export type Columns = Readonly<Record<string, Float64Array>>;

/** Name of a column: "births", or "pay 2030" for one year of a path. */
export const columnName = (name: string, year?: number): string => (year === undefined ? name : `${name} ${year}`);

/** Draws every input n times. A path gets one column per year. */
export const draws = (inputs: Readonly<Record<string, Range | UncertainPath>>, options: Options): Columns => {
  const { seed, n, themes } = options;
  if (!Number.isInteger(seed) || !Number.isInteger(n) || n < 1) throw new Error(`needs a whole seed and at least one draw, not seed ${seed} and ${n} draws`);
  checkThemes(Object.keys(inputs), themes);
  const all = Object.entries(inputs).flatMap(([name, input]) => columnsOf(name, input, options));
  const columns = Object.fromEntries(all);
  if (Object.keys(columns).length < all.length) throw new Error('two inputs give the same column, for example "pay 2030" and the path "pay"');
  return columns;
};

const columnsOf = (name: string, input: Range | UncertainPath, { seed, n, together, themes }: Options): [string, Float64Array][] => {
  const { key, direction } = together ? driverOf(name, themes) : { key: name, direction: 1 };
  const normal = (year?: number) => Float64Array.from({ length: n }, (_, draw) => direction * noise(seed, draw, columnName(key, year)));
  if ("trend" in input) return pathColumns(name, input, normal);
  checkRange(name, input);
  return [[name, normal().map((z) => value(input, z))]];
};

const pathColumns = (name: string, path: UncertainPath, normal: (year?: number) => Float64Array): [string, Float64Array][] => {
  checkPath(name, path);
  const level = normal().map((z) => value(path.levelError, z));
  let walk = level.map(() => 0);
  return path.trend.map((trend, i) => {
    const year = path.from + i;
    const z = normal(year);
    walk = walk.map((soFar, draw) => path.memory * soFar + value(path.yearlyError, z[draw]!));
    return [columnName(name, year), walk.map((error, draw) => within(path, trend + level[draw]! + error))];
  });
};

/** What moves a value when values move together: its theme, in one direction or the other. Without a theme it stays on its own. */
const driverOf = (name: string, themes: Themes): { key: string; direction: number } => {
  const found = Object.entries(themes).find(([, members]) => Object.hasOwn(members, name));
  return found ? { key: `theme ${found[0]}`, direction: found[1][name]! } : { key: name, direction: 1 };
};

const checkThemes = (names: readonly string[], themes: Themes): void => {
  const members = Object.values(themes).flatMap((theme) => Object.entries(theme));
  for (const [name, direction] of members) {
    if (!names.includes(name)) throw new Error(`a theme moves "${name}", but nothing of that name is drawn`);
    if (Math.abs(direction) !== 1) throw new Error(`"${name}" needs the direction 1 or -1 in its theme`);
    if (members.filter(([other]) => other === name).length > 1) throw new Error(`"${name}" is in more than one theme`);
  }
};

const checkPath = (name: string, path: UncertainPath): void => {
  checkRange(`${name}, levelError`, path.levelError);
  checkRange(`${name}, yearlyError`, path.yearlyError);
  if (![path.from, path.memory, ...path.trend].every(Number.isFinite)) throw new Error(`${name}: first year, memory and trend must be numbers`);
  if (path.trend.some((x) => within(path, x) !== x)) throw new Error(`${name}: the trend leaves its own limits`);
};

/** A standard normal number that belongs to this key alone. */
export const noise = (seed: number, draw: number, name: string): number => {
  const [a, b] = scramble([textNumber(name, 0x811c9dc5), textNumber(name, 0x01234567)], [draw, seed]);
  return Math.sqrt(-2 * Math.log((a + 0.5) / 2 ** 32)) * Math.cos((2 * Math.PI * b) / 2 ** 32); // Box and Muller; 0.5 because 0 has no logarithm
};

/** A text as 32 bits (FNV-1a). It is used twice with different starts, because in 3 million names 1,792 pairs shared one number and none shared both. */
const textNumber = (text: string, start: number): number => {
  let sum = start;
  for (let i = 0; i < text.length; i += 1) sum = Math.imul(sum ^ text.charCodeAt(i), 0x01000193);
  return sum;
};

const TURNS = [13, 15, 26, 6, 17, 29, 16, 24];

/**
 * Turns a key and a counter into 64 bits that look random: Threefry-2x32 with 20 rounds, by Salmon and others, "Parallel random numbers: as easy
 * as 1, 2, 3" (2011). Not our own invention on purpose: it is widely used, and its authors publish test values.
 */
export const scramble = (key: readonly [number, number], counter: readonly [number, number]): [number, number] => {
  const keys = [key[0], key[1], 0x1bd11bda ^ key[0] ^ key[1]];
  let a = (counter[0] + key[0]) | 0;
  let b = (counter[1] + key[1]) | 0;
  for (let round = 1; round <= 20; round += 1) {
    const turn = TURNS[(round - 1) % 8]!;
    a = (a + b) | 0;
    b = ((b << turn) | (b >>> (32 - turn))) ^ a;
    if (round % 4 === 0) {
      const time = round / 4; // every fourth round the key goes in again, each time in another order
      a = (a + keys[time % 3]!) | 0;
      b = (b + keys[(time + 1) % 3]! + time) | 0;
    }
  }
  return [a >>> 0, b >>> 0];
};
