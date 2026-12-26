// Option of the block: people who were outside the system pay in and get pensions for it. Off by default (README.md).
import type { Paid, Profile } from "./points.ts";

type Sex = "men" | "women";
/** Points of one living person of a birth year by a year. */
export type Points = (sex: Sex, born: number, year: number) => number;

/**
 * The pensions of `paid` and those of the new members. A new member starts, falls ill and leaves a widow or widower like everybody of the same birth year, so
 * the new pensions are to the old ones as the points earned by new members (`joined`) are to those of the others (`usual`).
 */
export function withJoined(paid: Paid, profile: Profile, joined: Points, usual: Points): Paid {
  const ratio = (sex: Sex, born: number, year: number) => {
    const points = joined(sex, born, year);
    return points === 0 ? 0 : points / usual(sex, born, year);
  };
  return (sex, age, year) => {
    const { old, disabled } = paid(sex, age, year), born = year - age, own = ratio(sex, born, year);
    const widowed = profile.widowed[sex][age]! * (1 + profile.trend.widowed[sex]) ** (year - profile.year) * ratio(sex === "men" ? "women" : "men", born, year);
    return { old: old * (1 + own) + widowed, disabled: disabled * (1 + own) };
  };
}
