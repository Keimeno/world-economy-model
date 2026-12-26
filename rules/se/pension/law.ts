// The numbers of the Swedish pension law by year (law.json), and how they go on. SFB stands for socialförsäkringsbalken, the social insurance code.
// Words: riktålder = target age, inkomstindex = income index (follows pay), inkomstbasbelopp = income base amount, prisbasbelopp = price base amount.
import data from "./law.json" with { type: "json" };
import type { Economy } from "../../../packages/lives/index.ts";

type Row = { readonly what: string; readonly from: number; readonly to: number | null; readonly value: number | readonly (readonly number[])[] };

const rows = Map.groupBy(data as readonly Row[], (row) => row.what);
const rowsOf = (what: string): readonly Row[] => rows.get(what) ?? [];

/** A number of the law in a year, or for a year of birth where the law counts by birth. */
export function rule(what: string, year: number): number {
  const row = rowsOf(what).find(({ from, to }) => year >= from && year <= (to ?? year));
  if (typeof row?.value !== "number") throw new Error(`no ${what} for ${year}`);
  return row.value;
}

/** Years to live, pay and prices are never asked for more than this part. */
type Paid = Pick<Economy, "averagePay" | "prices">;

const published = (what: string): ReadonlyMap<number, number> => new Map(rowsOf(what).map(({ from, value }) => [from, value as number]));
const BASES = published("income_base"), PRICE_BASES = published("price_base"), START = rowsOf("income_base_start")[0]!;
const INDEX_2005 = rule("income_index", START.from), INDEX = published("income_index"), BRAKED = published("balance_index");
const INDEX_YEARS = [...INDEX.keys()].sort((a, b) => a - b), LAST_INDEX = INDEX_YEARS.at(-1)!;
const PRICE_YEARS = [...PRICE_BASES.keys()].sort((a, b) => a - b), FIRST_BASE = Math.min(...BASES.keys());

/** The pension law of today counts from this year on. Older income was turned into rights by the transition law of 1998 (lag 1998:675, LIPP). */
export const NEW_LAW = 1999;

/** Income index (58 kap. 10-12 §§ SFB): after the last published year it moves like average pay one year earlier. The missing year 2000 gets even growth. */
export function incomeIndex(year: number, { averagePay }: Paid): number {
  if (year > LAST_INDEX) return (INDEX.get(LAST_INDEX)! * averagePay(year - 1)) / averagePay(LAST_INDEX - 1);
  const before = INDEX_YEARS.findLast((known) => known <= year), after = INDEX_YEARS.find((known) => known >= year);
  if (before === undefined || after === undefined) throw new Error(`no income index for ${year}`);
  if (before === after) return INDEX.get(year)!;
  return INDEX.get(before)! * (INDEX.get(after)! / INDEX.get(before)!) ** ((year - before) / (after - before));
}

/** Index at which the rights of a year join the account. In a brake (2010 to 2014) it is the lower one, and the gap is won back (62 kap. 19 § SFB). */
export const joiningIndex = (year: number, economy: Paid): number => BRAKED.get(year) ?? incomeIndex(year, economy);

const hundreds = (kronor: number): number => Math.round(kronor / 100) * 100;

/** 58 kap. 27 § SFB. Until 2000 other base amounts stand in for it: raised price base amounts, and before those the plain ones (9 § LIPP). */
export function incomeBase(year: number, economy: Paid): number {
  if (year < FIRST_BASE) return priceBase(year, economy);
  return BASES.get(year) ?? hundreds(((START.value as number) * incomeIndex(year, economy)) / INDEX_2005);
}

/** 2 kap. 7 § SFB: prices of June in the year before, here the average of that year. */
export function priceBase(year: number, { prices }: Paid): number {
  const known = Math.min(Math.max(year, PRICE_YEARS[0]!), PRICE_YEARS.at(-1)!);
  return known === year ? PRICE_BASES.get(year)! : hundreds((PRICE_BASES.get(known)! * prices(year - 1)) / prices(known - 1));
}

/** Pensions in payment, and limits that follow them, move with the index less the interest paid in advance (62 kap. 43 §). */
export const payoutGrowth = (from: number, to: number, economy: Paid): number =>
  incomeIndex(to, economy) / incomeIndex(from, economy) / (1 + rule("advance_interest", to)) ** (to - from);

/** Income limits of the supplement for a year and the amount a year from each of them (74 a kap. 13-15 §§). Limits are rounded every year. */
export function supplementSteps(year: number, economy: Paid): readonly { readonly from: number; readonly amount: number }[] {
  const [{ from: first, value }] = rowsOf("supplement_steps") as [Row];
  return (value as readonly (readonly [number, number])[]).map(([limit, amount]) => {
    let from = limit;
    for (let y = first; y < year; y += 1) from = Math.round(from * payoutGrowth(y, y + 1, economy));
    return { from, amount };
  });
}

/**
 * What the balance of the system does to accounts and pensions, year by year, as a factor on the income index (58 kap. 20 a § to 25 b §). Below 1 a brake
 * pulls until the index is reached again; above the limit for a surplus a third of the excess is paid out.
 */
export function balanceFactors(ratios: readonly number[], firstYear: number): number[] {
  const limit = rule("surplus_from", firstYear), part = rule("balance_damping", firstYear);
  let brake = 1, given = 1, wasBraking = false;
  return ratios.map((ratio) => {
    const braking = brake < 1 || ratio < 1;
    if (braking) brake = Math.min(1, brake * fourDecimals(1 + (ratio - 1) / part));
    else if (ratio > limit && !wasBraking) given *= 1 + (ratio - limit) / part;
    wasBraking = braking;
    return brake * given;
  });
}
const fourDecimals = (x: number): number => Math.round(x * 10 ** 4) / 10 ** 4;
