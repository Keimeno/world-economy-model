// How the six countries stand in the comparison: which rules, when a full pension starts, and which parts are saved up.
import { country as austria } from "../../cases/at/country.ts";
import { country as germany } from "../../cases/de/country.ts";
import { countryWith as denmarkWith } from "../../cases/dk/country.ts";
import { country as france } from "../../cases/fr/country.ts";
import { countryWith as netherlandsWith, oecdFigure, TODAY, type Setting } from "../../cases/nl/country.ts";
import { country as sweden } from "../../cases/se/country.ts";
import type { Country, WorkingLife } from "../../packages/lives/index.ts";
import { firstOf, inLaw, LAW as FRENCH } from "../../rules/fr/pension/law.ts";
import points from "../../rules/de/pension/points.json" with { type: "json" };
import { everywhere, type Place } from "./economy.ts";

/** There is no single Dutch contribution to works pensions. Here it is the OECD's 18.6% above the threshold of the tax rules, not that of one fund. */
export const DUTCH: Setting = { ...TODAY, rate: oecdFigure("contribution_rate_accounts", "occupational"), threshold: "works_threshold_tax" };
/** What is left when savings become a pension, the same for Danish and Dutch funds. In Sweden the insurer's interest is already after costs. */
export const KEPT = everywhere("assumption_annuity_factor");

export const COUNTRIES: Readonly<Record<Place, Country>> = {
  DE: germany, AT: austria, NL: netherlandsWith(DUTCH), FR: france, SE: sweden, DK: denmarkWith({ kept: KEPT }),
};

const SAVED: Partial<Record<Place, readonly string[]>> = { NL: ["works"], SE: ["premium", "works"], DK: ["atp", "occupational"] };
/** Saved in funds, or paid by those who work today, with contributions or taxes. */
export const isSaved = (place: Place, part: string): boolean => SAVED[place]?.includes(part) ?? false;

export const FROM = everywhere("career_start_age");
export const { birthYears: BIRTH_YEARS, partTime: PART_TIME, agesAtBirth: AGES_AT_BIRTH } = points.typicalLives;
const partTimeAt = (age: number): boolean => age >= PART_TIME.fromAge && age < PART_TIME.fromAge + PART_TIME.years;

/** The typical lives of views/PENSION-LIVES.md, but in multiples of the average pay of a full-time worker. */
export const LIVES = {
  "average": { payAt: () => 1, births: [] },
  "half": { payAt: () => 0.5, births: [] },
  "1.5 times": { payAt: () => 1.5, births: [] },
  "part time, 2 children": { payAt: (age: number) => (partTimeAt(age) ? PART_TIME.pay : 1), births: AGES_AT_BIRTH },
} as const satisfies Record<string, { readonly payAt: (age: number) => number; readonly births: readonly number[] }>;
export type Kind = keyof typeof LIVES;
export const KINDS = Object.keys(LIVES) as Kind[];

/** Work from 22 without a gap up to the start of the pension. */
export function lifeOf(kind: Kind, birthYear: number, startAge: number): WorkingLife {
  const { payAt, births } = LIVES[kind];
  return { name: kind, birthYear, from: FROM, pay: Array.from({ length: Math.ceil(startAge / 12 - FROM) }, (_, i) => payAt(FROM + i)), births };
}

/**
 * The first day of a pension that the law does not cut, in months of age. That is the regular age, but in France everybody may start at 64 or a little
 * earlier, and the pension is only whole after 43 years of work and children, or at 67.
 */
export function startOf(place: Place, birthYear: number, children = 0, country: Country = COUNTRIES[place]): number {
  const regular = country.regularAge(birthYear);
  if (place !== "FR") return regular;
  const rule = (what: string, day = firstOf(birthYear + Math.floor(regular / 12))): number => inLaw(FRENCH, what, day);
  const ofWork = rule("fullQuarters", firstOf(birthYear)) - children * rule("childQuarters");
  return Math.min(Math.max(regular, FROM * 12 + 3 * ofWork), rule("fullRateAge"));
}
