// What the tax levers share. A plan is kept as single numbers by year and becomes a law only at the end: halfway through, brackets that fit
// together after all changes may still contradict each other, and the order of the changes must not matter.
import { yearOf } from "../../../packages/questions/index.ts";
import type { TaxLaw } from "../../../rules/de/tax/law.ts";
import { cornersOf, tariffFrom, type TariffCorners } from "../../../rules/de/tax/tariff.ts";
import { inYear, JULY, type PensionLever as NotedLever } from "./steps.ts";
import type { HouseholdSetting } from "./types.ts";

type Value = number | "none";
type Extras = {
  readonly solidarityRate: Value;
  /** For one person, twice that for a couple. */
  readonly solidarityFreeTax: Value;
  readonly workExpenses: Value;
  readonly extraRateFrom: Value;
  readonly extraRate: Value;
  readonly paymentPerPerson: Value;
};
type Numbers = { readonly [Name in keyof TariffCorners]: Value } & Extras;
type Name = keyof Numbers;

/** The numbers that a question changes, by year. All others are those of `tax`. */
export type HouseholdPlan = HouseholdSetting & { readonly plan?: Readonly<Partial<Record<Name, (year: number) => Value>>>; readonly planFrom?: number };

const numbersOf = (tax: TaxLaw): Numbers => ({
  ...cornersOf(tax), solidarityRate: tax.solidarityRate, solidarityFreeTax: tax.solidarityExemptionSingle, workExpenses: tax.employeeLumpSum,
  extraRateFrom: "none", extraRate: "none", paymentPerPerson: "none",
});
const valueIn = ({ tax, plan }: HouseholdPlan, name: Name, year: number): Value => plan?.[name]?.(year) ?? numbersOf(tax)[name];

const FOR_ALL = "Nobody works more or less, marries, moves or earns other pay because of the tax.";

/** A lever that moves one number of the tax law. Taxes are worked out for whole years: a change counts from the first year in whose middle it holds. */
export function taxLever(name: Name, ...notes: readonly string[]): NotedLever {
  return {
    part: "households",
    now: ({ households }, day) => valueIn(households, name, yearOf(day) + (day.slice(5) > JULY ? 1 : 0)),
    apply: (setting, change) => {
      const before: HouseholdPlan = setting.households, first = yearOf(change.starts);
      const households: HouseholdPlan = {
        ...before, planFrom: Math.min(first, before.planFrom ?? first),
        plan: { ...before.plan, [name]: (year: number) => inYear(change, year, JULY) ?? valueIn(before, name, year) },
      };
      return { ...setting, households };
    },
    notes: [FOR_ALL, ...notes],
    none: true, // where a curve needs its number, taxContradictions() says so
  };
}

/** The law of one year with everything a question changes in it. */
export type PlannedLaw = {
  readonly law: TaxLaw;
  /** One more step of the rate, on taxable income between `from` and `to`. */
  readonly step: { readonly from: number; readonly to: number; readonly rate: number };
  readonly paymentPerPerson: number;
};

/** The curve is always drawn from its corners, also for today's law, so that a difference never holds a rounding of the printed coefficients. */
export function plannedLaw(households: HouseholdPlan, year: number): PlannedLaw {
  const faults = faultsIn(households, year);
  if (faults.length > 0) throw new Error(faults.join("; "));
  const at = (name: Name): number => orNothing(valueIn(households, name, year)), { tax } = households;
  const law = { ...tax, ...tariffFrom(cornersIn(households, year)), employeeLumpSum: at("workExpenses"), solidarityRate: at("solidarityRate"),
    solidarityExemptionSingle: at("solidarityFreeTax"), solidarityExemptionJoint: 2 * at("solidarityFreeTax") };
  const from = at("extraRateFrom"), highest = at("highestRateFrom");
  return { law, step: { from, to: from < highest ? highest : Infinity, rate: at("extraRate") }, paymentPerPerson: at("paymentPerPerson") };
}

/** A rule that is abolished takes and gives nothing. */
const orNothing = (value: Value): number => (value === "none" ? 0 : value);
const CORNERS = ["basicAllowance", "entryRate", "secondZoneFrom", "secondZoneRate", "topRateFrom", "topRate", "highestRateFrom", "highestRate"] as const;
const cornersIn = (households: HouseholdPlan, year: number): TariffCorners =>
  Object.fromEntries(CORNERS.map((name) => [name, orNothing(valueIn(households, name, year))])) as TariffCorners;

/** Values that contradict each other in any year up to the last one of the question. */
export function taxContradictions(households: HouseholdPlan, until: number): string[] {
  const { planFrom = until + 1 } = households;
  for (let year = planFrom; year <= until + 1; year += 1) { // one more: a change on 31 December of the last year counts from the next one
    const faults = faultsIn(households, year);
    if (faults.length > 0) return faults.map((fault) => `the tax law of ${year} has ${fault}`);
  }
  return [];
}

function faultsIn(households: HouseholdPlan, year: number): string[] {
  const at = (name: Name) => valueIn(households, name, year), missing = CORNERS.filter((name) => at(name) === "none" && name !== "basicAllowance");
  if (missing.length > 0) return [`a curve without a number for ${missing.join(", ")}`];
  const corners = cornersIn(households, year), curve = bracketFault(corners), from = at("extraRateFrom"), rate = at("extraRate");
  if (curve) return [curve];
  if ((from === "none") !== (rate === "none")) return ["an extra step with only one of its two numbers, where it begins and how much it adds"];
  if (from === "none" || rate === "none") return [];
  const { topRateFrom, topRate, highestRateFrom, highestRate } = corners;
  if (from < topRateFrom) return [`an extra step from ${from} euros, below the start of the top rate at ${topRateFrom} euros`];
  const total = (from < highestRateFrom ? topRate : highestRate) + rate;
  return total > 1 ? [`a rate of ${total} from ${from} euros`] : [];
}

/** The curve itself says what is impossible about it. */
function bracketFault(corners: TariffCorners): string | undefined {
  try {
    tariffFrom(corners);
    return undefined;
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("impossible tax brackets")) return error.message;
    throw error;
  }
}
