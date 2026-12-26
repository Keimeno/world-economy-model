// The numbers behind ai-poor-and-rich-countries.md. Run: node views/answers/ai-poor-and-rich-countries.ts
// Reads data/model.db (World Bank, copies of 25 December 2026), experiments/technology-and-jobs/ai-world.csv and paths/ai/scenarios.json. No forecast.
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import scenarios from "../../paths/ai/scenarios.json" with { type: "json" };

const ROOT = new URL("../../", import.meta.url);
export const GROUPS = ["low", "lower-middle", "upper-middle", "high"] as const;
export type Group = (typeof GROUPS)[number];
type ByGroup<T> = Record<Group, T>;
const each = <T>(make: (group: Group) => T): ByGroup<T> =>
  ({ low: make("low"), "lower-middle": make("lower-middle"), "upper-middle": make("upper-middle"), high: make("high") });
const codes = (text: string): string[] => text.split(" ");

/** World Bank income groups of today, from https://api.worldbank.org/v2/country?format=json&per_page=400, read on 26 December 2026. */
export const NOW: ByGroup<string[]> = {
  low: codes("AF BI BF CF CD ER ET GM GW LR MG ML MZ MW NE KP RW SD SL SO SS SY TD UG YE"),
  "lower-middle": codes("AO BJ BD BO BT CI CM CG KM DJ EG GH GN HN HT IN KE KG KH KI LA LB LS MA MM MR NA NG NI NP PK PG PS SN SB ST SZ TG TJ TL TN TZ UZ "
    + "VE VU ZM ZW"),
  "upper-middle": codes("AL AR AM AZ BA BY BZ BR BW CN CO CV CU DM DO DZ EC FJ FM GA GE GQ GD GT ID IR IQ JM JO KZ LY LC LK MD MV MX MH MK ME MN MU MY PE "
    + "PH PY SV RS SR TH TM TO TR TV UA VC VN WS XK ZA"),
  high: codes("AW AD AE AS AG AU AT BE BG BH BS BM BB BN CA CH JG CL CR CW KY CY CZ DE DK ES EE FI FR FO GB GI GR GL GU GY HK HR HU IM IE IS IL "
    + "IT JP KN KR KW LI LT LU LV MO MF MC MT MP NC NL NO NR NZ OM PA PW PL PR PT PF QA RO RU SA SG SM SK SI SE SX SC TC TT UY US VG VI"),
};

/**
 * Groups of that time, by income per person in 1995: World Development Report 1997, table 1, pages 274 and 275 of the PDF
 * (https://digitallibrary.un.org/record/265911/files/WDR1997eng.pdf). Yugoslavia stands as Serbia and Montenegro.
 * Without the French overseas departments, Mayotte and the Netherlands Antilles, for which the World Bank has no figures of their own.
 */
export const IN_1995: ByGroup<string[]> = {
  low: codes("AO BI KM ER ET KE MG MW MZ RW SO SD TZ UG CD ZM ZW BJ BF CM CF TD CG CI GQ GM GH GN GW LR ML MR NE NG ST SN SL TG KH CN LA MN MM "
    + "VN AF BD BT IN NP PK LK AL AM AZ BA GE KG TJ YE GY HT HN NI"),
  "lower-middle": codes("BW DJ LS NA SZ CV FJ ID KI KP MH FM PG PH SB TH TO VU WS MV BY BG EE KZ LV LT MK MD PL RO RU SK TM UA UZ RS ME TR IR IQ JO LB SY "
    + "PS DZ EG MA TN BZ BO CO CR CU DM DO EC SV GD GT JM PA PY PE VC SR VE"),
  "upper-middle": codes("MU SC ZA GA AS MY HR CZ HU SI GR IM MT BH OM SA LY AG AR BB BR CL MX PR KN LC TT UY"),
  high: codes("AU AT BE CA DK FI FR DE IS IE IT JP KR LU NL NZ NO PT ES SE CH GB US BN PF GU HK MO NC MP SG AD JG CY FO GL LI MC IL KW QA AE AW "
    + "BS BM KY VI"),
};

