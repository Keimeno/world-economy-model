// What the levers for benefits and for families share. A plan is kept as single numbers by year, like the one for taxes in tax.ts, and becomes the law of one
// household at the end: a split among all members of the family and a floor under basic support depend on who lives there.
import { yearOf } from "../../../packages/questions/index.ts";
import { needOfAdults, singleParentShare, standardNeedOfChild } from "../../../rules/de/benefits/basic-support.ts";
import type { Household } from "../../../rules/de/benefits/household.ts";
import { benefitLaw, type BenefitLaw, type HouseholdLaw } from "../../../rules/de/benefits/law.ts";
import type { TaxLaw } from "../../../rules/de/tax/law.ts";
import { cornersOf, tariffFrom } from "../../../rules/de/tax/tariff.ts";
import { inYear, JULY, type PensionLever as NotedLever } from "./steps.ts";
import type { HouseholdSetting, Setting } from "./types.ts";

type Value = number | "none";
type Numbers = {
  /** Standard needs of basic support, euros a month. Grown-up children at home are not covered (rules/de/benefits/household.ts). */
  readonly single: Value;
  readonly partner: Value;
  readonly childFrom14: Value;
  readonly childFrom6: Value;
  readonly childUnder6: Value;
  /** Share of all pay that is kept next to basic support. Today's law has bands instead. */
  readonly payKept: Value;
  /** Basic support with rent for one adult, at least; more for others by the scale below. */
  readonly floor: Value;
  readonly housingBenefit: Value;
  /** Euros a month for each child. */
  readonly childBenefit: Value;
  /** Euros a year for each child, both parents together, care and education included. */
  readonly childTaxAllowance: Value;
  /** Euros a year for a single parent with one child. */
  readonly singleParentRelief: Value;
  /** How much of a person each child counts when income is split for the tax. */
  readonly splitWeight: Value;
};
type Name = keyof Numbers;
/** The numbers that a question changes, by year. All others are those of the law. */
type BenefitPlan = HouseholdSetting & { readonly benefitPlan?: Readonly<Partial<Record<Name, (year: number) => Value>>> };

/** The law of benefits that was in force on the day the question starts from. The pension law remembers that day. */
const lawOf = ({ pensions }: Setting): BenefitLaw => benefitLaw(pensions.law.knownOn);

function numbersOf(law: BenefitLaw): Numbers {
  const [single, partner, , childFrom14, childFrom6, childUnder6] = law.standardNeeds as [number, number, number, number, number, number];
  return {
    single, partner, childFrom14, childFrom6, childUnder6, payKept: "none", floor: "none", housingBenefit: 1, childBenefit: law.childBenefit,
    childTaxAllowance: 2 * (law.childAllowance + law.childCareAllowance), singleParentRelief: law.singleParentTaxRelief, splitWeight: 0,
  };
}

const valueIn = (setting: Setting, name: Name, year: number): Value =>
  (setting.households as BenefitPlan).benefitPlan?.[name]?.(year) ?? numbersOf(lawOf(setting))[name];

const FOR_ALL = "All benefits that are due are applied for and paid for the whole year. Savings are not looked at.";
/** Numbers that a law may do without. */
const MAY_BE_MISSING: readonly Name[] = ["payKept", "floor"];

/** A lever that moves one number. Income is worked out for whole years: a change counts from the first year in whose middle it holds. */
export function benefitLever(name: Name, ...notes: readonly string[]): NotedLever {
  return {
    part: "households",
    now: (setting, day) => valueIn(setting, name, yearOf(day) + (day.slice(5) > JULY ? 1 : 0)),
    apply: (setting, change) => {
      const before: BenefitPlan = setting.households;
      const households: BenefitPlan = {
        ...before, benefitPlan: { ...before.benefitPlan, [name]: (year: number) => inYear(change, year, JULY) ?? valueIn(setting, name, year) },
      };
      return { ...setting, households };
    },
    notes: [FOR_ALL, ...notes],
    none: MAY_BE_MISSING.includes(name),
  };
}

