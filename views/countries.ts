// What do others do? The same people under the pension rules of six countries: when the pension starts, how high it is, what is paid in and what comes back.
//   node views/countries.ts        the tables of COUNTRIES.md
//   node views/countries.ts all    every scheme of all 96 lives
import { readFileSync } from "node:fs";
import { countryWith as germanyWith } from "../cases/de/country.ts";
import { agesFrom, countryWith as denmarkWith } from "../cases/dk/country.ts";
import { country as dutchFund, oecdFigure } from "../cases/nl/country.ts";
import { ofLastPay, total, type Country, type Economy, type Pension } from "../packages/lives/index.ts";
import { convert, purchasingPower, type Parities } from "../packages/money/currencies.ts";
import { inPricesOf, money, type PriceIndex } from "../packages/money/index.ts";
import { printed, shareInTheirEconomy } from "./countries/against-oecd.ts";
import { commonEconomy, germanLives, paceFor, PLACES, type Changes, type Place } from "./countries/economy.ts";
import figures from "./countries/figures.json" with { type: "json" };
import { paidIn, type PaidIn } from "./countries/paid-in.ts";
import { aliveByYear, paidOut } from "./countries/paid-out.ts";
import { BIRTH_YEARS, COUNTRIES, FROM, isSaved, KEPT, KINDS, lifeOf, LIVES, startOf, type Kind } from "./countries/systems.ts";

/** Years of average pay, or shares of the last pay: paid by those who work today, and saved up. */
export type Split = { readonly current: number; readonly saved: number; readonly all: number };
export type Result = {
  readonly place: Place;
  readonly kind: Kind;
  readonly birthYear: number;
  readonly pension: Pension;
  /** First pension against last pay, before tax. */
  readonly ofPay: Split;
  /** Each scheme on its own. */
  readonly schemes: Readonly<Record<string, number>>;
  readonly yearsDrawn: number;
  readonly paidIn: Split;
  readonly back: Split;
};

const split = (place: Place, parts: Readonly<Record<string, number>>): Split => {
  const all = total(parts), saved = total(Object.fromEntries(Object.entries(parts).filter(([part]) => isSaved(place, part))));
  return { current: all - saved, saved, all };
};

/** The amounts of both sides over the whole working life, in years of average pay. The last year counts only until the pension starts. */
function paidOverLife(place: Place, kind: Kind, birthYear: number, startAge: number, economy: Economy): Split {
  const sums: Record<string, number> = {};
  lifeOf(kind, birthYear, startAge).pay.forEach((multiple, i) => {
    const age = FROM + i, part = Math.min(1, startAge / 12 - age), { employee, employer } = paidIn(place, multiple, birthYear + age, age, economy);
    for (const [scheme, share] of [...Object.entries(employee), ...Object.entries(employer)]) sums[scheme] = (sums[scheme] ?? 0) + part * share;
  });
  return split(place, sums);
}

export function resultFor(place: Place, kind: Kind, birthYear: number, economy = commonEconomy(place), country: Country = COUNTRIES[place]): Result {
  const startAge = startOf(place, birthYear, LIVES[kind].births.length, country), life = lifeOf(kind, birthYear, startAge);
  const pension = country.pensionOf(life, startAge, economy), share = ofLastPay(pension, life, economy) / total(pension.parts);
  const schemes = Object.fromEntries(Object.entries(pension.parts).map(([part, month]) => [part, month * share]));
  return {
    place, kind, birthYear, pension, schemes, ofPay: split(place, schemes),
    yearsDrawn: aliveByYear(birthYear, startAge).reduce((years, { share: alive }) => years + alive, 0),
    paidIn: paidOverLife(place, kind, birthYear, startAge, economy), back: split(place, paidOut(place, pension, birthYear, economy)),
  };
}

export const results = (): Result[] => PLACES.flatMap((place) => {
  const economy = commonEconomy(place);
  return BIRTH_YEARS.flatMap((birthYear) => KINDS.map((kind) => resultFor(place, kind, birthYear, economy)));
});

// --- Money, in purchasing power only ---

/** The last year with parities. Everything is in prices of this year. */
const PRICES_OF = 2025;
const parities = readFileSync(new URL("../data/facts/oecd-pensions/figures/exchange.csv", import.meta.url), "utf8").split("\n").map((line) => line.split(","));

function parityOf(place: Place): Parities<string, Place> {
  const row = parities.find(([, figure, at, , about]) => figure === "ppp_household" && at === place && about === `${PRICES_OF}`);
  if (!row) throw new Error(`no purchasing power for ${place} in ${PRICES_OF}`);
  return { currency: COUNTRIES[place].currency, place, from: PRICES_OF, values: Float64Array.of(Number(row[5])) };
}

