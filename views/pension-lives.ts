// Is it enough? The statutory pension of typical lives by today's law, next to their last net pay and the poverty threshold. Table: node views/pension-lives.ts
// Everything is compared in the last year of work: its pay, the pension value of its 1 July and the threshold of that year, then put into prices of 2026.
import { readFileSync } from "node:fs";
import { openSources, startAt, type Choice, type Sources } from "../cases/de/forecast.ts";
import { inPricesOf, money, priceIndex } from "../packages/money/index.ts";
import { rangeOf } from "../packages/runner/index.ts";
import { outcomes } from "../replays/de-pensions/outcomes.ts";
import { grossPension, payFigures, typicalLives, type TypicalLife } from "../rules/de/pension/points.ts";
import { householdTaxes, type Person } from "../rules/de/tax/household.ts";
import { pensionTaxableShare, taxLaw } from "../rules/de/tax/law.ts";
import { END, longRun, MIDDLE, type Scenario } from "./long-run.ts";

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

/** The two ways to go on (LONG-RUN.md): migration as in our forecast, or as the statistics office and the government have it. */
const LINES = { ours: { migration: "ours" }, office: MIDDLE } as const satisfies Record<string, Partial<Scenario>>;
export type Line = keyof typeof LINES;

type Year = { readonly pay: number; readonly rate: number; readonly value: number; readonly level: number };
export type Outlook = {
  /** Average pay a year, contribution rate, pension value and level. */
  readonly at: (year: number, line: Line) => Year;
  /** How far the level can be off, as a share. */
  readonly miss: (year: number) => number;
  readonly floor: (year: number) => number;
};

/** Euros a month in prices of 2026. */
export type Living = {
  readonly lastNetPay: number;
  readonly gross: number;
  readonly net: number;
  readonly ofLastPay: number;
  readonly ofThreshold: number;
  readonly gap: number;
};
export type Result = Readonly<Record<Line, Living>> & {
  readonly life: TypicalLife;
  readonly lastYear: number;
  readonly threshold: number;
  /** The office's line less a past miss, our line plus one. */
  readonly low: Living;
  readonly high: Living;
};

export function outlookFrom(sources: Sources): Outlook {
  const root = new URL("../replays/de-pensions/", import.meta.url), read = (file: string) => JSON.parse(readFileSync(new URL(file, root), "utf8"));
  const { input: { path, law } } = startAt(REPORT, sources), first = path.from, lastPrinted = first + path.pay.length - 1;
  const misses = levelMisses([...read("results/open.json").forecasts, ...read("results/locked.json").forecasts], nameOf(read("choice.json")), sources);
  const rows = { ours: longRun(sources, LINES.ours), office: longRun(sources, LINES.office) };
  /** From the last final average pay on. */
  const pay = (year: number): number => span(first + 1, year).reduce(
    (level, y) => level * (1 + (y > lastPrinted ? MIDDLE.payGrowth : path.pay[y - first]!)), payFigures(first).averagePay);
  return {
    at: (year, line) => {
      const known = Math.min(year, END), { rate, level, value } = rows[line][known - REPORT]!;
      return { pay: pay(year), rate, level, value: year > END ? (value * pay(year)) / pay(END) : value };
    },
    miss: (year) => missFor(misses, year - REPORT),
    floor: (year) => law.floorLevel(year) ?? 0,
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
  const ours = outlook.at(lastYear, "ours"), office = outlook.at(lastYear, "office"), miss = outlook.miss(lastYear);
  const childless = life.births.length === 0, age = lastYear - life.birthYear;
  const today = (euros: number): number => inPricesOf(money(euros, EUROS_A_MONTH, lastYear), PRICES_OF, prices(lastYear)).amount;
  const net = (year: Year, person: Pick<Person, "salary" | "pension" | "pensionTaxableShare">): number =>
    today(takeHome({ ...person, childless, age }, year, outlook.at(LAW_YEAR, "ours").pay) / 12);

  const threshold = today((THRESHOLD.euros * ours.pay) / payFigures(THRESHOLD.incomeOf).averagePay);
  const { total, points: { longService }, factor } = life.atRegularAge;
  /** The supplement for long service is free of tax (section 3 no. 14a EStG). */
  const taxed = pensionTaxableShare(start) * (1 - longService / total);
  const living = (year: Year, realLevel = year.level): Living => {
    const pension = grossPension(total, factor!, (year.value * realLevel) / year.level);
    const left = net(year, { salary: 0, pension: 12 * pension, pensionTaxableShare: taxed });
    const lastNetPay = net(year, { salary: year.pay * life.pay.at(-1)!, pension: 0, pensionTaxableShare: 0 });
    const gap = Math.max(0, GOAL * lastNetPay - left);
    return { lastNetPay, gross: today(pension), net: left, ofLastPay: left / lastNetPay, ofThreshold: left / threshold, gap };
  };
  return {
    life, lastYear, threshold, ours: living(ours), office: living(office),
    low: living(office, Math.max(outlook.floor(lastYear), office.level - miss)), high: living(ours, ours.level + miss),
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
  const rows = list.map(({ life, lastYear, ours, office, low, high }) => {
    const both = (of: (living: Living) => string): string => [...new Set([of(ours), of(office)])].join(" / ");
    return [
      life.birthYear, lastYear + 1, SHORT[life.name]!, both((x) => euros(x.lastNetPay)),
      both((x) => euros(x.gross)), both((x) => euros(x.net)), `${euros(low.net)} to ${euros(high.net)}`,
      both((x) => percent(x.ofLastPay)), both((x) => percent(x.ofThreshold)), both((x) => euros(x.gap)),
    ];
  });
  const head = ["Born", "Retires", "Pay", "Last net pay", "Pension, gross", "Pension, net", "Net, low to high",
    "Of last net pay", "Of poverty threshold", "Missing to 70%"];
  return [head, head.map(() => "---"), ...rows].map((cells) => `| ${cells.join(" | ")} |`).join("\n");
}

if (import.meta.main) console.log(table(results()));
