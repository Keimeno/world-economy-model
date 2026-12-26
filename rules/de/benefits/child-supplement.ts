// Child benefit (Kindergeld), child supplement (Kinderzuschlag, section 6a BKGG) and the advance on maintenance for single parents
// (Unterhaltsvorschuss, UhVorschG). All amounts are euros a month.
// Not covered: savings, half a year of past income (the month handed in counts as typical), children who live in two homes.

import { countedIncomeOfAdult, needOfAdults, standardNeedOfChild, type NeedyAdult } from "./basic-support.ts";
import type { BenefitLaw } from "./law.ts";
import { sum, wholeEuros } from "./money.ts";

export type SupplementFamily = {
  readonly adults: readonly [NeedyAdult] | readonly [NeedyAdult, NeedyAdult];
  readonly children: readonly { readonly age: number; /** Maintenance, advance on it, own counted pay. */ readonly otherIncome: number }[];
  /** Rent with all side costs and heating. */
  readonly housing: number;
};

export type ChildSupplement = {
  /** For all children together, in whole euros. */
  readonly payment: number;
  /** The part of each child: what income of the parents takes away is shared in proportion (section 6a (6), DA-KiZ C.3.2.1.3). */
  readonly ofChildren: readonly number[];
  /** Need of the parents alone, up to which their income lowers nothing. */
  readonly needOfParents: number;
  readonly countedPay: number;
  readonly countedOther: number;
};

/** The supplement by income. Whether a family may have it also depends on its needs: see household.ts. */
export function childSupplement(law: BenefitLaw, { adults, children, housing }: SupplementFamily): ChildSupplement {
  const housingShare = housing / (adults.length + children.length);
  const checked = children.map((child) => {
    const lowered = law.supplementCountedShare * child.otherIncome;
    const need = standardNeedOfChild(law, child.age) + housingShare;
    const above = lowered + law.childBenefit - need;
    return { supplement: Math.max(0, law.childSupplement - lowered), above: Math.max(0, above), inNeed: above < 0 };
  });
  const inNeed = checked.filter((child) => child.inNeed);
  const forAdults = needOfAdults(law, adults.length, children.map(({ age }) => age));
  const needOfParents = forAdults + housingPart(law, adults.length, inNeed.length) * (housing - (children.length - inNeed.length) * housingShare);
  const minor = children.some(({ age }) => age < law.childNeedAges[2]!);
  // Child benefit that a child does not need counts as income of the parent.
  const leftOver = sum(checked.map(({ above }) => Math.min(above, law.childBenefit)));
  const counted = adults.map((adult, i) => countedIncomeOfAdult(law, i === 0 ? { ...adult, otherIncome: adult.otherIncome + leftOver } : adult, minor));
  const income = { countedPay: sum(counted.map(({ pay }) => pay)), countedOther: sum(counted.map(({ other }) => other)) };
  const gross = sum(adults.map(({ grossPay, otherIncome }) => grossPay + otherIncome));
  const enough = gross >= law.supplementLeastIncome[adults.length === 2 ? 0 : 1]!;
  const all = enough ? sum(inNeed.map(({ supplement }) => supplement)) : 0;
  const payment = wholeEuros(Math.max(0, all - reduction(law, { needOfParents, ...income })));
  const ofChildren = checked.map(({ inNeed: counts, supplement }) => (counts && all > 0 ? (payment * supplement) / all : 0));
  return { payment, ofChildren, needOfParents, ...income };
}

/** Pay above the need of the parents counts by a share, all other income in full. Pay is taken to be what lies above (section 6a (6)). */
export function reduction(law: BenefitLaw, { needOfParents, countedPay, countedOther }: Omit<ChildSupplement, "payment" | "ofChildren">): number {
  const otherAbove = Math.max(0, countedOther - needOfParents);
  const payAbove = Math.max(0, countedPay + Math.min(0, countedOther - needOfParents));
  return otherAbove + law.supplementCountedShare * payAbove;
}

/** Part of the housing costs that counts for the parents. The table of the family benefits office ends with ten children. */
function housingPart(law: BenefitLaw, adults: number, children: number): number {
  if (children === 0) return 1;
  const part = (adults === 2 ? law.supplementHousingCouple : law.supplementHousingSingle)[children - 1];
  if (part === undefined) throw new Error(`no part of the housing costs for parents of ${children} children`);
  return part;
}

/**
 * Advance on maintenance for a child of a single parent: the least maintenance less child benefit less what the other parent pays
 * (section 2 UhVorschG). From 12 years on there are conditions: see household.ts.
 */
export function maintenanceAdvance(law: BenefitLaw, age: number, paidByOtherParent: number): number {
  const stage = law.maintenanceAges.findIndex((end) => age < end);
  const least = law.minimumMaintenance[stage];
  if (least === undefined || !(age >= 0)) return 0;
  return Math.max(0, Math.ceil(least - law.childBenefit - paidByOtherParent));
}
