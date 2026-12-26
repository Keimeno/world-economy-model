// The ages at which an old-age pension could start before the general earliest age, by birth year (early-ages.json).
import early from "./early-ages.json" with { type: "json" };

type Months = Readonly<Record<string, number>>;
const table = (months: Months) => {
  const years = Object.keys(months).map(Number);
  return { months, first: years[0]!, last: years.at(-1)! };
};
const TODAY = { men: table(early.men.months), women: table(early.women.months) };
const UNTIL_2007 = {
  men: table({ ...early.men.months, ...early.until2007.men }),
  women: table({ ...early.women.months, ...early.until2007.women }),
};

/** In months. The law shows in its regular ages which of the two tables holds. */
export function earliestAge(sex: "men" | "women", birthYear: number, retirementAge: (birthYear: number) => number): number {
  // The law that raised the regular age for those born in 1964 to 67 also kept the earliest age at 63 instead of lowering it to 62.
  const { months, first, last } = (retirementAge(1964) === 65 * 12 ? UNTIL_2007 : TODAY)[sex];
  return months[Math.min(Math.max(birthYear, first), last)]!;
}