function pricesOf(place: Place, until: number, { prices }: Economy): PriceIndex<"consumer prices", Place> {
  return { name: "consumer prices", place, from: PRICES_OF, values: Float64Array.from({ length: until - PRICES_OF + 1 }, (_, i) => prices(PRICES_OF + i)) };
}

/** An amount a month of a later year, as euros that buy the same in Germany in 2025. */
export function germanEuros(amount: number, place: Place, year: number, economy: Economy): number {
  const label = { currency: COUNTRIES[place].currency, prices: "current", kind: "per month", scope: "per person", place } as const;
  const real = inPricesOf(money(amount, label, year), PRICES_OF, pricesOf(place, year, economy));
  return convert(real, "purchasing power", purchasingPower(parityOf(place), parityOf("DE"))).amount;
}

export type InMoney = { readonly place: Place; readonly lastPay: number; readonly pension: number; readonly onGermanPay: number };

/** The first pension a month where people live, and what the same rules would pay to somebody with German pay. */
export function inMoney({ place, pension, birthYear, ofPay }: Result): InMoney {
  const year = birthYear + Math.floor(pension.startAge / 12), economy = commonEconomy(place), german = commonEconomy("DE");
  const month = germanEuros(total(pension.parts), place, year, economy);
  return { place, pension: month, lastPay: month / ofPay.all, onGermanPay: ofPay.all * germanEuros(german.averagePay(year) / 12, "DE", year, german) };
}

// --- How much hangs on what ---

type Other = { readonly name: string; readonly changes?: Changes; readonly laws?: Partial<Record<Place, Country>> };

/** The figures the OECD uses let people of 65 in Germany live longer in 2065 than the middle assumption of the statistics office, which is used here. */
function paceOfOecd(): number {
  const reached = (sex: string): number => oecdFigure("life_expectancy_65", sex, "2065", "DE");
  return paceFor((reached("men") + reached("women")) / 2 - 65, 2065);
}

const others = (): readonly Other[] => {
  const usual = denmarkWith().regularAge, passed = 70 * 12;
  return [
    { name: "as in the first table" },
    { name: "savings earn 3.5% above prices, not 2.5%", changes: { realReturn: 0.035 } },
    { name: "savings earn 1.5% above prices", changes: { realReturn: 0.015 } },
    { name: "pay grows 1% above prices, not 1.25%", changes: { realPay: 0.01 } },
    { name: "Germans live as long as the OECD's figures say", changes: { pace: paceOfOecd() } },
    { name: "Germany with more migrants (our own path)", laws: { DE: germanyWith({ migration: "ours" }) } },
    { name: "Netherlands: contributions of a real fund (health and care)", laws: { NL: dutchFund } },
    { name: "Denmark: age stays at 70, the last one passed", laws: { DK: denmarkWith({ kept: KEPT, regularAge: (born) => Math.min(usual(born), passed) }) } },
    { name: "Denmark: age follows German lives", laws: { DK: denmarkWith({ kept: KEPT, regularAge: agesFrom(germanLives().yearsToLive(1)) }) } },
  ];
};

/** Average pay, born 1980. Countries whose result does not move are left out of a line. */
export function whatItHangsOn(birthYear = SHOWN): { readonly name: string; readonly results: readonly Result[] }[] {
  return others().map(({ name, changes, laws }) => ({
    name,
    results: PLACES.filter((place) => !laws || laws[place])
      .map((place) => resultFor(place, "average", birthYear, commonEconomy(place, changes), laws?.[place])),
  }));
}

// --- Tables ---

const SHOWN = 1980, CONTRIBUTIONS_OF = 2027, MID_CAREER = 40;
const NAMES: Readonly<Record<Place, string>> = { DE: "Germany", AT: "Austria", NL: "Netherlands", FR: "France", SE: "Sweden", DK: "Denmark" };
const percent = (x: number, decimals = 0): string => `${(100 * x).toFixed(decimals)}%`;
const years = (x: number): string => x.toFixed(1);
/** 68 years and 6 months: 68.5. */
const ageOf = ({ pension }: Result): string => String(pension.startAge / 12);
const markdown = (head: readonly string[], rows: readonly (readonly string[])[]): string =>
  [head, head.map(() => "---"), ...rows].map((cells) => `| ${cells.join(" | ")} |`).join("\n");
const pick = (list: readonly Result[], kind: Kind, birthYear: number): Result[] => list.filter((one) => one.kind === kind && one.birthYear === birthYear);

const nowPaid = (place: Place): PaidIn => paidIn(place, 1, CONTRIBUTIONS_OF, MID_CAREER, commonEconomy(place));

