// Option of the block: the volume of each year by the year in which pensions started, for a law in which old pensions rise in another way than new ones.
import { yearAverage, type Paid, type Profile } from "./points.ts";
import type { People } from "../people/types.ts";

/**
 * One row for each year from `from` on. The first number of a row are the pensions that started before `from`, the next those of `from` itself, and so on.
 * What one living person of a birth year gets more than a year ago has started in between; if it is less, all of its parts shrink alike.
 */
export function volumeByStart(people: People, profile: Profile, paid: Paid, from: number): number[][] {
  const last = people.from + people.men.length - 2, rows = Array.from({ length: last - from + 1 }, (_, i) => Array<number>(i + 2).fill(0));
  for (const sex of ["men", "women"] as const) {
    const widowed = profile.widowed[sex], trend = 1 + profile.trend.widowed[sex], persons = rows.map((_, i) => yearAverage(people, from + i)[sex]);
    const perPerson = (age: number, year: number) => {
      const { old, disabled } = paid(sex, age, year);
      return old + disabled + widowed[age]! * trend ** (year - profile.year);
    };
    for (let born = from - 1 - (widowed.length - 1); born <= last; born += 1) {
      const parts = [born < from ? perPerson(from - 1 - born, from - 1) : 0];
      let before = parts[0]!;
      for (let year = Math.max(from, born); year <= last && year - born < widowed.length; year += 1) {
        const now = perPerson(year - born, year);
        while (parts.length < year - from + 2) parts.push(0);
        if (now >= before) parts[year - from + 1] = now - before;
        else parts.forEach((x, i) => (parts[i] = (x * now) / before));
        const alive = persons[year - from]![year - born]!;
        parts.forEach((x, i) => (rows[year - from]![i]! += alive * x));
        before = now;
      }
    }
  }
  return rows;
}
