// Tables and sentences about one outcome of a wave. The rehearsal on the choosing countries and the locked run both come from here.
import { average, rangeOf } from "../../packages/runner/index.ts";
import type { Data, Part, Table } from "./data.ts";
import { type Against, type Case, choose, countriesOf, differs, type Effect, learn, type Learned, missesOf, rivals, score, type Score, useHelps, verdict,
  type Version, VERSIONS } from "./technology.ts";

const points = (value: number, digits = 2) => (100 * value).toFixed(digits);
const percent = (share: number) => `${(100 * share).toFixed(0)}%`;
const row = (...cells: readonly (string | number)[]) => `| ${cells.join(" | ")} |`;
const heads = (...cells: readonly string[]) => [row(...cells), row(...cells.map(() => "---"))];
const ratio = ({ better, standardError }: Against) =>
  `${(1 - better).toFixed(2)} (± ${Number.isFinite(standardError) ? standardError.toFixed(2) : "unknown"})`;
const label = (version: Version) => `Version ${version}: ${VERSIONS[version]}`;
const capital = (text: string) => `${text[0]!.toUpperCase()}${text.slice(1)}`;
const isUse = ({ name }: Effect) => /firms|rise/.test(name);

type Learnt = Readonly<Partial<Record<Version, Learned>>>;
type Setting = Pick<Data, "useNames" | "versions" | "by">;
const learnAll = (cases: readonly Case[], { useNames, versions }: Setting): Learnt =>
  Object.fromEntries(versions.map((version) => [version, learn(cases, version, useNames)]));
const scoreAll = (learnt: Learnt, cases: readonly Case[], { versions, by }: Setting): Score[] =>
  versions.map((version) => score(learnt[version]!, learnt[4]!, cases, by));

function effectTable(learnt: Learnt, all: boolean): string[] {
  const line = (version: Version, effect: Effect) => {
    const { name, value, error, limit } = effect, [size, digits] = isUse(effect) || name === "constant" ? [100, 3] : [1, 2];
    const show = (x: number) => (size * x).toFixed(digits);
    return row(version, name, show(value), show(error), `${show(value - limit * error)} to ${show(value + limit * error)}`, differs(effect) ? "**yes**" : "no");
  };
  return [...heads("Version", "Part of the forecast", "Effect", "Standard error", "95% limits", "Different from zero"),
    ...Object.values(learnt).flatMap(({ fit, effects }) => effects.filter((effect) => all || isUse(effect)).map((effect) => line(fit.version, effect)))];
}

/** Every version on one part of the countries. */
function versionTable(scores: readonly Score[]): string[] {
  const { missNoChange, missSameTrend } = scores[0]!;
  return [...heads("Forecast", "Average miss", "Divided by \"the same trend\"", "Divided by \"no change\"", "Divided by version 4", "Ranges that held"),
    row("Rival: no change", points(missNoChange), (missNoChange / missSameTrend).toFixed(2), "1", "", ""),
    row("Rival: the same trend", points(missSameTrend), "1", (missSameTrend / missNoChange).toFixed(2), "", ""),
    ...scores.map((one) => row(label(one.version), points(one.miss, 3), ratio(one.sameTrend), ratio(one.noChange),
      one.expectationOnly ? ratio(one.expectationOnly) : "", percent(one.held)))];
}

function groupTable(learned: Learned, cases: readonly Case[], by: Setting["by"]): string[] {
  const own = missesOf(learned, cases), { noChange, sameTrend } = rivals(cases);
  const lines = (kind: "country" | "period") => [...new Set(cases.map((entry) => entry[kind]))].sort().map((group) => {
    const places = cases.flatMap((entry, i) => entry[kind] === group ? [i] : []);
    const mean = (values: readonly number[]) => points(places.reduce((sum, i) => sum + values[i]!, 0) / places.length);
    return row(group, places.length, mean(own), mean(noChange), mean(sameTrend));
  });
  return [...heads("Group", "Cases", "Miss of the chosen version", "No change", "The same trend"),
    ...(by === "period" ? lines("period") : []), ...lines("country")];
}

/** What the wave says about the technology itself, apart from the verdict. */
function answer(result: Score, learned: Learned): string {
  if (result.version === 4) return "Version 4 was chosen: **use of the technology does not help to forecast jobs in this wave.**";
  const effect = learned.effects.filter(isUse).some(differs) ? "an effect of use is" : "no effect of use is";
  return `The chosen version has an effect of use. It is ${useHelps(result) ? "" : "**not** "}closer than the expectation alone (version 4) by more than one ` +
    `standard error. In the learning countries ${effect} different from zero.`;
}

/** What the effect of version 1 means at the use that was measured. */
function sizes(cases: readonly Case[], learnt: Learnt, useNames: readonly string[]): string[] {
  return useNames.map((name, k) => {
    const { low, middle, high } = rangeOf(cases.map((entry) => entry.use[k]!)), { value, error, limit } = learnt[1]!.effects.filter(isUse)[k]!;
    const show = (x: number) => points(x * (high - low)), plain = (x: number) => String(Number(x.toPrecision(2)));
    return `- ${capital(name)}: 10% of the learning cases are below ${plain(low)}, half below ${plain(middle)}, 90% below ${plain(high)}. Between the two ` +
      `ends version 1 gives ${show(value)} points of growth a year (95% limits ${show(value - limit * error)} to ${show(value + limit * error)}).`;
  });
}