export const mainTable = (list: readonly Result[]): string => markdown(
  ["Rules of", "Starts at", "First pension, of last pay", "Of it from workers and taxes", "Saved up", "Years drawn", "Paid in 2027, of pay",
    "Paid in over life", "Comes back"],
  pick(list, "average", SHOWN).map((one) => {
    const { employee, employer } = nowPaid(one.place), shares = [one.ofPay.current, one.ofPay.saved].map((share) => percent(share));
    return [NAMES[one.place], ageOf(one), `**${percent(one.ofPay.all)}**`, ...shares, years(one.yearsDrawn), percent(total(employee) + total(employer), 1),
      years(one.paidIn.all), years(one.back.all)];
  }));

const grid = (list: readonly Result[], cell: (one: Result) => string): string => markdown(
  ["Pay", "Born", ...PLACES.map((place) => NAMES[place])],
  KINDS.flatMap((kind) => BIRTH_YEARS.map((birthYear) => [kind, `${birthYear}`, ...pick(list, kind, birthYear).map(cell)])));

/** Start, first pension against last pay, and how much of it was saved up. */
export const pensionTable = (list: readonly Result[]): string =>
  grid(list, (one) => `${ageOf(one)}: ${percent(one.ofPay.all)}${one.ofPay.saved > 0 ? ` (${percent(one.ofPay.saved)})` : ""}`);
export const balanceTable = (list: readonly Result[]): string => grid(list, (one) => `${years(one.paidIn.all)} / ${years(one.back.all)}`);

const SCHEMES: Readonly<Record<string, string>> = {
  points: "points", account: "account", base: "general scheme", basic: "basic pension", works: "works pension", income: "income pension",
  premium: "premium pension", supplement: "supplement", guarantee: "guarantee", longService: "supplement for long service", atp: "ATP",
  occupational: "works pension", public: "public pension",
};
const schemesIn = (shares: Readonly<Record<string, number>>, decimals = 1): string => {
  const shown = Object.entries(shares).filter(([, share]) => share >= 0.0005);
  return shown.map(([scheme, share]) => `${SCHEMES[scheme] ?? scheme} ${Number((100 * share).toFixed(decimals))}%`).join(", ");
};
export const schemeTable = (list: readonly Result[]): string => markdown(["Rules of", "First pension by scheme", "Paid in by the employee", "By the employer"],
  pick(list, "average", SHOWN).map(({ place, schemes }) => {
    const { employee, employer } = nowPaid(place);
    return [NAMES[place], schemesIn(schemes), schemesIn(employee, 2), schemesIn(employer, 2)];
  }));

export const oecdTable = (): string => markdown(["Average earner, born 2002", "OECD", "Ours, with the OECD's assumptions", "Gap in points"],
  PLACES.map((place) => {
    const ours = shareInTheirEconomy(place), theirs = printed(place), gap = (100 * (ours - theirs)).toFixed(1);
    return [NAMES[place], percent(theirs, 1), percent(ours, 1), gap === "-0.0" ? "0.0" : gap];
  }));

const tens = (euros: number): string => (Math.round(euros / 10) * 10).toLocaleString("en-US");
export const moneyTable = (list: readonly Result[]): string => markdown(
  ["Rules of", "With German pay: first pension", "Where people live: last pay", "First pension there"],
  pick(list, "average", SHOWN).map(inMoney).map(({ place, onGermanPay, lastPay, pension }) => [NAMES[place], tens(onGermanPay), tens(lastPay), tens(pension)]));

export const hangsOnTable = (): string => markdown(["First pension, of last pay", ...PLACES.map((place) => NAMES[place])],
  whatItHangsOn().map(({ name, results: found }) => [name, ...PLACES.map((place) => {
    const one = found.find((result) => result.place === place);
    return one ? percent(one.ofPay.all) + (name.startsWith("Denmark") ? ` from ${ageOf(one)}` : "") : "";
  })]));

export const costTable = (): string => markdown(
  ["Percent of economic output", "Public pensions, 2021", "Works and private pensions, 2021", "Public, 2023", "Public, 2050", "Public, 2060"],
  PLACES.map((place) => {
    const { public: now, private: own, public2023, public2050, public2060 } = figures.spending.byPlace[place];
    return [NAMES[place], ...[now, own, public2023, public2050, public2060].map((x) => x.toFixed(1))];
  }));

export const tables = (list: readonly Result[] = results()): readonly string[] =>
  [mainTable(list), schemeTable(list), oecdTable(), pensionTable(list), balanceTable(list), moneyTable(list), hangsOnTable(), costTable()];

const everyScheme = (list: readonly Result[]): string => markdown(["Rules of", "Born", "Pay", "Starts at", "Of last pay, by scheme"],
  list.map((one) => [NAMES[one.place], `${one.birthYear}`, one.kind, ageOf(one), schemesIn(one.schemes)]));

if (import.meta.main) console.log(process.argv[2] === "all" ? everyScheme(results()) : tables().join("\n\n"));
