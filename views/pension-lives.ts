// Is it enough? The statutory pension of typical lives by today's law, next to their last net pay and the poverty threshold. Table: node views/pension-lives.ts
// Everything is compared in the last year of work: its pay, the pension value of its 1 July and the threshold of that year, then put into prices of 2026.
import { readFileSync } from "node:fs";
import { forecast, openSources, startAt, type Choice, type ForecastYear, type Sources } from "../cases/de/forecast.ts";
import { inPricesOf, money, priceIndex } from "../packages/money/index.ts";
import { rangeOf } from "../packages/runner/index.ts";
import { outcomes } from "../replays/de-pensions/outcomes.ts";
import { grossPension, payFigures, typicalLives, type TypicalLife } from "../rules/de/pension/points.ts";
import { householdTaxes, type Person } from "../rules/de/tax/household.ts";
import { pensionTaxableShare, taxLaw } from "../rules/de/tax/law.ts";

const REPORT = 2026, PRICES_OF = 2026;
/** The last year with contribution rates and ceilings in the tax table. */
const LAW_YEAR = 2027;
/** Our assumption, not a forecast. */
const INFLATION = 0.02;
/** Our yardstick, not law: this share of the last net pay. */
export const GOAL = 0.7;
/** Net income a month below which one person living alone counts as at risk of poverty. The survey of 2025 asks for the income of 2024. */
export const THRESHOLD = {
  euros: 1446, incomeOf: 2024, published: "2026-02-03", source: "https://www.destatis.de/DE/Presse/Pressemitteilungen/2026/02/PD26_039_63.html",
};
/** Past misses this many years ahead and more stand for everything later. */
const FAR_AHEAD = 10;

type Year = { readonly pay: number; readonly rate: number; readonly value: number; readonly level: number };
export type Outlook = {
  /** Average pay a year, contribution rate, pension value and level. `fall` is how much the level loses each year after the forecast. */
  readonly at: (year: number, fall: number) => Year;
  readonly last: number;
  readonly yearlyFall: number;
  /** How far the level can be off, as a share. */
  readonly miss: (year: number) => number;
  readonly floor: (year: number) => number;
};

/** Euros a month in prices of 2026. */
export type Living = {
  readonly gross: number;
  readonly net: number;
  readonly ofLastPay: number;
  readonly ofThreshold: number;
  readonly gap: number;
};
export type Result = {
  readonly life: TypicalLife;
  readonly lastYear: number;
  readonly lastNetPay: number;
  readonly threshold: number;
  /** The level of 2040 stays, or goes on falling. */
  readonly held: Living;
  readonly falling: Living;
  /** The falling line less a past miss, the held line plus one. */
  readonly low: Living;
  readonly high: Living;
};

export function outlookFrom(sources: Sources): Outlook {
  const root = new URL("../replays/de-pensions/", import.meta.url), read = (file: string) => JSON.parse(readFileSync(new URL(file, root), "utf8"));
  const choice: Choice = read("choice.json"), start = startAt(REPORT, sources), rows = forecast(start, choice);
  const end = rows.at(-1)!, growth = start.input.path.pay, first = start.input.path.from;
  const misses = levelMisses([...read("results/open.json").forecasts, ...read("results/locked.json").forecasts], nameOf(choice), sources);
  const row = (year: number): ForecastYear => {
    const found = rows[Math.min(year, end.year) - REPORT];
    if (!found) throw new Error(`no forecast for ${year}`);
    return found;
  };
  /** From the last final average pay on; after the forecast pay grows as in its last year. */
  const pay = (year: number): number =>
    span(first + 1, year).reduce((level, y) => level * (1 + growth[Math.min(y, end.year) - first]!), payFigures(first).averagePay);
  const at = (year: number, fall: number): Year => {
    const { value, level, accounts: { rate } } = row(year), later = level - fall * Math.max(0, year - end.year);
    return { pay: pay(year), rate, value: (value * pay(year) * later) / (pay(Math.min(year, end.year)) * level), level: later };
  };
  const guaranteed = span(REPORT, end.year).findLast((year) => start.input.law.floorLevel(year) !== undefined)!;
  return {
    at,
    last: end.year,
    yearlyFall: (row(guaranteed).level - end.level) / (end.year - guaranteed),
    miss: (year) => missFor(misses, year - REPORT),
    floor: (year) => start.input.law.floorLevel(year) ?? 0,
  };
}

type Said = { readonly method: string; readonly report: number; readonly said: readonly { readonly year: number; readonly level: number }[] };
type Miss = { readonly ahead: number; readonly by: number };

const nameOf = ({ pay, contributors, points }: Choice): string => `pay ${pay}, contributors ${contributors}, points ${points}`;