/** Income (GNI) per person in 2025 in dollars, the World Bank's own average for each group and for two countries, NY.GNP.PCAP.CD, read on 26 December 2026. */
export const INCOME_2025: ByGroup<number> = { low: 843.86, "lower-middle": 2507.55, "upper-middle": 10956.48, high: 53068.23 };
/** % of people, averages of the World Bank: IT.NET.USER.ZS for 2025, EG.ELC.ACCS.ZS for 2024, read on 26 December 2026. */
export const INTERNET: ByGroup<number> = { low: 29.3, "lower-middle": 63.5, "upper-middle": 86.7, high: 92.7 };
export const POWER: ByGroup<number> = { low: 48.8, "lower-middle": 91.4, "upper-middle": 99.3, high: 100 };
/** % of jobs, read off figure O.6 of the World Development Report 2026 (page 38 of the PDF), give or take half a point. */
export const JOBS: ByGroup<{ replace: number; help: number }> = {
  low: { replace: 1.5, help: 10 }, "lower-middle": { replace: 3, help: 16.5 }, "upper-middle": { replace: 8, help: 18 }, high: { replace: 14, help: 19 },
};
/** Dollars per million tokens for text, each from the maker's own price page, read on 26 December 2026. DeepSeek asks half as much outside peak hours. */
export const OTHER_MAKERS: { name: string; in: number; out: number; page: string }[] = [
  { name: "OpenAI GPT-6 Luna", in: 0.1, out: 0.5, page: "https://developers.openai.com/api/docs/pricing" },
  { name: "DeepSeek Flash, off-peak", in: 0.15, out: 0.6, page: "https://api-docs.deepseek.com/quick_start/pricing" },
  { name: "DeepSeek Flash, peak", in: 0.3, out: 1.2, page: "https://api-docs.deepseek.com/quick_start/pricing" },
  { name: "Google Gemini 3.5 Flash-Lite", in: 0.3, out: 2.5, page: "https://ai.google.dev/gemini-api/docs/pricing" },
];
export const OPENAI_LARGE = { name: "OpenAI GPT-6.3 Astra", in: 8, out: 40, page: "https://developers.openai.com/api/docs/pricing" };
/** Our own assumption about a modest user, not a measured figure: 10 questions a day, each 1,000 tokens (pieces of words) in and 500 out. */
export const MODEST_USER = { questions: 300, in: 1000, out: 500 };

// Small tools
const sum = (list: number[]): number => list.reduce((a, b) => a + b, 0);
export function median(list: number[]): number {
  const sorted = [...list].sort((a, b) => a - b), half = sorted.length / 2;
  return sorted.length % 2 ? sorted[Math.floor(half)]! : (sorted[half - 1]! + sorted[half]!) / 2;
}
const table = (head: string[], rows: string[][]): string => [head, head.map(() => "---"), ...rows].map((row) => `| ${row.join(" | ")} |`).join("\n");
const percent = (value: number, digits = 0): string => `${value.toFixed(digits)}%`;
const signed = (value: number, digits = 1): string => `${value > 0 ? "+" : ""}${value.toFixed(digits)}`;

// Figures
export type Series = Map<string, Map<number, number>>;
export function openWorldBank(): (measure: string) => Series {
  const db = new DatabaseSync(new URL("data/model.db", ROOT).pathname, { readOnly: true });
  const query = db.prepare("select place, year, value from figures where measure = ? and source like 'worldbank/%' order by place, year");
  const kept = new Map<string, Series>();
  return (measure) => {
    if (kept.has(measure)) return kept.get(measure)!;
    const found: Series = new Map();
    kept.set(measure, found);
    for (const row of query.all(measure)) {
      const place = String(row.place);
      if (!found.has(place)) found.set(place, new Map());
      found.get(place)!.set(Number(row.year), Number(row.value));
    }
    if (found.size === 0) throw new Error(`${measure} is not in data/model.db`);
    return found;
  };
}

export interface AiRow { country: string; name: string; period: string; measure: string; value: number; note: string }
export function openAiWorld(): AiRow[] {
  const [, ...lines] = readFileSync(new URL("experiments/technology-and-jobs/ai-world.csv", ROOT), "utf8").trim().split(/\r?\n/);
  return lines.map((line) => {
    const cells = [...line.matchAll(/(?:^|,)(?:"((?:[^"]|"")*)"|([^,]*))/g)].map((hit) => hit[1] ?? hit[2] ?? "");
    return { country: cells[0]!, name: cells[1]!, period: cells[2]!, measure: cells[3]!, value: Number(cells[4]), note: cells[6]! };
  });
}

