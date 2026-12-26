// The law as it stands in one run. Two things of a setting become ages only here: a regular age that follows how long people live in this run, and other ages
// that keep their distance to it.
import { bySex } from "../../blocks/people/history.ts";
import { deathRates, lifeExpectancy, type Path } from "../../blocks/people/project.ts";
import type { KnownPensionLaw } from "../../rules/de/pension/law.ts";
import link from "./life-link.json" with { type: "json" };
import type { PensionSetting } from "./levers/types.ts";

/** Years still to live at the age that the rule looks at, by calendar year. */
export type LifeByYear = (year: number) => number;
/** For checks that need no run: nobody lives longer than today. */
export const AS_TODAY: LifeByYear = () => 0;
/** The first birth year that any rule on later ages has named. */
const FIRST_BORN = 1950;
/** Keeps a whole month from falling short by the computer's own rounding. */
const HAIR = 1e-9;

/** Men and women count alike. Before the first year of the path life expectancy is taken as in that year. */
export function lifeIn(path: Path): LifeByYear {
  const known = new Map<number, number>();
  return (year) => {
    const at = Math.max(path.longevity.year, year);
    if (!known.has(at)) {
      const rates = deathRates(path, at), { men, women } = bySex((sex) => lifeExpectancy(rates[sex], link.lifeExpectancyAt));
      known.set(at, (men + women) / 2);
    }
    return known.get(at)!;
  };
}

/** Months on top of the regular age by birth year: changes add up unrounded, and only whole months count. They fall if life gets shorter. */
export function addedMonths(share: (birthYear: number) => number, life: LifeByYear): (birthYear: number) => number {
  const table = (born: number) => life(born + link.yearsAfterBirth - link.tableYearsOld), added = new Map([[FIRST_BORN, 0]]);
  return (born) => {
    for (let b = FIRST_BORN + added.size; b <= born; b += 1) {
      const part = share(b);
      added.set(b, added.get(b - 1)! + (part === 0 ? 0 : part * 12 * (table(b) - table(b - 1))));
    }
    const months = added.get(born) ?? 0;
    return Math.trunc(months + Math.sign(months) * HAIR) + 0; // no minus zero
  };
}

export function lawInRun({ law, ageFollowsLife, beforeRegularAge = {} }: PensionSetting, life: LifeByYear): KnownPensionLaw {
  if (!ageFollowsLife && !beforeRegularAge.earliest && !beforeRegularAge.after45Years) return law;
  const added = ageFollowsLife ? addedMonths(ageFollowsLife, life) : () => 0;
  const retirementAge = (born: number) => law.retirementAge(born) + added(born);
  const distance = (which: "earliest" | "after45Years", born: number, old: number) => {
    const months = beforeRegularAge[which]?.(born) ?? "none";
    return months === "none" ? old : retirementAge(born) - months;
  };
  return {
    ...law, retirementAge,
    longInsuredAge: (born) => distance("after45Years", born, law.longInsuredAge(born)),
    earliestAge: (sex, born) => distance("earliest", born, law.earliestAge(sex, born)),
  };
}
