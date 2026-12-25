// Uncertain numbers. Low and high are the 10% and 90% points, the middle is the 50% point: 8 of 10 outcomes should lie between low and high.

export type Limits = {
  /** Real limits only: a share stays between 0 and 1. */
  readonly min?: number;
  readonly max?: number;
};

export type Range = Limits & {
  readonly low: number;
  readonly middle: number;
  readonly high: number;
};

/** The 90% point of the standard normal distribution. */
const Z90 = 1.2815515655446004;

/** The value that belongs to a standard normal number. Each side of the middle has its own width, and beyond low and high the tails go on. */
export const value = (range: Range, z: number): number => {
  const width = z < 0 ? range.middle - range.low : range.high - range.middle;
  return within(range, range.middle + (z / Z90) * width);
};

export const within = ({ min = -Infinity, max = Infinity }: Limits, x: number): number => Math.min(max, Math.max(min, x));

/** Refuses a range that contradicts itself. Comparing with something that is not a number gives false, so that is refused as well. */
export const checkRange = (name: string, range: Range): void => {
  const { low, middle, high, min = -Infinity, max = Infinity } = range;
  const fits = min <= low && low <= middle && middle <= high && high <= max && Number.isFinite(high - low);
  if (!fits) throw new Error(`${name}: needs min <= low <= middle <= high <= max, but is ${JSON.stringify(range)}`);
};

/**
 * The 10%, 50% and 90% points of many numbers. They are counted so that a new number falls inside in 8 of 10 cases even when there are only
 * 9 old ones, as with past misses. With fewer than 9 nobody has seen the tails, and the range is too narrow.
 */
export const rangeOf = (numbers: ArrayLike<number>): Range => {
  const sorted = Float64Array.from(numbers).sort(); // puts whatever is not a number last
  if (!Number.isFinite(sorted[0]) || !Number.isFinite(sorted.at(-1))) throw new Error("a range needs at least one number, and only finite ones");
  const point = (share: number): number => {
    const place = within({ min: 0, max: sorted.length - 1 }, share * (sorted.length + 1) - 1);
    const before = sorted[Math.floor(place)]!;
    const after = sorted[Math.ceil(place)]!;
    return before + (place - Math.floor(place)) * (after - before);
  };
  return { low: point(0.1), middle: point(0.5), high: point(0.9) };
};
