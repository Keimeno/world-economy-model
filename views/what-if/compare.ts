// One official estimate next to our own run of the same measure. papers.ts lists what is compared, estimates.ts prints it.
import { readFileSync } from "node:fs";
import type { Sources } from "../../cases/de/forecast.ts";
import type { PensionSetting, Setting } from "../../cases/de/levers/types.ts";
import { MIDDLE } from "../../cases/de/middle.ts";
import { outlook, quick, START, TODAY, type Chances, type Outlook, type Scenario } from "../../cases/de/outlook.ts";
import { chancesOf, middleDraw } from "../../cases/de/uncertain.ts";
import { inputsFor, settingOn, withChanges } from "../../cases/de/what-if.ts";
import { readTable, type CheckedChange } from "../../packages/questions/index.ts";
import { lawKnownOn } from "../../rules/de/pension/law.ts";

const MILLIONS = 10 ** 3;

export type Options = {
  /** Law of this day; left out: that of the question. */
  readonly law?: string;
  readonly scenario?: Partial<Scenario>;
  readonly chances?: Partial<Chances>;
  readonly setting?: (setting: PensionSetting) => PensionSetting;
  /** Holds with and without the measure. */
  readonly both?: readonly CheckedChange[];
  /** Our change starts so many years after theirs: read as many years after the start. */
  readonly later?: number;
  /** Adds what cannot be run, because it lies before 2026. */
  readonly plus?: (before: Outlook, after: Outlook, year: number) => Effect;
};
export type Step = { readonly name: string; readonly changes: readonly CheckedChange[]; readonly options?: Options };
export type Case = {
  readonly id: string;
  readonly what: string;
  /** Rows of data/facts/de-measures/estimates.csv: document and beginning of the measure. */
  readonly doc: string;
  readonly measure: string;
  /** A year, or the words of a paper that names none and the year in which we look. */
  readonly years: readonly Year[];
  readonly steps: readonly Step[];
  /** The measure is in today's law. So the run with the change is the one without the measure. */
  readonly inForce?: boolean;
  /** The level of all pensions and not of a new one, as the paper has it. */
  readonly levelOfAll?: boolean;
};
export type Year = number | readonly [paper: string, ours: number];
export type Effect = { readonly rate: number; readonly level: number; readonly federal: number };

const rows = readTable(readFileSync(new URL("../../data/facts/de-measures/estimates.csv", import.meta.url), "utf8"));

/** What a paper prints as the change in a year, as a share or in billion euros; from the two values if it prints no difference. */
export function officialOf(doc: string, measure: string, outcome: string, year: string): number | undefined {
  const row = rows.find((r) => r.doc === doc && r.measure!.startsWith(measure) && r.outcome === outcome && r.year === year
    && (outcome !== "federal_money" || r.outcome_unit === "billion euros"));
  if (!row) return undefined;
  return row.change !== "" ? Number(row.change) : row.with !== "" && row.without !== "" ? Number(row.with) - Number(row.without) : undefined;
}

export const middleOf = (sources: Sources, changes: readonly CheckedChange[]) =>
  middleDraw(Object.fromEntries(Object.entries(inputsFor(sources, changes)).map(([name, { input }]) => [name, input])));

/** The law of today with and without what a step changes. */
function runs(sources: Sources, { changes, options = {} }: Step): readonly [Outlook, Outlook] {
  const { law, scenario = {}, chances = {}, setting = (x) => x, both = [] } = options;
  const draw = middleOf(sources, [...both, ...changes]), today = settingOn(TODAY);
  const start: Setting = law ? { ...today, pensions: { ...today.pensions, law: quick(lawKnownOn(law, { withBills: true })) } } : today;
  const run = (list: readonly CheckedChange[]) => outlook(sources, { ...MIDDLE, ...scenario },
    { setting: setting(withChanges(start, list, draw).pensions), chances: { ...chancesOf(draw), ...chances } });
  return [run(both), run([...both, ...changes])];
}

const federalOf = ({ income }: Outlook["rows"][number]["accounts"]): number =>
  (income.federalGeneral + income.federalAdditional + income.federalRaised + income.floorRefund + income.mothersRefund + income.children) / MILLIONS;

/** In points and billion euros of the year. The rate moves in steps, so it is the average of the five years around the year, as far as there are any. */
export function effect(before: Outlook, after: Outlook, year: number, levelOfAll = false): Effect {
  const i = year - START, around = [-2, -1, 0, 1, 2].map((d) => i + d).filter((at) => at > 0 && at < before.rows.length);
  const rate = around.reduce((all, at) => all + after.rows[at]!.accounts.rate - before.rows[at]!.accounts.rate, 0) / around.length;
  const [a, b] = [before.rows[i]!, after.rows[i]!], level = (row: typeof a) => row.level * (levelOfAll ? row.inPayment ?? 1 : 1);
  return { rate: 100 * rate, level: 100 * (level(b) - level(a)), federal: federalOf(b.accounts) - federalOf(a.accounts) };
}

export type Compared = Case & { readonly found: readonly {
  readonly year: Year;
  readonly official: { readonly [item in keyof Effect]?: number };
  /** One for each step. */
  readonly ours: readonly Effect[];
}[] };

export function compare(sources: Sources, one: Case): Compared {
  const made = one.steps.map((step) => ({ step, pair: one.inForce ? runs(sources, step).toReversed() as [Outlook, Outlook] : runs(sources, step) }));
  const found = one.years.map((year) => {
    const [inPaper, inOurs] = typeof year === "number" ? [String(year), year] : year;
    const of = (outcome: string) => officialOf(one.doc, one.measure, outcome, inPaper);
    const points = (outcome: string) => (of(outcome) === undefined ? undefined : 100 * of(outcome)!);
    const official = Object.entries({ rate: points("pension_contribution_rate"), level: points("pension_level_before_tax"), federal: of("federal_money") });
    const ours = made.map(({ step: { options = {} }, pair: [before, after] }) => {
      const at = inOurs + (options.later ?? 0), first = effect(before, after, at, one.levelOfAll), more = options.plus?.(before, after, at);
      return more ? { rate: first.rate + more.rate, level: first.level + more.level, federal: first.federal + more.federal } : first;
    });
    return { year, official: Object.fromEntries(official.filter(([, x]) => x !== undefined)), ours };
  });
  return { ...one, found };
}