export type PlannedBenefits = {
  readonly law: BenefitLaw;
  readonly floor: number;
  readonly splitWeight: number;
};

/** The benefits of one year with everything a question changes in them. */
export function plannedBenefits(setting: Setting, year: number): PlannedBenefits {
  const today = lawOf(setting), at = (name: Name): number => orNothing(valueIn(setting, name, year)), kept = valueIn(setting, "payKept", year);
  const law: BenefitLaw = {
    ...today, ...(kept === "none" ? {} : keptFromTheFirstEuro(kept)),
    standardNeeds: [at("single"), at("partner"), today.standardNeeds[2]!, at("childFrom14"), at("childFrom6"), at("childUnder6")],
    housingFactor: at("housingBenefit") * today.housingFactor,
    childBenefit: at("childBenefit"), childAllowance: at("childTaxAllowance") / 2 - today.childCareAllowance, singleParentTaxRelief: at("singleParentRelief"),
  };
  return { law, floor: at("floor"), splitWeight: at("splitWeight") };
}
const orNothing = (value: Value): number => (value === "none" ? 0 : value);

/** One band from nothing to infinity. */
const keptFromTheFirstEuro = (share: number): Pick<BenefitLaw, "earnedIncomeFree" | "earnedIncomeBands" | "earnedIncomeShares"> =>
  ({ earnedIncomeFree: 0, earnedIncomeBands: [0, Infinity, Infinity, Infinity, Infinity], earnedIncomeShares: [share, 0, 0] });

/** Both laws as they hold for one household. */
export function lawFor(tax: TaxLaw, { law, floor, splitWeight }: PlannedBenefits, household: Household): HouseholdLaw {
  const share = unitsOf(household, splitWeight) / household.adults.length;
  return { tax: share === 1 ? tax : stretched(tax, share), benefits: floor === 0 ? law : withFloor(law, floor, household) };
}

/** By how many people income is divided before the tax curve is used. */
export const unitsOf = ({ adults, children }: Household, splitWeight: number): number => adults.length + splitWeight * children.length;

/** Tax on a part of the income, times the number of parts, is the tax of a curve whose corners lie that much further out. */
function stretched(tax: TaxLaw, times: number): TaxLaw {
  const corners = cornersOf(tax), out = (from: number) => from * times;
  return { ...tax, ...tariffFrom({ ...corners, basicAllowance: out(corners.basicAllowance), secondZoneFrom: out(corners.secondZoneFrom),
    topRateFrom: out(corners.topRateFrom), highestRateFrom: out(corners.highestRateFrom) }) };
}

/** The OECD scale: 1 for the first adult, for everybody else from 14 years on and for younger children (statistics office, glossary "Äquivalenzeinkommen"). */
const SCALE = { from14: 0.5, younger: 0.3 }, FROM_14 = 14;

/** Raises the standard need of the adults until support with rent reaches the floor. What is more than the floor stays. */
function withFloor(law: BenefitLaw, floor: number, { adults, children, rent, heating }: Household): BenefitLaw {
  const ages = children.map(({ age }) => age), young = ages.filter((age) => age < FROM_14).length, others = adults.length - 1 + ages.length - young;
  const need = needOfAdults(law, adults.length, ages) + ages.reduce((sum, age) => sum + standardNeedOfChild(law, age), 0) + rent + heating;
  const missing = Math.max(0, floor * (1 + SCALE.from14 * others + SCALE.younger * young) - need);
  const [single, partner, ...rest] = law.standardNeeds as [number, number, ...number[]];
  const raised = adults.length === 2 ? [single, partner + missing / 2] : [single + missing / (1 + singleParentShare(law, ages)), partner];
  return { ...law, standardNeeds: [...raised, ...rest] };
}