/** The value of a year, or of the nearest earlier one within `back` years. */
function latest(series: Map<number, number> | undefined, year: number, back: number): number | undefined {
  for (let y = year; y >= year - back; y -= 1) if (series?.has(y)) return series.get(y);
  return undefined;
}

// 1. Who uses AI
export interface User { country: string; name: string; use: number; before: number; income: number; people: number; copied: boolean }
export function users(ai: AiRow[], bank: (measure: string) => Series): User[] {
  const rows = (when: string) => ai.filter(({ measure, period }) => measure === "people who used generative AI" && period === when);
  const incomes = bank("gdp_per_person_ppp"), people = bank("population_midyear");
  const now = rows("2026-Q2"), before = new Map(rows("2025-H1").map((row) => [row.country, row.value]));
  const same = (value: number): number => now.filter((row) => row.value === value).length;
  return now.flatMap(({ country, name, value }) => {
    const income = latest(incomes.get(country), 2025, 3), count = latest(people.get(country), 2025, 1), first = before.get(country);
    if (!income || !count || first === undefined) return [];
    return [{ country, name, use: value, before: first, income, people: count, copied: same(value) >= 3 }];
  });
}

/** Straight line through use and doublings of income: how many points more use goes with twice the income. */
export function lineOf(list: { use: number; income: number }[]): { slope: number; at: (income: number) => number; explained: number } {
  const x = list.map(({ income }) => Math.log2(income)), y = list.map(({ use }) => use), n = list.length, mx = sum(x) / n, my = sum(y) / n;
  const xy = sum(x.map((v, i) => (v - mx) * (y[i]! - my))), xx = sum(x.map((v) => (v - mx) ** 2)), yy = sum(y.map((v) => (v - my) ** 2)), slope = xy / xx;
  return { slope, at: (income) => my + slope * (Math.log2(income) - mx), explained: xy ** 2 / (xx * yy) };
}

export function useByGroup(list: User[]): ByGroup<{ use: number; before: number; countries: number; copied: number }> {
  return each((group) => {
    const own = list.filter(({ country }) => NOW[group].includes(country)), all = sum(own.map(({ people }) => people));
    const mean = (pick: (one: User) => number): number => sum(own.map((one) => pick(one) * one.people)) / all;
    return { use: mean(({ use }) => use), before: mean(({ before }) => before), countries: own.length, copied: own.filter(({ copied }) => copied).length };
  });
}

// 2. What it costs
const priceOf = (ai: AiRow[], country: string, what: string): number => {
  const hit = ai.find((row) => row.country === country && row.measure === `price: ${what}`);
  if (!hit) throw new Error(`no price: ${what}`);
  return hit.value;
};
const aMonth = (put: number, out: number): number => (MODEST_USER.questions * (MODEST_USER.in * put + MODEST_USER.out * out)) / 1e6;
export interface Prices { go: number; plus: number; smallModel: number; smallest: number; dearestSmall: number; bigModel: number; largest: number[] }
export function prices(ai: AiRow[]): Prices {
  const month = (model: string): number => aMonth(priceOf(ai, "world", `${model}, input`), priceOf(ai, "world", `${model}, output`));
  const small = month("Claude Haiku 5.5 (for prompts up to 100,000 tokens)"), all = [small, ...OTHER_MAKERS.map((one) => aMonth(one.in, one.out))];
  return {
    go: priceOf(ai, "US", "ChatGPT Go, a month"), plus: priceOf(ai, "US", "ChatGPT Plus, a month"),
    smallModel: small, smallest: Math.min(...all), dearestSmall: Math.max(...all), bigModel: month("Claude Opus 5.6"),
    largest: [month("Claude Fable 5.2"), aMonth(OPENAI_LARGE.in, OPENAI_LARGE.out)],
  };
}
/** Price in % of the average income of one month. */
export const shareOfIncome = (price: number, incomeAYear: number): number => (100 * price * 12) / incomeAYear;

