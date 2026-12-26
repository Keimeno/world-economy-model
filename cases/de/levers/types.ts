// What a question can move in Germany. One file per lever, named like the lever in timeline/levers*.csv. Format of questions: questions/README.md.
import type { KnownPensionLaw } from "../../../rules/de/pension/law.ts";
import type { TaxLaw } from "../../../rules/de/tax/law.ts";

/** One change, already checked: numbers in the unit of the lever, days as 2032-01-01. */
export type Change = {
  readonly lever: string;
  readonly place: string;
  readonly from: number | "none";
  readonly to: number | "none";
  readonly starts: string;
  /** The day the last group has the new value; the same as `starts` for a change at one stroke. */
  readonly fullFrom: string;
  readonly ends?: string;
};

/** More or fewer people at work than in the middle case, in points of all people of these ages. */
export type MoreWork = { readonly fromAge: number; readonly toAge: number; readonly points: (year: number) => number };

/** Everything that decides about the pension system: the law, and assumptions a question may set. Anything left out is as in the middle case. */
export type PensionSetting = {
  readonly law: KnownPensionLaw;
  /** Regular age that follows life expectancy: share of every added year of life that goes into work, by birth year. ../law-in-run.ts turns it into ages. */
  readonly ageFollowsLife?: (birthYear: number) => number;
  /** Other ages that keep a distance to the regular age: months before it, by birth year. "none": the age of the law stays. */
  readonly beforeRegularAge?: { readonly [age in "earliest" | "after45Years"]?: (birthYear: number) => number | "none" };
  /** Share taken off for each month a pension starts before the regular age, by birth year. Left out: as in the law of today. */
  readonly earlyDeduction?: (birthYear: number) => number;
  /** Net migration, people a year. */
  readonly netMigration?: (year: number) => number;
  readonly moreWork: readonly MoreWork[];
  /** Federal money on top of the law, million euros a year in money of that year. */
  readonly moreFederal: (year: number) => number;
  /** People outside the pension insurance who have to join it: new civil servants, and new self-employed people without a scheme of their own. */
  readonly covers: {
    readonly civilServants?: Cover;
    readonly selfEmployed?: Cover;
    /** First year of a business that counts as new. Left out: the year in which the self-employed start to pay. */
    readonly newSince?: number;
  };
  /** In these years pensions in payment follow prices and not the pension value; new pensions still start at the pension value. */
  readonly followPrices?: { readonly from: number; readonly to?: number };
};
/** The years in which new people pay in. `share`: only so many of them, for comparison with papers that say so. */
export type Cover = { readonly from: number; readonly to?: number; readonly share?: number };

export type HouseholdSetting = { readonly tax: TaxLaw };
export type Setting = { readonly pensions: PensionSetting; readonly households: HouseholdSetting };

export type Lever = {
  /** Which calculator answers. */
  readonly part: keyof Setting;
  /** What holds on a day without the change, in the unit of the lever; "none" if there is no such rule. For ages: for those who reach the age that day. */
  readonly now: (setting: Setting, day: string) => number | "none";
  readonly apply: (setting: Setting, change: Change) => Setting;
};
