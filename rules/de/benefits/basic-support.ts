// Basic support for people of working age (SGB II): Bürgergeld, since 1 July 2026 Grundsicherungsgeld. All amounts are euros a month.
// Housing costs count as they are handed in: whether the office accepts them depends on the town. Health and care insurance are paid by the
// office and need no money of the household. Not covered: savings, schooling and training grants, illness, pregnancy, electric water heating.

import type { BenefitLaw } from "./law.ts";
import { cents, sum } from "./money.ts";

export type NeedyAdult = {
  readonly grossPay: number;
  /** Pay less tax and contributions. */
  readonly netPay: number;
  /** Money that is not pay, less tax and contributions on it. */
  readonly otherIncome: number;
};
export type NeedyChild = {
  readonly age: number;
  readonly childBenefit: number;
  /** Maintenance, advance on maintenance and the like. */
  readonly otherIncome: number;
};
export type NeedyHousehold = {
  readonly adults: readonly [NeedyAdult] | readonly [NeedyAdult, NeedyAdult];
  readonly children: readonly NeedyChild[];
  /** Rent with all side costs and heating, as far as the office accepts them. */
  readonly housing: number;
  /** Extra needs that the office accepted for the adults, such as an expensive diet. */
  readonly otherNeeds?: number;
};

export type BasicSupport = {
  /** Needs of everybody who cannot live on income of their own: children who can are left out. */
  readonly need: number;
  readonly countedIncome: number;
  readonly payment: number;
  /** Extra payment for children on top of the needs (section 72). */
  readonly childBonus: number;
  /** Children who cover their own need and so do not belong to the needy household (section 7 (3) no. 4). */
  readonly childrenOnTheirOwn: number;
};

export function basicSupport(law: BenefitLaw, { adults, children, housing, otherNeeds = 0 }: NeedyHousehold): BasicSupport {
  const housingShare = cents(housing / (adults.length + children.length));
  const checked = children.map((child) => {
    const need = standardNeedOfChild(law, child.age) + housingShare;
    const own = child.childBenefit + child.otherIncome;
    return { ...child, need, own, onItsOwn: own >= need };
  });
  const inside = checked.filter(({ onItsOwn }) => !onItsOwn);
  const needForAdults = needOfAdults(law, adults.length, children.map(({ age }) => age)) + otherNeeds + adults.length * housingShare;
  const need = needForAdults + sum(inside.map((child) => child.need));
  // Child benefit that a child does not need counts as income of the parent, but no other money of the child (section 11 (1) sentence 5).
  const leftOver = sum(checked.filter(({ onItsOwn }) => onItsOwn).map((child) => Math.min(child.childBenefit, child.own - child.need)));
  const countedIncome = countedIncomeOfAdults(law, adults, leftOver, hasMinor(law, children)) + sum(inside.map(({ own }) => own));
  const payment = cents(Math.max(0, need - countedIncome));
  const withBonus = payment > 0 ? checked.filter((child) => child.otherIncome < child.need).length : 0;
  return { need, countedIncome, payment, childBonus: withBonus * law.childBonus, childrenOnTheirOwn: children.length - inside.length };
}

/** Standard need of a child in the household of its parents (section 23 no. 1, section 20 (2) sentence 2). */
export function standardNeedOfChild(law: BenefitLaw, age: number): number {
  const [level4, level3] = [law.standardNeeds[3]!, law.standardNeeds[2]!];
  const level = [law.standardNeeds[5]!, law.standardNeeds[4]!, level4, level3][law.childNeedAges.findIndex((end) => age < end)];
  if (level === undefined || !(age >= 0)) throw new Error(`a child of ${age} does not belong to the household of its parents`);
  return level;
}

/** Standard needs of one adult or a couple with the extra need of single parents, without housing (section 20 (2), (4), section 21 (3)). */
export function needOfAdults(law: BenefitLaw, adults: number, agesOfChildren: readonly number[]): number {
  const [alone, partner] = law.standardNeeds;
  return adults === 2 ? 2 * partner! : alone! + cents(alone! * singleParentShare(law, agesOfChildren));
}

export function singleParentShare(law: BenefitLaw, agesOfChildren: readonly number[]): number {
  const [small, perChild, most] = law.singleParentNeedShares as [number, number, number];
  const [youngEnd, schoolEnd] = law.singleParentNeedAges as [number, number];
  const minors = agesOfChildren.filter((age) => age < law.childNeedAges[2]!);
  const school = minors.filter((age) => age < schoolEnd).length;
  const first = minors.some((age) => age < youngEnd) || school === 2 || school === 3 ? small : 0;
  return Math.max(first, Math.min(most, perChild * minors.length));
}

/** The part of pay that a household may keep (section 11b (2) and (3)). It depends on gross pay and comes off net pay. */
export function earnedIncomeAllowance(law: BenefitLaw, grossPay: number, parentOfMinor: boolean): number {
  const edges = law.earnedIncomeBands;
  const ends = [edges[1]!, edges[2]!, parentOfMinor ? edges[4]! : edges[3]!];
  const inBands = ends.map((end, i) => law.earnedIncomeShares[i]! * Math.max(0, Math.min(grossPay, end) - edges[i]!));
  return Math.min(grossPay, law.earnedIncomeFree) + sum(inBands);
}

/**
 * Pay that counts, and other income less a lump sum for insurance (section 11b, section 6 of the regulation).
 * The part of pay that stays free already holds the lump sum. Whoever earns less than the lump sum takes the rest of it off other income
 * (BA orders on sections 11 to 11b SGB II, number 11.155).
 */
export function countedIncomeOfAdult(law: BenefitLaw, adult: NeedyAdult, parentOfMinor: boolean): { readonly pay: number; readonly other: number } {
  const pay = Math.max(0, adult.netPay - earnedIncomeAllowance(law, adult.grossPay, parentOfMinor));
  const lumpSumLeft = Math.max(0, law.insuranceLumpSum - Math.min(adult.grossPay, law.earnedIncomeFree));
  const other = Math.max(0, adult.otherIncome - lumpSumLeft);
  return { pay, other };
}

function countedIncomeOfAdults(law: BenefitLaw, adults: readonly NeedyAdult[], leftOverChildBenefit: number, parentOfMinor: boolean): number {
  const counted = adults.map((adult, i) => {
    const received = i === 0 ? adult.otherIncome + leftOverChildBenefit : adult.otherIncome;
    return countedIncomeOfAdult(law, { ...adult, otherIncome: received }, parentOfMinor);
  });
  return cents(sum(counted.map(({ pay, other }) => pay + other)));
}

const hasMinor = (law: BenefitLaw, children: readonly { readonly age: number }[]): boolean => children.some(({ age }) => age < law.childNeedAges[2]!);

/** What one breach of duty costs: a share of the standard need, for some months (sections 31a and 31b). `nth` is 1 for the first within a year. */
export function cutForBreach(law: BenefitLaw, standardNeed: number, nth: number): { readonly perMonth: number; readonly months: number } {
  if (!Number.isInteger(nth) || nth < 1) throw new Error(`not a count of breaches: ${nth}`);
  const at = Math.min(nth, law.breachCuts.length) - 1;
  return { perMonth: cents(law.breachCuts[at]! * standardNeed), months: law.breachMonths[at]! };
}