/** Prices in India and Indonesia in dollars, at the average exchange rate of 2025. */
export function localPrices(ai: AiRow[], bank: (measure: string) => Series): { country: string; dollars: number; share: number }[] {
  const rates = bank("exchange_rate"), output = bank("gdp_usd"), people = bank("population_midyear");
  return ["IN", "ID"].map((country) => {
    const at = (series: Series): number => series.get(country)!.get(2025)!, dollars = priceOf(ai, country, "ChatGPT Go, a month") / at(rates);
    return { country, dollars, share: shareOfIncome(dollars, at(output) / at(people)) };
  });
}

/** Price of a million tokens of the cheapest model that answers hard science questions as well as GPT-4 did in March 2023 (Epoch AI). */
export function priceFall(ai: AiRow[]): { first: AiRow; last: AiRow; times: number } {
  const wanted = "price: cheapest model at the level of GPT-4-0314 in GPQA Diamond";
  const rows = ai.filter(({ measure }) => measure === wanted).sort((a, b) => a.period.localeCompare(b.period));
  const first = rows[0]!, last = rows.at(-1)!;
  return { first, last, times: first.value / last.value };
}

// 4. The past as a yardstick
export type Choice = { group: Group; without?: string[] };
const members = ({ group, without = [] }: Choice): string[] => IN_1995[group].filter((country) => !without.includes(country));

/** Gaps between two reported years are filled in a straight line, nothing is added before the first or after the last. */
function filled(series: Map<number, number>, year: number): number | undefined {
  if (series.has(year)) return series.get(year);
  const years = [...series.keys()], before = years.filter((y) => y < year).at(-1), after = years.find((y) => y > year);
  if (before === undefined || after === undefined) return undefined;
  return series.get(before)! + ((series.get(after)! - series.get(before)!) * (year - before)) / (after - before);
}

/** % of people on the internet by year, always the same countries: those with figures from 1996 at the latest until 2023 at the earliest. */
export function internetPath(bank: (measure: string) => Series, choice: Choice, weighted: boolean): Map<number, number> {
  const internet = bank("internet_users"), people = bank("population_midyear");
  const known = (country: string, year: number): boolean => filled(internet.get(country) ?? new Map(), year) !== undefined;
  const own = members(choice).filter((country) => known(country, 1996) && known(country, 2023));
  return new Map(Array.from({ length: 28 }, (_, i) => 1996 + i).map((year) => {
    const shares = own.map((country) => filled(internet.get(country)!, year)!), heads = own.map((country) => people.get(country)!.get(year)!);
    return [year, weighted ? sum(shares.map((share, i) => share * heads[i]!)) / sum(heads) : median(shares)];
  }));
}
/** The point in time at which a path first reaches a share, or nothing if it has not. */
export function reached(path: Map<number, number>, share: number): number | undefined {
  let last: [number, number] | undefined;
  for (const [year, value] of path) {
    if (value >= share) return last ? year - (value - share) / (value - last[1]) : undefined;
    last = [year, value];
  }
  return undefined;
}

