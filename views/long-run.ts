// Where today's pension law leads until 2070 if people, work and pay go on in a stated way: scenarios, not forecasts. Prints the first table of LONG-RUN.md:
// node views/long-run.ts. The calculation is in cases/de/outlook.ts, the choice of the middle case in cases/de/middle.ts.
import { openSources, type Sources } from "../cases/de/forecast.ts";
import { MIDDLE } from "../cases/de/middle.ts";
import { aged, outlook, type Scenario } from "../cases/de/outlook.ts";

export { MIDDLE } from "../cases/de/middle.ts";
export { END, peopleOf, START, type Scenario } from "../cases/de/outlook.ts";
export const YEARS_SHOWN = [2030, 2040, 2050, 2060, 2070] as const;

export type Row = {
  readonly year: number;
  readonly rate: number;
  readonly level: number;
  /** Euros a month for one point on 1 July, in money of that year. */
  readonly value: number;
  /** Subsidies and refunds of the federal budget without its contributions for children, as a share of all gross wages and salaries. */
  readonly federal: number;
  /** All spending of the pension insurance as a share of all gross wages and salaries. */
  readonly spending: number;
  /** People aged 20 to 66 per person aged 67 and older on 1 January. */
  readonly perOlder: number;
};

/** Fades more slowly than the block has it. Without any fading nine in ten would work at 66 in 2070, which nobody has seen anywhere. */
const LONGER = 0.98;
const GOOD: Partial<Scenario> = { migration: 3, lives: "low", workTrendKept: LONGER };
const BAD: Partial<Scenario> = { migration: 1, lives: "high", workTrendKept: 0 };

export const SCENARIOS: Readonly<Record<string, Partial<Scenario>>> = {
  "Middle": {},
  "Migration 150,000 a year": { migration: 1 },
  "Migration 350,000 a year": { migration: 3 },
  "Migration 497,000 a year (our own path)": { migration: "ours" },
  "Shares at work stay as in 2025": { workTrendKept: 0 },
  "Older people work more for longer": { workTrendKept: LONGER },
  "People live shorter (office, low)": { lives: "low" },
  "People live longer (office, high)": { lives: "high" },
  "Pay grows 2% from 2031 on": { payGrowth: 0.02 },
  "Pay grows 4% from 2031 on": { payGrowth: 0.04 },
  "No more points per person after birth year 1957": { pointsGrow: false },
  "All three good for the pension system": GOOD,
  "All three bad for it": BAD,
};

/** The yearly rows from 2026 to 2070. `changes` says what is different from the middle. */
export function longRun(sources: Sources, changes: Partial<Scenario> = {}): Row[] {
  const { rows, people, allPay } = outlook(sources, { ...MIDDLE, ...changes });
  return rows.map(({ year, accounts, level, value }, i) => {
    const { federalGeneral, federalAdditional, federalRaised, floorRefund, mothersRefund } = accounts.income;
    return {
      year,
      rate: accounts.rate,
      level,
      value,
      federal: (federalGeneral + federalAdditional + federalRaised + floorRefund + mothersRefund) / allPay[i]!,
      spending: Object.values(accounts.spending).reduce((all, item) => all + item, 0) / allPay[i]!,
      perOlder: aged(people, i, 20, 67) / aged(people, i, 67),
    };
  });
}

/** The first table of LONG-RUN.md. */
export function table(sources: Sources): string {
  const shown = Object.entries(SCENARIOS).map(([name, changes]) => {
    const rows = longRun(sources, changes).filter(({ year }) => YEARS_SHOWN.some((y) => y === year));
    const cells = (of: (row: Row) => string) => rows.map(of).join(" / ");
    const percent = (item: "rate" | "level" | "federal") => cells((row) => (100 * row[item]).toFixed(1));
    return `| ${[name, percent("rate"), percent("level"), percent("federal"), cells((row) => row.perOlder.toFixed(1))].join(" | ")} |`;
  });
  return ["| Scenario | Contribution rate, % | Pension level, % | Federal money, % of all pay | People aged 20 to 66 per person aged 67+ |",
    "| --- | --- | --- | --- | --- |", ...shown].join("\n");
}

if (import.meta.main) console.log(table(openSources()));
