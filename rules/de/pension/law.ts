// Which German pension law was known on a day. The laws are dated entries in law-value.json (what sets the pension value) and law-money.json (rates, reserve,
// federal money, ages). Of all entries for a year that were known by then, the latest law counts.
import { earliestAge } from "./early-ages.ts";
import moneyEntries from "./law-money.json" with { type: "json" };
import valueEntries from "./law-value.json" with { type: "json" };
import type { PensionLaw, ValueRules } from "./types.ts";

export type LawValue = number | boolean | string;

export type LawEntry = {
  readonly what: string;
  /** Laws on the same part replace each other, different parts add up. Only for federalSpecial and extraVolume. */
  readonly part?: string;
  /** Calendar years, for the two ages birth years. */
  readonly from: number;
  readonly to: number | null;
  readonly value: LawValue;
  /** The amount, or the cut, is also part of the subsidy of all later years. */
  readonly stays?: boolean;
  /** An amount of its year only that belongs to the general subsidy. Without this and without `stays` it belongs to the raised amount. */
  readonly general?: boolean;
  /** Day of the gazette; null for a bill that never got there. */
  readonly known_since: string | null;
  /** Date of the first pension report that counted with it, if that came before the gazette. */
  readonly in_reports_since?: string;
  /** Day from which a bill without a law no longer counts. */
  readonly in_reports_until?: string;
  readonly paragraph: string;
  readonly source: string;
  readonly page: number;
  readonly note: string;
};

export type KnownPensionLaw = PensionLaw & {
  /** Eastern pension value as a share of the western one on 1 July, at least; undefined while only eastern pay decided. */
  readonly valueEastShare: (year: number) => number | undefined;
  /** Final average pay of the insured (Anlage 1), set by decree in the autumn of the year after. */
  readonly averagePay: (year: number) => number | undefined;
  /** Contribution rates of the other branches, which only the pension level needs. */
  readonly careRate: (year: number) => number | undefined;
  readonly unemploymentRate: (year: number) => number | undefined;
};

type Options = {
  /** Count bills as well from the day of the first pension report that did. */
  readonly withBills?: boolean;
};
type Dated = { readonly entry: LawEntry; readonly since: string };

export const lawEntries: readonly LawEntry[] = [...valueEntries, ...moneyEntries];

export function lawKnownOn(date: string, options: Options = {}): KnownPensionLaw {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error(`a day is written 2026-12-25, not "${date}"`);
  const known = lawEntries.flatMap((entry) => datedIfKnown(entry, date, options.withBills ?? false));

  const byName = Map.groupBy(known, ({ entry }) => entry.what);
  const latest = (what: string, year: number): LawValue | undefined => latestOf((byName.get(what) ?? []).filter((d) => isAbout(d, what, year)))?.entry.value;
  const amount = (what: string, year: number) => latest(what, year) as number | undefined;
  const always = <T extends LawValue>(what: string, year: number): T => {
    const value = latest(what, year);
    if (value === undefined) throw new Error(`no law about ${what} for ${year} that was known on ${date}`);
    return value as T;
  };
  const inForce = (what: string, year: number): LawEntry[] => {
    const parts = Map.groupBy(known.filter((d) => isAbout(d, what, year)), (d) => d.entry.part);
    return [...parts.values()].map((rivals) => latestOf(rivals)!.entry);
  };

  const retirementAge = (birthYear: number): number => always("retirementAge", birthYear);
  const firstRise = (year: number) => {
    const [above, lowestMonths] = [amount("firstRiseAbove", year), amount("firstRiseLowest", year)];
    return above === undefined || lowestMonths === undefined ? undefined : { above, lowestMonths };
  };
  const rehabLimit = (year: number) => {
    const limit = amount("rehabLimit", year);
    return limit === undefined ? undefined : { limit, overBefore: amount("rehabOver", year - 1) ?? 0 };
  };

  return {
    knownOn: date,
    valueRules: (year) => ({
      ageingWeight: always("ageingWeight", year),
      insuredPayCorrection: always("insuredPayCorrection", year),
      guarantee: always<ValueRules["guarantee"]>("guarantee", year),
      catchUp: always<ValueRules["catchUp"]>("catchUp", year),
      ...ifSet("fixedRise", amount("fixedRise", year)),
      ...ifSet("heldBack", amount("heldBack", year)),
    }),
    saving: (year) => always("saving", year),
    setByLaw: (year) => ({ ...ifSet("catchUpBefore", amount("catchUpBefore", year)), ...ifSet("netPayBefore", amount("netPayBefore", year)) }),
    floorLevel: (year) => amount("floorLevel", year),
    reserveMonths: (year) => ({ lowest: always("reserveLowest", year), highest: always("reserveHighest", year) }),
    rateLimits: (year) => ({ ...ifSet("lowest", amount("rateLowest", year)), ...ifSet("highest", amount("rateHighest", year)) }),
    rateFixed: (year) => amount("rateFixed", year),
    federalSpecial: (year) => total(inForce("federalSpecial", year)),
    federalSpecialStays: (year) => total(inForce("federalSpecial", year).filter((entry) => entry.stays)),
    federalSpecialGeneral: (year) => total(inForce("federalSpecial", year).filter((entry) => entry.general)),
    notionalRate: (year) => latest("notionalRate", year) === true,
    firstRise,
    reserveNotCounted: (year) => amount("reserveNotCounted", year) ?? 0,
    preliminaryPay: (year) => latest("preliminaryPay", year) === true,
    healthExtraShared: (year) => latest("healthExtraShared", year) === true,
    rehabFactor: (year) => amount("rehabFactor", year) ?? 1,
    rehabLimit,
    federalRefundsFloor: (year) => latest("federalRefundsFloor", year) === true,
    levelByFormula: (year) => latest("levelByFormula", year) === true,
    eastSubsidyFollowsPensions: (year) => latest("eastSubsidyFollowsPensions", year) === true,
    contributionsOnce: (year) => amount("contributionsOnce", year) ?? 0,
    contributionsLost: (year) => amount("contributionsLost", year) ?? 0,
    retirementAge,
    longInsuredAge: (birthYear) => always("longInsuredAge", birthYear),
    earliestAge: (sex, birthYear) => earliestAge(sex, birthYear, retirementAge),
    extraVolume: (year) => total(inForce("extraVolume", year)),
    valueEastShare: (year) => amount("valueEastShare", year),
    averagePay: (year) => amount("averagePay", year),
    careRate: (year) => amount("careRate", year),
    unemploymentRate: (year) => amount("unemploymentRate", year),
  };
}

function datedIfKnown(entry: LawEntry, date: string, withBills: boolean): Dated[] {
  const { known_since: law, in_reports_since: bill, in_reports_until: end } = entry;
  const billCounts = withBills && bill !== undefined && bill <= date && (end === undefined || date < end);
  if (billCounts) return [{ entry, since: bill }];
  return law !== null && law <= date ? [{ entry, since: law }] : [];
}

const isAbout = ({ entry }: Dated, what: string, year: number): boolean => entry.what === what && entry.from <= year && year <= (entry.to ?? Infinity);

const latestOf = (rivals: readonly Dated[]): Dated | undefined => rivals.toSorted((a, b) => b.since.localeCompare(a.since))[0];

const total = (entries: readonly LawEntry[]): number => entries.reduce((sum, entry) => sum + (entry.value as number), 0);

/** Leaves the name out instead of writing "undefined" next to it. */
const ifSet = <K extends string>(name: K, value: number | undefined): { [P in K]?: number } =>
  (value === undefined ? {} : { [name]: value }) as { [P in K]?: number };