/** Countries with income per person in all the years asked. */
function complete(incomes: Series, choice: Choice, years: number[]): string[] {
  return members(choice).filter((country) => years.every((year) => latest(incomes.get(country), year, year >= 2025 ? 2 : 0) !== undefined));
}
export const YEARS = [1995, 2010, 2025];
export interface CatchUp { people: number[]; typical: number[]; countries: number; closer: number; each: Map<string, number[]> }
/** Income per person in % of the group that was rich in 1995. "People" counts every person the same, "typical" is the country in the middle. */
export function catchUp(bank: (measure: string) => Series, choice: Choice): CatchUp {
  const incomes = bank("gdp_per_person_ppp"), heads = bank("population_midyear");
  const own = complete(incomes, choice, YEARS), rich = complete(incomes, { group: "high" }, YEARS);
  const income = (country: string, year: number): number => latest(incomes.get(country), year, year >= 2025 ? 2 : 0)!;
  const headsOf = (country: string, year: number): number => heads.get(country)!.get(year)!;
  const mean = (list: string[], year: number): number => sum(list.map((c) => income(c, year) * headsOf(c, year))) / sum(list.map((c) => headsOf(c, year)));
  const share = (country: string, year: number): number => (100 * income(country, year)) / mean(rich, year);
  return {
    people: YEARS.map((year) => (100 * mean(own, year)) / mean(rich, year)), typical: YEARS.map((year) => median(own.map((country) => share(country, year)))),
    countries: own.length, closer: own.filter((country) => share(country, 2025) > share(country, 1995)).length,
    each: new Map(own.map((country) => [country, YEARS.map((year) => share(country, year))])),
  };
}
/** How many countries stand closer to the rich ones today than in another starting year. */
export function closerSince(bank: (measure: string) => Series, choice: Choice, from: number): { closer: number; countries: number } {
  const incomes = bank("gdp_per_person_ppp"), heads = bank("population_midyear"), years = [from, 2025];
  const value = (country: string, year: number): number => latest(incomes.get(country), year, year >= 2025 ? 2 : 0)!;
  const own = complete(incomes, choice, years), rich = complete(incomes, { group: "high" }, years);
  const level = (year: number): number => {
    const count = rich.map((country) => heads.get(country)!.get(year)!);
    return sum(rich.map((country, i) => value(country, year) * count[i]!)) / sum(count);
  };
  const [then, now] = [level(from), level(2025)];
  return { closer: own.filter((country) => value(country, 2025) / now > value(country, from) / then).length, countries: own.length };
}
/** A second way to the same question: growth per person after inflation, % a year, the country in the middle. */
export function realGrowth(bank: (measure: string) => Series, choice: Choice, from: number, to: number): number {
  const growth = bank("gdp_growth"), heads = bank("population_midyear"), years = Array.from({ length: to - from }, (_, i) => from + 1 + i);
  const own = members(choice).filter((country) => years.every((year) => growth.get(country)?.has(year)));
  return median(own.map((country) => {
    const output = years.reduce((level, year) => level * (1 + growth.get(country)!.get(year)! / 100), 1);
    return 100 * ((output * heads.get(country)!.get(from)! / heads.get(country)!.get(to)!) ** (1 / (to - from)) - 1);
  }));
}

// 5. Scenarios
interface Values { extra_growth?: { low: number | null; middle: number | null; high: number | null } }
const block = (id: string, group: string): Values => {
  const found = scenarios.scenarios.find((one) => one.id === id)?.blocks.find((one) => one.group === group);
  if (!found) throw new Error(`no block ${id}, ${group}`);
  return found.values as Values;
};
/** OECD, slow path by country. */
const slow = (country: "ID" | "IN" | "DE for comparison"): number =>
  scenarios.scenarios.flatMap(({ blocks }) => blocks as { by_country?: Record<string, number> }[]).find(({ by_country }) => by_country)!.by_country![country]!;
/** "total" is the extra output after all the years in %, where the study gives that and not a yearly rate. */
export interface Case { name: string; poor: number; rich: number; years: number; who: string; total?: { poor: number; rich: number } }
/**
 * Extra growth in points a year. What stands as a number in paths/ai/scenarios.json is read from there. OECD medium path and World Bank for rich countries
 * stand in the "beyond", "care" and "note" lines of the same file, the IMF in research/ai-growth/imf-ai-widens-gap-between-countries.md (output after ten
 * years divided by ten).
 */