/** What came less what our method had said, for all reports from 2005 to 2025. */
function levelMisses(forecasts: readonly Said[], method: string, sources: Sources): Miss[] {
  const came = outcomes(sources.ledger).level;
  return forecasts.filter((f) => f.method === method).flatMap(({ report, said }) => said.flatMap(({ year, level }) => {
    const outcome = came.get(year);
    return outcome && year > report ? [{ ahead: year - report, by: outcome.value - level }] : [];
  }));
}

/** The distance that held in 8 of 10 cases, counted to both sides alike: that nearly all late misses went one way is no tested rule. */
export function missFor(misses: readonly Miss[], ahead: number): number {
  const alike = misses.filter((miss) => (ahead < FAR_AHEAD ? miss.ahead === ahead : miss.ahead >= FAR_AHEAD));
  return rangeOf(alike.flatMap(({ by }) => [by, -by])).high;
}

export function resultFor(life: TypicalLife, outlook: Outlook): Result {
  const start = life.birthYear + life.ages.regular / 12, lastYear = start - 1;
  const held = outlook.at(lastYear, 0), falling = outlook.at(lastYear, outlook.yearlyFall), miss = outlook.miss(lastYear);
  const childless = life.births.length === 0, age = lastYear - life.birthYear;
  const today = (euros: number): number => inPricesOf(money(euros, EUROS_A_MONTH, lastYear), PRICES_OF, prices(lastYear)).amount;
  const net = (person: Pick<Person, "salary" | "pension" | "pensionTaxableShare">): number =>
    today(takeHome({ ...person, childless, age }, held, outlook.at(LAW_YEAR, 0).pay) / 12);

  const lastNetPay = net({ salary: held.pay * life.pay.at(-1)!, pension: 0, pensionTaxableShare: 0 });
  const threshold = today((THRESHOLD.euros * held.pay) / payFigures(THRESHOLD.incomeOf).averagePay);
  const { total, points: { longService }, factor } = life.atRegularAge;
  /** The supplement for long service is free of tax (section 3 no. 14a EStG). */
  const taxed = pensionTaxableShare(start) * (1 - longService / total);
  const living = ({ value, level }: Year, realLevel = level): Living => {
    const pension = grossPension(total, factor!, (value * realLevel) / level), left = net({ salary: 0, pension: 12 * pension, pensionTaxableShare: taxed });
    return { gross: today(pension), net: left, ofLastPay: left / lastNetPay, ofThreshold: left / threshold, gap: Math.max(0, GOAL * lastNetPay - left) };
  };
  return {
    life, lastYear, lastNetPay, threshold, held: living(held), falling: living(falling),
    low: living(falling, Math.max(outlook.floor(lastYear), falling.level - miss)), high: living(held, held.level + miss),
  };
}

const EUROS_A_MONTH = { currency: "EUR", prices: "current", kind: "per month", scope: "per person", place: "DE" } as const;
const prices = (until: number) => priceIndex("consumer prices", "DE", PRICES_OF + 1, span(PRICES_OF + 1, until).map(() => INFLATION));

/** Allowances, tax brackets and ceilings grow with average pay, so the law is applied to the same income at the pay of its own year. */
function takeHome(person: Person, { pay, rate }: Year, payOfLaw: number): number {
  const grown = pay / payOfLaw, law = { ...taxLaw(LAW_YEAR), pensionRate: rate };
  return grown * householdTaxes(law, [{ ...person, salary: person.salary / grown, pension: person.pension / grown }]).takeHome;
}

const span = (from: number, to: number): number[] => Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i);

export const results = (outlook: Outlook = outlookFrom(openSources())): Result[] => typicalLives().map((life) => resultFor(life, outlook));

const SHORT: Readonly<Record<string, string>> = {
  "average pay": "average", "half of average pay": "half", "one and a half times average pay": "1.5 times",
  "average pay, ten years of part time, two children": "part time, 2 children",
};

export function table(list: readonly Result[]): string {
  const euros = (x: number): string => (Math.round(x / 10) * 10).toLocaleString("en-US"), percent = (x: number): string => `${Math.round(x * 100)}%`;
  const rows = list.map(({ life, lastYear, lastNetPay, held, falling, low, high }) => {
    const both = (of: (living: Living) => string): string => [...new Set([of(held), of(falling)])].join(" / ");
    return [
      life.birthYear, lastYear + 1, SHORT[life.name]!, euros(lastNetPay),
      both((x) => euros(x.gross)), both((x) => euros(x.net)), `${euros(low.net)} to ${euros(high.net)}`,
      both((x) => percent(x.ofLastPay)), both((x) => percent(x.ofThreshold)), both((x) => euros(x.gap)),
    ];
  });
  const head = ["Born", "Retires", "Pay", "Last net pay", "Pension, gross", "Pension, net", "Net, low to high",
    "Of last net pay", "Of poverty threshold", "Missing to 70%"];
  return [head, head.map(() => "---"), ...rows].map((cells) => `| ${cells.join(" | ")} |`).join("\n");
}

if (import.meta.main) console.log(table(results()));
