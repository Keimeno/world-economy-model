// Second layer of proof (BUILD.md): fed with a report's own assumptions, does the loop meet the report's own forecast? Prints the table of REPRODUCE.md:
// node replays/de-pensions/reproduce.ts. Nothing here is held against what came, so it runs for all reports, the locked ones too.
import { run } from "../../blocks/pension-money/index.ts";
import { openLedger } from "../../cases/de/facts.ts";
import { reportCase, rules, type Expected } from "../../cases/de/report.ts";
import type { Ledger } from "../../packages/records/index.ts";
import type { YearRow } from "../../rules/de/pension/types.ts";

type Item = "rate" | "value" | "level" | "federal";
/** Average and largest distance over all forecast years, and how many years are further off than the limit. */
export type Miss = { readonly average: number; readonly largest: number; readonly outside: number };
export type ReportMiss = { readonly report: number; readonly years: number } & Readonly<Record<Item, Miss>>;

const ITEMS: readonly Item[] = ["rate", "value", "level", "federal"];
/** For a single year, as in cases/de/report.test.ts. Rate and level in points, value and federal money as a share of the report's figure. */
export const LIMITS: Readonly<Record<Item, number>> = { rate: 0.002, value: 0.004, level: 0.003, federal: 0.015 };
/** The rule of README.md, on average over all reports. */
export const ON_AVERAGE = { rate: 0.002, level: 0.003 };

export function reproduce(ledger: Ledger = openLedger()): ReportMiss[] {
  return Array.from({ length: 2026 - 2005 + 1 }, (_, i) => missesOf(ledger, 2005 + i));
}

function missesOf(ledger: Ledger, report: number): ReportMiss {
  const input = reportCase(ledger, report);
  const rows = new Map(run({ ...input, rules }).map((row) => [row.year, row]));
  const missOf = (item: Item): Miss => {
    const misses = input.expected.map((expected) => Math.abs(distance(item, rows.get(expected.year)!, expected)));
    return { average: mean(misses), largest: Math.max(...misses), outside: misses.filter((miss) => miss > LIMITS[item] + 1e-9).length };
  };
  return { report, years: input.expected.length, rate: missOf("rate"), value: missOf("value"), level: missOf("level"), federal: missOf("federal") };
}

function distance(item: Item, { accounts, value, level }: YearRow, expected: Expected): number {
  const printed = expected[item];
  if (printed === undefined) throw new Error(`the report gives no ${item} for ${expected.year}`);
  const { federalGeneral, federalAdditional, federalRaised } = accounts.income;
  if (item === "rate") return accounts.rate - printed;
  if (item === "level") return level - printed;
  return (item === "value" ? value : federalGeneral + federalAdditional + federalRaised) / printed - 1;
}

/** The table of REPRODUCE.md: average / largest miss, then the years outside the limits. */
export function table(misses: readonly ReportMiss[]): string {
  const cell = ({ average, largest }: Omit<Miss, "outside">) => `${(100 * average).toFixed(2)} / ${(100 * largest).toFixed(2)}`;
  const outside = (row: ReportMiss) => ITEMS.filter((item) => row[item].outside > 0).map((item) => `${item} ${row[item].outside}`).join(", ") || "none";
  const all = (item: Item) => cell({ average: mean(misses.map((row) => row[item].average)), largest: Math.max(...misses.map((row) => row[item].largest)) });
  return [
    "| Report | Rate, points | Value, % | Level, points | Federal money, % | Years outside |",
    "| --- | --- | --- | --- | --- | --- |",
    ...misses.map((row) => `| ${row.report} | ${ITEMS.map((item) => cell(row[item])).join(" | ")} | ${outside(row)} |`),
    `| All | ${ITEMS.map(all).join(" | ")} | |`,
  ].join("\n");
}

export const mean = (values: readonly number[]): number => values.reduce((sum, value) => sum + value, 0) / values.length;

if (import.meta.main) console.log(table(reproduce()));