export function cases(): Case[] {
  const poor = (id: string) => block(id, "poorer_countries").extra_growth!;
  return [
    { name: "Nothing new", who: "all", poor: poor("nothing-new").middle!, rich: 0, years: 10 },
    { name: "IMF, small push", who: "low-income countries against the United States", poor: poor("small").low!, rich: 0.18, years: 10,
      total: { poor: 0.9, rich: 1.8 } },
    { name: "IMF, big push", who: "low-income countries against the United States", poor: 0.27, rich: 0.54, years: 10,
      total: { poor: 2.7, rich: 5.4 } },
    { name: "OECD, slow path", who: "Indonesia against Germany", poor: slow("ID"), rich: slow("DE for comparison"), years: 10 },
    { name: "OECD, slow path", who: "India against Germany", poor: slow("IN"), rich: slow("DE for comparison"), years: 10 },
    { name: "OECD, medium path", who: "Indonesia against Germany", poor: 0.09, rich: 0.83, years: 10 },
    { name: "OECD, medium path", who: "India against Germany", poor: 0.77, rich: 0.83, years: 10 },
    { name: "World Bank, most optimistic", who: "developing against rich countries", poor: poor("large-new-work").high!, rich: 2.4, years: 10 },
  ];
}
/** What a poorer country has after the years, for every 100 it would have against the rich one without AI. */
export const relative = ({ poor, rich, years, total }: Case): number =>
  total ? (100 * (1 + total.poor / 100)) / (1 + total.rich / 100) : 100 * ((1 + poor / 100) / (1 + rich / 100)) ** years;
/** World Bank, most optimistic case, page 40: growth of all output in % a year. What the poorer side has after ten years for every 100 it has today. */
export const WORLD_BANK_GROWTH = { without: { poor: 4.1, rich: 1.2 }, withAi: { poor: 4.9, rich: 3.6 } };
export const fromToday = ({ poor, rich }: { poor: number; rich: number }): number => 100 * ((1 + poor / 100) / (1 + rich / 100)) ** 10;

// Tables of the page
export function tables(): Record<string, string> {
  const ai = openAiWorld(), bank = openWorldBank(), list = users(ai, bank), use = useByGroup(list), cost = prices(ai);
  const of = (show: (group: Group) => string): string[] => GROUPS.map(show), share = (price: number) => of((g) => {
    const part = shareOfIncome(price, INCOME_2025[g]);
    return part < 0.01 ? "under 0.01%" : percent(part, part < 1 ? 2 : 0);
  });
  const range = of((g) => {
    const [least, most] = [cost.smallest, cost.dearestSmall].map((price) => shareOfIncome(price, INCOME_2025[g])) as [number, number];
    return least < 0.01 ? `up to ${percent(most, 2)}` : `${percent(least, 2)} to ${percent(most, 2)}`;
  });
  const main = table(["", "Low income", "Lower-middle", "Upper-middle", "High income"], [
    ["Average income a month, dollars (2025)", ...of((g) => (INCOME_2025[g] / 12).toLocaleString("en-US", { maximumFractionDigits: 0 }))],
    ["People with electricity (2024)", ...of((g) => percent(POWER[g]))],
    ["People on the internet (2025)", ...of((g) => percent(INTERNET[g]))],
    ["People aged 15 to 64 who used AI, early 2025 (an estimate)", ...of((g) => percent(use[g].before))],
    ["the same, spring 2026", ...of((g) => percent(use[g].use))],
    [`ChatGPT Go, ${cost.go} dollars, in % of the income of a month`, ...share(cost.go)],
    [`ChatGPT Plus, ${cost.plus} dollars, the same`, ...share(cost.plus)],
    ["Simple AI paid per question, 10 questions a day, the same", ...range],
    ["Jobs that AI could largely take over", ...of((g) => `about ${percent(JOBS[g].replace, JOBS[g].replace % 1 ? 1 : 0)}`)],
    ["Jobs that AI could help with", ...of((g) => `about ${percent(JOBS[g].help, JOBS[g].help % 1 ? 1 : 0)}`)],
  ]);
  return { main, lag: lagTable(bank), income: incomeTable(bank), scenarios: scenarioTable() };
}
const POORER: { name: string; choice: Choice }[] = [
  { name: "Low", choice: { group: "low" } }, { name: "Low, without China and India", choice: { group: "low", without: ["CN", "IN"] } },
  { name: "Lower-middle", choice: { group: "lower-middle" } }, { name: "Upper-middle", choice: { group: "upper-middle" } },
];
export function lag(bank: (measure: string) => Series, choice: Choice, share: number, weighted: boolean): number | undefined {
  const rich = reached(internetPath(bank, { group: "high" }, weighted), share), own = reached(internetPath(bank, choice, weighted), share);
  return rich === undefined || own === undefined ? undefined : own - rich;
}
function lagTable(bank: (measure: string) => Series): string {
  const show = (choice: Choice, share: number): string =>
    [true, false].map((weighted) => lag(bank, choice, share, weighted)?.toFixed(0) ?? "not yet").join(" / ");
  const rows = POORER.map(({ name, choice }) => [name, ...[10, 25, 50].map((share) => show(choice, share))]);
  return table(["Group in 1995", "10% on the internet", "25%", "50%"], rows);
}
function incomeTable(bank: (measure: string) => Series): string {
  const years = YEARS.join(", ");
  const head = ["Group in 1995", `Every person counts the same: ${years}`, `The country in the middle: ${years}`, "Countries closer than in 1995"];
  return table(head, POORER.map(({ name, choice }) => {
    const { people, typical, countries, closer } = catchUp(bank, choice), row = (numbers: number[]) => numbers.map((n) => percent(n)).join(", ");
    return [name, row(people), row(typical), `${closer} of ${countries}`];
  }));
}
function scenarioTable(): string {
  const head = ["Study and case", "Who against whom", "Extra growth, poorer", "Extra growth, richer", "Of 100 without AI, after ten years"];
  return table(head, cases().map((one) => {
    const { name, who, poor, rich } = one;
    return [name, who, signed(poor, 2), signed(rich, 2), relative(one).toFixed(1)];
  }));
}

