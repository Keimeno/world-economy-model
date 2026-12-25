// Which German pension law was known on a day. The laws are dated entries in law-value.json (what sets the pension value) and law-money.json (rates, reserve,
// federal money, ages). Of all entries for a year that were known by then, the latest law counts.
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
  /**
   * The share of federalSpecial that stays: it is added to the general subsidy and grows with it from the next year on. The rest is paid (or taken off) in that
   * year only and must not be carried on.
   */
  readonly federalSpecialStays: (year: number) => number;
  /** Eastern pension value as a share of the western one on 1 July, at least; undefined while only eastern pay decided. */
  readonly valueEastShare: (year: number) => number | undefined;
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

  const latest = (what: string, year: number): LawValue | undefined => latestOf(known.filter((d) => isAbout(d, what, year)))?.entry.value;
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

  return {
    knownOn: date,
    valueRules: (year) => ({
      ageingWeight: always("ageingWeight", year),
      insuredPayCorrection: always("insuredPayCorrection", year),
      guarantee: always<ValueRules["guarantee"]>("guarantee", year),
      catchUp: always<ValueRules["catchUp"]>("catchUp", year),
      ...ifSet("fixedRise", amount("fixedRise", year)),
    }),
    saving: (year) => always("saving", year),
    setByLaw: (year) => ({ ...ifSet("catchUpBefore", amount("catchUpBefore", year)), ...ifSet("netPayBefore", amount("netPayBefore", year)) }),
    floorLevel: (year) => amount("floorLevel", year),
    reserveMonths: (year) => ({ lowest: always("reserveLowest", year), highest: always("reserveHighest", year) }),
    rateLimits: (year) => ({ ...ifSet("lowest", amount("rateLowest", year)), ...ifSet("highest", amount("rateHighest", year)) }),
    rateFixed: (year) => amount("rateFixed", year),
    federalSpecial: (year) => total(inForce("federalSpecial", year)),
    federalSpecialStays: (year) => total(inForce("federalSpecial", year).filter((entry) => entry.stays)),
    federalRefundsFloor: (year) => latest("federalRefundsFloor", year) === true,
    retirementAge: (birthYear) => always("retirementAge", birthYear),
    longInsuredAge: (birthYear) => always("longInsuredAge", birthYear),
    extraVolume: (year) => total(inForce("extraVolume", year)),
    valueEastShare: (year) => amount("valueEastShare", year),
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
