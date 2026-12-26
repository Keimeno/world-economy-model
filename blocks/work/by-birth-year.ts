// Which share of people will be at work if those born in the same years stay together: the people of 30 to 34 in five years are those of 25 to 29 today,
// plus the step that others took between these ages. Nothing after `knownUntil` is used. Rules of the test: replays/work/RULES.md, part A.
import { bySex, GROUPS, groupOf, NO_WORK_FROM, type BySex, type WorkHistory } from "./history.ts";
import { agesAt, byLawAlone, inside, logit, PRIME, rates, share, type Settings, type Shares } from "./rates.ts";

export type BirthYearSettings = {
  /** The step from one age group to the next is the average of the last so many years. */
  readonly stepYears: number;
  /** What men of 25 to 54 did on average in the same years is taken out of the steps: it moves with the economy. */
  readonly withoutCycle: boolean;
  /** So much of the distance from today's shares is kept. */
  readonly kept: number;
  /** The average with the rule that follows ages. */
  readonly both: boolean;
};

/** Years between two groups, and so the time after which everybody has moved up by one. */
const STEP = 5;
/** Everybody younger stays as they are. */
const FIRST = GROUPS.indexOf(25);
const mean = (list: readonly number[]): number => list.reduce((a, b) => a + b, 0) / list.length;

export function ratesByBirthYear(
  history: WorkHistory, knownUntil: number, retirementAge: (birthYear: number) => number, settings: BirthYearSettings, byAge?: Settings,
): (year: number) => Shares {
  const { years, start, moved } = agesAt(history, knownUntil, retirementAge), known = new Set(years);
  /** Log odds of a group, as if the retirement age of the start had held then. */
  const level = (sex: "men" | "women", group: number, year: number): number =>
    logit(inside(history.shares.get(year)![sex][group]!)) - byLawAlone(moved, sex, group, start, year);
  const pairs = years.filter((year) => year > start - settings.stepYears && known.has(year - STEP));
  if (pairs.length === 0) throw new Error(`no two years of work ${STEP} years apart known until ${knownUntil}`);
  const cycle = settings.withoutCycle ? mean(pairs.flatMap((year) => PRIME.map((group) => level("men", group, year) - level("men", group, year - STEP)))) : 0;
  const steps = bySex((sex) => GROUPS.map((_, group) =>
    (group < FIRST ? 0 : mean(pairs.map((year) => level(sex, group, year) - level(sex, group - 1, year - STEP))) - cycle)));
  const now = bySex((sex) => GROUPS.map((_, group) => level(sex, group, start)));

  /** Everybody `times` groups further on. */
  const after = (times: number): BySex<readonly number[]> => bySex((sex) => {
    let row: readonly number[] = now[sex];
    for (let i = 0; i < times; i += 1) row = row.map((x, group) => (group < FIRST ? x : row[group - 1]! + steps[sex][group]!));
    return row;
  });
  const other = settings.both ? rates(history, knownUntil, retirementAge, byAge).middle : undefined;

  return (year) => {
    const ahead = year - start;
    if (ahead < 0) throw new Error(`${year} is before the last known year ${start}`);
    const whole = Math.floor(ahead / STEP), part = ahead / STEP - whole, [below, above] = [after(whole), after(whole + 1)], rival = other?.(year);
    return bySex((sex) => Float64Array.from({ length: 101 }, (_, age) => {
      if (age < GROUPS[0] || age >= NO_WORK_FROM) return 0;
      const base = moved(sex, age, year);
      if (ahead === 0) return base;
      const group = groupOf(age), change = below[sex][group]! * (1 - part) + above[sex][group]! * part - now[sex][group]!;
      const own = logit(inside(base)) + settings.kept * change;
      return share(rival ? (own + logit(inside(rival[sex][age]!))) / 2 : own);
    }));
  };
}
