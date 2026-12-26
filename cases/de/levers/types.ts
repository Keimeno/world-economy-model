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
  /** Regular age in months by birth year that follows life expectancy: share of every year of longer life at 65 that goes into work, from this year on. */
  readonly ageFollowsLife?: { readonly share: number; readonly from: number };
  /** Net migration, people a year. */
  readonly netMigration?: (year: number) => number;
  readonly moreWork: readonly MoreWork[];
  /** Federal money on top of the law, million euros a year in money of that year. */
  readonly moreFederal: (year: number) => number;
  /** New civil servants, and self-employed people without a compulsory scheme of their own, pay in from this year on. */
  readonly covers: { readonly civilServantsFrom?: number; readonly selfEmployedFrom?: number };
  /** From this year on pensions in payment follow prices and not the pension value; new pensions still start at the pension value. */
  readonly followPricesFrom?: number;
};

export type HouseholdSetting = { readonly tax: TaxLaw };
export type Setting = { readonly pensions: PensionSetting; readonly households: HouseholdSetting };

export type Lever = {
  /** Which calculator answers. */
  readonly part: keyof Setting;
  /** What holds on a day without the change, in the unit of the lever; "none" if there is no such rule. For ages the day stands for those who reach the age then. */
  readonly now: (setting: Setting, day: string) => number | "none";
  readonly apply: (setting: Setting, change: Change) => Setting;
};
