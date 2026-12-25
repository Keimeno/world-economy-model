// The ages at which an old-age pension could start before the general earliest age, by birth year (early-ages.json).
import early from "./early-ages.json" with { type: "json" };

/** In months. The law shows in its regular ages which of the two tables holds. */
export function earliestAge(sex: "men" | "women", birthYear: number, retirementAge: (birthYear: number) => number): number {
  // The law that raised the regular age for those born in 1964 to 67 also kept the earliest age at 63 instead of lowering it to 62.
  const before2007 = retirementAge(1964) === 65 * 12;
  const months: Readonly<Record<string, number>> = { ...early[sex].months, ...(before2007 ? early.until2007[sex] : {}) };
  const years = Object.keys(months).map(Number);
  return months[Math.min(Math.max(birthYear, years[0]!), years.at(-1)!)]!;
}