if (import.meta.main) {
  const ai = openAiWorld(), bank = openWorldBank(), list = users(ai, bank), all = lineOf(list), own = lineOf(list.filter(({ copied }) => !copied));
  for (const [name, text] of Object.entries(tables())) console.log(`${name}\n${text}\n`);
  console.log(`AI use against income: ${list.length} countries, ${all.slope.toFixed(2)} points for twice the income, explains ${all.explained.toFixed(2)}`);
  console.log(`only countries with a value of their own: ${list.filter(({ copied }) => !copied).length}, ${own.slope.toFixed(2)}, ${own.explained.toFixed(2)}`);
  const off = list.filter(({ copied }) => !copied).map((one) => ({ ...one, gap: one.use - own.at(one.income) })).sort((a, b) => b.gap - a.gap);
  const show = ({ name, use, gap, country }: (typeof off)[number]) => `${name} (${GROUPS.find((g) => NOW[g].includes(country))}) ${use} ${signed(gap)}`;
  console.log("above:", off.slice(0, 14).map(show).join("; "), "\nbelow:", off.slice(-14).map(show).join("; "));
  console.log("poorer half, above:", off.filter(({ country }) => !NOW.high.includes(country)).slice(0, 12).map(show).join("; "));
  console.log("by group", useByGroup(list), "\nprices", prices(ai), localPrices(ai, bank), "\nfall", priceFall(ai));
  const { each: paths } = catchUp(bank, { group: "low" }), africa = codes("ET RW GH MZ UG TZ KE NG SN CI CD BI CF MG MW GM ZW ZM AO CM ML");
  console.log("some African countries, % of the rich level:", africa.map((c) => `${c} ${paths.get(c)?.map((n) => n.toFixed(1)).join(" ")}`).join("; "));
  console.log("closer than in 1990:", closerSince(bank, { group: "low" }, 1990), "than in 1995:", closerSince(bank, { group: "low" }, 1995));
  const { each: upper } = catchUp(bank, { group: "upper-middle" });
  console.log("Brazil, Mexico, South Africa:", ["BR", "MX", "ZA"].map((c) => upper.get(c)!.map((n) => n.toFixed(1)).join(" ")).join("; "));
  console.log("World Bank, 100 today becomes, without and with AI:", fromToday(WORLD_BANK_GROWTH.without), fromToday(WORLD_BANK_GROWTH.withAi));
  for (const g of GROUPS) console.log(g, "big model, % of income", shareOfIncome(prices(ai).bigModel, INCOME_2025[g]).toFixed(2));
  for (const { name, choice } of [...POORER, { name: "High", choice: { group: "high" } as Choice }]) {
    console.log(name, "growth per person after inflation, % a year, 1995-2010, 2010-2025, 1995-2025:",
      [[1995, 2010], [2010, 2025], [1995, 2025]].map(([a, b]) => realGrowth(bank, choice, a!, b!).toFixed(1)).join(", "));
  }
}