/** Version 1 without the 5% of learning cases with the largest rise. */
function withoutLargest(cases: readonly Case[], useNames: readonly string[]): string[] {
  const rise = (entry: Case) => entry.use.at(-1)!;
  const drop = new Set(cases.toSorted((a, b) => rise(b) - rise(a)).slice(0, Math.ceil(cases.length / 20)));
  return learn(cases.filter((entry) => !drop.has(entry)), 1, useNames).effects.filter(isUse).map((effect) =>
    `- Without the ${drop.size} cases with the largest rise, ${effect.name}: ${points(effect.value, 3)} (standard error ${points(effect.error, 3)}), ` +
    `${differs(effect) ? "different" : "not different"} from zero.`);
}

type Lines = readonly string[];
export type Outcome = { readonly headline: string; readonly text: Lines; readonly json: { readonly coefficients: readonly Effect[] } };

/** Everything about one outcome on one part of the countries. */
export function report(name: string, tables: Table, part: Part, chosen: Version, setting: Setting, counts: boolean): Outcome {
  const learnt = learnAll(tables.learn, setting), learned = learnt[chosen]!, { low, high } = learned, cases = tables[part];
  const scores = scoreAll(learnt, cases, setting), result = scores.find((one) => one.version === chosen)!, { passed, reasons } = verdict(result);
  const text = [
    `${result.cases} cases in ${result.countries} countries (${countriesOf(cases).join(" ")}). Misses are points of growth a year. ` +
    `Behind ± stands one standard error, over ${setting.by === "period" ? "periods" : "countries"}.`, "", ...versionTable(scores), ""];
  const json = { outcome: name, counted: counts, part, chosen, result, allVersions: scores, coefficients: learned.effects, range: { low, high } };
  if (!counts) return { headline: `${capital(name)} (version ${chosen})`, text, json };
  return {
    headline: `${capital(name)}: ${passed ? "PASSED by the letter of the rules" : `NOT PASSED, ${reasons.join("; ")}`}.`,
    text: [answer(result, learned), "", ...text,
      `Chosen: version ${chosen}. Its 80% range is the forecast ${points(low)} to +${points(high)} points. ` +
        `It held in ${percent(result.held)} of the cases.`, "",
      ...(setting.by === "period" ? [`With errors over countries instead of periods: ${ratio(result.byCountry.sameTrend)} of "the same trend", ` +
        `${ratio(result.byCountry.noChange)} of "no change".`, ""] : []),
      "Miss by group:", "", ...groupTable(learned, cases, setting.by), ""],
    json: { ...json, ...{ passed, reasons, useHelps: useHelps(result) } } };
}

/** All versions of one outcome on the learning and the choosing countries, and which one wins. */
export function compare(name: string, tables: Table, setting: Setting):
  { readonly chosen: Version; readonly text: Lines; readonly json: object } {
  const learnt = learnAll(tables.learn, setting), scores = scoreAll(learnt, tables.choose, setting), chosen = choose(scores), [any] = scores;
  const shocks = tables.learn.map((entry) => entry[setting.by]), before = rivals(tables.learn), learned = learnt[chosen]!;
  const zero = average(before.noChange, shocks), trend = average(before.sameTrend, shocks);
  const line = ({ version, miss }: Score) => {
    const learning = average(learnt[version]!.misses.map(Math.abs), shocks);
    return row(label(version), points(learning, 3), (learning / trend).toFixed(3), points(miss, 3), (miss / any!.missSameTrend).toFixed(3));
  };
  return { chosen,
    json: { version: chosen, meaning: VERSIONS[chosen], missesChoosing: Object.fromEntries(scores.map(({ version, miss }) => [version, miss])),
      coefficients: learned.effects, range: { low: learned.low, high: learned.high } },
    text: [`## ${capital(name)}`, "", `**Choice: version ${chosen}, ${VERSIONS[chosen]}** (smallest miss in the choosing countries).`, "",
      `Learning countries, each forecast without itself (${tables.learn.length} cases, ${countriesOf(tables.learn).length} countries), ` +
      `and choosing countries (${tables.choose.length} cases, ${countriesOf(tables.choose).length} countries):`, "",
      ...heads("Forecast", "Miss, learning", "Divided by \"the same trend\"", "Miss, choosing", "Divided by \"the same trend\""),
      row("Rival: no change", points(zero, 3), (zero / trend).toFixed(3), points(any!.missNoChange, 3),
        (any!.missNoChange / any!.missSameTrend).toFixed(3)),
      row("Rival: the same trend", points(trend, 3), "1", points(any!.missSameTrend, 3), "1"), ...scores.map(line),
      ...(setting.versions.includes(2) ? [] : [row(label(2), "not applicable: the same as version 1", "", "", "")]), "",
      "Effects in the learning countries. Constant and use: points of growth a year, use per unit named. The other parts: points per point.", "",
      ...effectTable(learnt, true), "", ...sizes(tables.learn, learnt, setting.useNames), ...withoutLargest(tables.learn, setting.useNames), ""] };
}

export const effectsOfUse = (cases: readonly Case[], setting: Setting): string[] => effectTable(learnAll(cases, setting), false);
