// Amounts of money that say what they are. Mixing is refused twice: by the compiler and when running (STANDARDS.md, section 4).
// Amounts in two currencies never meet here. The three ways to convert one, and the old currencies of the euro area, are in currencies.ts.

const KINDS = ["per year", "per month", "at year end"] as const;
const SCOPES = ["per person", "per point", "total"] as const;

/** What an amount means. Amounts with different labels cannot be added. */
export type Label = {
  /** "EUR", or "million EUR" where the figures are in millions. */
  readonly currency: string;
  /** "current" means prices of the amount's own year. Only inPricesOf writes anything else, for example "consumer prices of 2026". */
  readonly prices: string;
  readonly kind: (typeof KINDS)[number];
  /** "per point" is for the pension value: euros a month for one point. */
  readonly scope: (typeof SCOPES)[number];
  readonly place: string;
  /** Written by convert() alone, for example "average rate of 2025". Without it the amount is as its source has it. */
  readonly converted?: string | undefined;
};

/** Not converted. Without it the compiler would let a converted amount pass for one that is not. */
export type Own = { readonly converted?: undefined };

/** Only amounts in the prices of their own year are taken in and added up. */
export type Current = Label & { readonly prices: "current" };

export type Money<L extends Label = Label> = { readonly label: L; readonly year: number; readonly amount: number };

/** One number per year; values[0] belongs to the year `from`. */
export type Yearly = { readonly from: number; readonly values: Float64Array };

/** Amounts of consecutive years with one label for all of them. */
export type Column<L extends Label = Label> = Yearly & { readonly label: L };

/** Prices of one place as yearly averages: consumer prices, GDP prices, pay. Published levels fit as they are, only the ratio between years counts. */
export type PriceIndex<Name extends string = string, Place extends string = string> = Yearly & { readonly name: Name; readonly place: Place };

/** The label once inflation is out. It names the index, so amounts that had different prices removed stay apart. */
type Real<L extends Label, Name extends string, Year extends number> = {
  readonly [Key in keyof Label]: Key extends "prices" ? `${Name} of ${Year}` : L[Key];
};

/** The door for labels and numbers from files, where no compiler has looked. */
const admit = <L extends Current>(label: L, from: number, amounts: readonly number[] | Float64Array): L & Own => {
  const { currency, prices, kind, scope, place, converted } = label;
  if (!currency || !place || !KINDS.includes(kind) || !SCOPES.includes(scope)) throw new Error(`label with gaps: ${JSON.stringify(label)}`);
  if (prices !== "current") throw new Error(`amounts come in at the prices of their own year, not in ${prices}`);
  if (converted !== undefined) throw new Error(`amounts come in as their source has them, not converted at the ${converted}`);
  if (!Number.isInteger(from)) throw new Error(`not a year: ${from}`);
  const gap = amounts.findIndex((amount) => !Number.isFinite(amount));
  if (gap >= 0) throw new Error(`no amount for ${from + gap}`);
  return label as L & Own;
};

export const money = <const L extends Current>(amount: number, label: L, year: number): Money<L & Own> => {
  return { label: admit(label, year, [amount]), year, amount };
};

export const column = <const L extends Current>(amounts: Iterable<number>, label: L, from: number): Column<L & Own> => {
  const values = Float64Array.from(amounts);
  return { label: admit(label, from, values), from, values };
};

/** Label and years in words. Two amounts fit together when their words are the same. */
export const say = (x: Money | Column): string => {
  const { currency, prices, kind, scope, place, converted } = x.label;
  const years = "values" in x ? `${x.from} to ${x.from + x.values.length - 1}` : x.year;
  return `[${currency}${converted ? ` at ${converted}` : ""}, ${prices}, ${kind}, ${scope}, ${place}, ${years}]`;
};

/** Changes a single amount, or every year of a column. */
export const each = <T extends Money | Column>(x: T, change: (amount: number, year: number) => number): T =>
  "values" in x ? { ...x, values: x.values.map((amount, i) => change(amount, x.from + i)) } : { ...x, amount: change(x.amount, x.year) };

const combine = <T extends Money | Column>(a: T, b: T, how: (x: number, y: number) => number): T => {
  if (say(a) !== say(b)) throw new Error(`${say(a)} does not fit ${say(b)}`);
  return each(a, (amount, year) => how(amount, "values" in b ? b.values[year - b.from]! : b.amount));
};

// NoInfer in add and subtract: the first amount decides. Without it the compiler lets euros plus an amount of unknown currency through.
export const add = <T extends Money<Current> | Column<Current>>(a: T, b: NoInfer<T>): T => {
  if (a.label.prices !== "current") throw new Error(`add up first, then take inflation out: ${say(a)}`);
  return combine(a, b, (x, y) => x + y);
};

