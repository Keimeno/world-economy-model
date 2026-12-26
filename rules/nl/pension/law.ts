// The numbers of the law and how they go on. Every number stands in law.json with its days, its source and what it moves with.
import rows from "./law.json" with { type: "json" };

export type Row = (typeof rows)[number];

/** Average pay by year, in euros of the year. */
export type Pay = (year: number) => number;

/** The last day whose law counts. Changes that start later are not used, even if they are decided: the OECD's figures rest on the law of 2024. */
export type KnownOn = string;

export const ALL_KNOWN: KnownOn = "9999-12-31";
const WITH_PAY = "with pay";

const day = (year: number, month: number): string => `${year}-${String(month).padStart(2, "0")}-01`;
const lastYear = (row: Row): number => Number((row.to ?? row.from).slice(0, 4));

function known(what: string, knownOn: KnownOn): Row[] {
  const found = rows.filter((row) => row.what === what && row.from <= knownOn);
  if (found.length === 0) throw new Error(`no ${what} in the law of ${knownOn}`);
  return found;
}

/** The value on a day. After the last known day the last value stays; before the first there is none. */
export function valueOn(what: string, on: string, knownOn: KnownOn = ALL_KNOWN): number {
  const row = known(what, knownOn).findLast(({ from }) => from <= on);
  if (!row) throw new Error(`no ${what} on ${on}`);
  return row.value;
}

/** A value that does not depend on the year. */
export const fixed = (what: string): number => known(what, ALL_KNOWN).at(-1)!.value;

/**
 * An amount on average over a year. After the last known year, and before the first, it moves with average pay; an amount that is frozen until a day starts to
 * move after that day.
 */
export function amountIn(what: string, year: number, pay: Pay, knownOn: KnownOn = ALL_KNOWN): number {
  const found = known(what, knownOn), first = found[0]!, last = found.at(-1)!;
  if (last.moves !== WITH_PAY) throw new Error(`${what} does not move with pay`);
  const base = Math.min(Math.max(year, Number(first.from.slice(0, 4))), lastYear(last));
  const months = Array.from({ length: 12 }, (_, month) => valueOn(what, day(base, month + 1), knownOn));
  const average = months.reduce((sum, value) => sum + value, 0) / 12;
  return year === base ? average : (average * pay(year)) / pay(base);
}

/** The year up to which amounts are published. */
export const publishedUntil = (what: string, knownOn: KnownOn = ALL_KNOWN): number => lastYear(known(what, knownOn).at(-1)!);

/** Amounts of money have two decimals. The hair of 1e-7 rounds up halves that binary numbers store a little too small. */
export const cents = (x: number): number => Math.round(x * 100 + 1e-7) / 100;