/** Also for amounts without inflation: two runs with different inflation cannot be compared in any other way. */
export const subtract = <T extends Money | Column>(a: T, b: NoInfer<T>): T => combine(a, b, (x, y) => x - y);

/** The label stays. A month instead of a year, or a total instead of one person, is a new amount with a label of its own. */
export const scale = <T extends Money | Column>(x: T, factor: number): T => {
  if (!Number.isFinite(factor)) throw new Error(`${say(x)} times ${factor}`);
  return each(x, (amount) => amount * factor);
};

export function sum<L extends Current>(parts: readonly Money<L>[]): Money<L>;
export function sum<L extends Current>(parts: readonly Column<L>[]): Column<L>;
export function sum(parts: readonly (Money<Current> | Column<Current>)[]) {
  return parts.reduce((total, part) => add(total, part));
}

const rise = (before: number, now: number, year: number): number => {
  if (!(before > 0)) throw new Error(`no growth for ${year}: it needs an amount above zero the year before, not ${before}`);
  return now / before - 1;
};

/** Growth over the year before as a share, 0.034 for 3.4%. It starts one year later than the series. */
export const growth = ({ from, values }: Yearly): Yearly => ({
  from: from + 1,
  values: values.slice(1).map((now, i) => rise(values[i]!, now, from + i + 1)),
});

/** Past inflation is data, future inflation belongs to the run: the index of the past goes on with the run's own figures. `from` is their first year. */
export const continueIndex = <Index extends PriceIndex>(past: Index, from: number, inflation: Iterable<number>): Index => {
  const next = past.from + past.values.length;
  if (from !== next) throw new Error(`${past.name} of ${past.place} go on in ${next}, not in ${from}`);
  const values = [...past.values];
  for (const rate of inflation) values.push(values.at(-1)! * (1 + rate));
  return { ...past, values: Float64Array.from(values) };
};

/** An index from yearly inflation. `from` is the year of the first figure; prices of the year before count as 1. */
export const priceIndex = <Name extends string, Place extends string>(name: Name, place: Place, from: number, inflation: Iterable<number>) =>
  continueIndex<PriceIndex<Name, Place>>({ name, place, from: from - 1, values: Float64Array.of(1) }, from, inflation);

const price = (index: PriceIndex, year: number): number => {
  const value = index.values[year - index.from];
  if (value === undefined || !(value > 0)) throw new Error(`${index.name} of ${index.place}: no price for ${year}`);
  return value;
};

/** What one unit of money of the year `from` is in prices of the year `to`. */
const worth = (index: PriceIndex, from: number, to: number): number => price(index, to) / price(index, from);

/** Inflation comes out once, and with prices of the same place. */
const checkIndex = (label: Label, index: PriceIndex): void => {
  if (label.converted !== undefined) throw new Error(`take inflation out first, then convert: it is already converted at the ${label.converted}`);
  if (label.prices !== "current") throw new Error(`inflation is already out: ${label.prices}`);
  if (label.place !== index.place) throw new Error(`${index.name} of ${index.place} on an amount from ${label.place}`);
};

/** Takes inflation out: what an amount is in prices of `year`, for example today's. */
export function inPricesOf<L extends Current & Own, Name extends string, Year extends number>(
  amount: Money<L>, year: Year, index: PriceIndex<Name, L["place"]>): Money<Real<L, Name, Year>>;
export function inPricesOf<L extends Current & Own, Name extends string, Year extends number>(
  amounts: Column<L>, year: Year, index: PriceIndex<Name, L["place"]>): Column<Real<L, Name, Year>>;
export function inPricesOf(x: Money<Current> | Column<Current>, year: number, index: PriceIndex): Money | Column {
  checkIndex(x.label, index);
  const real = each<Money | Column>(x, (amount, ownYear) => amount * worth(index, ownYear, year));
  return { ...real, label: { ...x.label, prices: `${index.name} of ${year}` } };
}

/** A part of a total with prices of its own, such as exports. */
export type Part<L extends Current = Current> = { readonly amounts: Column<L>; readonly prices: PriceIndex<string, L["place"]> };

/** Growth of a total without inflation, as the offices work it out: this year's parts in prices of the year before, against last year's total. */
export const realGrowth = <L extends Current>(parts: readonly Part<L>[]): Yearly => {
  parts.forEach(({ amounts, prices }) => checkIndex(amounts.label, prices));
  const { from, values } = sum(parts.map((part) => part.amounts));
  const rises = values.slice(1).map((_, i) => {
    const year = from + i + 1;
    const inPricesBefore = parts.reduce((total, { amounts, prices }) => total + amounts.values[i + 1]! * worth(prices, year, year - 1), 0);
    return rise(values[i]!, inPricesBefore, year);
  });
  return { from: from + 1, values: rises };
};
