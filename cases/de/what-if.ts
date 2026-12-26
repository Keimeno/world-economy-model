// Answers a question about German pensions (questions/README.md): the same draws run twice, by today's law and with the changes, once with every uncertain
// value drawn on its own and once with those of a theme moving together. What is counted, and what is not, comes with the answer.
import { globSync, readFileSync } from "node:fs";
import { check, readLevers, readTable, yearOf, type CheckedChange, type Country, type Question, type Result } from "../../packages/questions/index.ts";
import { draws, pair, rangeOf, ranks, type Columns, type Draw, type Model, type Range, type UncertainPath } from "../../packages/runner/index.ts";
import { lawKnownOn } from "../../rules/de/pension/law.ts";
import taxFigures from "../../rules/de/tax/law.json" with { type: "json" };
import { taxLaw } from "../../rules/de/tax/law.ts";
import type { Sources } from "./forecast.ts";
import { AS_TODAY, lawInRun } from "./law-in-run.ts";
import { LEVERS } from "./levers/index.ts";
import { taxContradictions } from "./levers/tax.ts";
import type { PensionSetting, Setting } from "./levers/types.ts";
import { MIDDLE } from "./middle.ts";
import { outlook, quick, START, type Outlook } from "./outlook.ts";
import { LIVES, livingOf, PRICES_OF, readPast, timesOf, today as inPricesOfToday, type Living, type Times } from "./typical-lives.ts";
import { chancesOf, middleDraw, summed, THEMES, uncertainInputs } from "./uncertain.ts";

export const PLACE = "DE";
const TIMELINE = new URL("../../timeline/", import.meta.url);
/** Below it nothing can be said to decide: with 500 draws chance alone gives links of about 0.1. */
const WEAK_LINK = 0.2;
const YEARS_SHOWN = [2030, 2035, 2040, 2050, 2060, 2070];
/** A million millions in billions. */
const MILLIONS = 10 ** 3;

// --- The country, as the check of a question wants it ---

/** What holds on a day without any change: the law known then, with the bills that the official report of the time counted. */
export function settingOn(known: string): Setting {
  const pensions: PensionSetting = { law: quick(lawKnownOn(known, { withBills: true })), moreWork: [], moreFederal: () => 0, covers: {} };
  return { pensions, households: { tax: taxLaw(yearOf(known)) } };
}

const readFrom = (pattern: string): string[] => globSync(pattern, { cwd: TIMELINE }).sort().map((file) => readFileSync(new URL(file, TIMELINE), "utf8"));

export const germany = (): Country<Setting> => ({
  levers: readLevers(...readFrom("levers*.csv")),
  places: new Set(readFrom("places/*.csv").flatMap(readTable).flatMap(({ code }) => code ?? [])),
  calculators: new Map([[PLACE, new Map([...LEVERS].map(([name, lever]) => [name, lever.part === "pensions" ? { ...lever, first: START } : lever]))]]),
  // The tax law of 2024 was changed for the whole year at its end, and before that day nobody knew it.
  laws: { from: taxFigures.sources["BGBl. 2024 I 386"].published, to: `${taxFigures.years.last}-12-31` },
  today: settingOn,
  contradictions,
});

export const read = (file: unknown, country: Country<Setting> = germany()): Result => check(file, country);

/** Limits between values that no single lever can see. */
function contradictions({ pensions, households }: Setting, until: number): string[] {
  const law = lawInRun(pensions, AS_TODAY);
  const span = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
  const born = span(START - 60, until - 60), years = span(START + 1, until);
  const age = (months: number) => `${Math.floor(months / 12)} years${months % 12 ? ` and ${months % 12} months` : ""}`;
  const forBorn = (b: number) => ({ earliest: law.earliestAge("men", b), full: law.longInsuredAge(b), regular: law.retirementAge(b) });
  const first = <T>(list: readonly T[], wrong: (x: T) => string | undefined) => list.map(wrong).find((text) => text !== undefined) ?? [];
  return [
    first(born, (b) => {
      const { full, regular } = forBorn(b);
      return full <= regular ? undefined
        : `the full pension after 45 years starts at ${age(full)} for people born in ${b}, after the regular age of ${age(regular)}`;
    }),
    first(born, (b) => {
      const { earliest, full } = forBorn(b);
      return earliest > full ? `the earliest pension starts at ${age(earliest)} for people born in ${b}, after the full pension after 45 years` : undefined;
    }),
    first(years, (year) => {
      const { lowest = 0, highest = 1 } = law.rateLimits(year), fixed = law.rateFixed(year);
      if (lowest > highest) return `the lowest contribution rate of ${year} (${lowest}) is above the highest (${highest})`;
      const outside = fixed !== undefined && (fixed < lowest || fixed > highest);
      return outside ? `the contribution rate that a law fixes for ${year} (${fixed}) is outside the limits` : undefined;
    }),
    newBusinesses(pensions.covers),
    taxContradictions(households, until),
  ].flat();
}

function newBusinesses({ selfEmployed, newSince }: PensionSetting["covers"]): string[] {
  if (newSince === undefined) return [];
  if (!selfEmployed) return [`businesses count as new from ${newSince} on, but no self-employed person has to join`];
  return newSince <= selfEmployed.from ? [] : [`businesses count as new from ${newSince} on, after the duty to join starts in ${selfEmployed.from}`];
}

// --- The model ---

export type Unit = "share" | "euros a month" | "billion euros a year" | "index, 2026 is 1" | "years" | "euros" | "years of average pay";
/** One number of the answer: about a year, or about a typical life. */
export type Item = {
  readonly group: "contributors" | "pensioners" | "federal budget" | "public employers" | "typical lives";
  readonly name: string;
  readonly unit: Unit;
  /** The lever without which this number says nothing of its own. Other questions leave it out. */
  readonly only?: string;
};

export const YEARLY: Readonly<Record<string, Item>> = {
  rate: { group: "contributors", name: "contribution rate", unit: "share" },
  /** The rate moves in steps, whenever the reserve leaves its limits. An average shows what is left of that. */
  rateOfFiveYears: { group: "contributors", name: "contribution rate, average of the last five years", unit: "share" },
  employee: { group: "contributors", name: "employee's half on average pay", unit: "euros a month" },
  level: { group: "pensioners", name: "pension level", unit: "share" },
  standard: { group: "pensioners", name: "gross pension after 45 years at average pay", unit: "euros a month" },
  points: { group: "pensioners", name: "pensions paid, in points", unit: "index, 2026 is 1" },
  federal: { group: "federal budget", name: "all payments to the pension insurance", unit: "billion euros a year" },
  /** The law measures the level on a new pension. If older ones go their own way, that says little about most pensioners. */
  levelOfAll: { group: "pensioners", name: "pension level of all pensions paid, on average", unit: "share", only: "pensions_follow_prices" },
  publicEmployers: { group: "public employers", name: "the employer's half for new civil servants, most of it paid by the states", unit: "billion euros a year",
    only: "pension_covers_civil_servants" },
};
export const LIVING: Readonly<Record<keyof Living, Item>> = {
  start: { group: "typical lives", name: "pension starts at", unit: "years" },
  gross: { group: "typical lives", name: "first pension, gross", unit: "euros a month" },
  net: { group: "typical lives", name: "first pension, net", unit: "euros a month" },
  paidIn: { group: "typical lives", name: "paid in, employee and employer", unit: "euros" },
  paidInYears: { group: "typical lives", name: "paid in, employee and employer", unit: "years of average pay" },
  back: { group: "typical lives", name: "comes back as pension, gross", unit: "euros" },
  backYears: { group: "typical lives", name: "comes back as pension, gross", unit: "years of average pay" },
};
const LIVING_NAMES = Object.keys(LIVING) as readonly (keyof Living)[];

/** The setting with the changes. A reading is one more uncertain value. */
export function withChanges(setting: Setting, changes: readonly CheckedChange[], draw?: Draw): Setting {
  return changes.reduce((soFar, change) => {
    const to = change.reading && draw ? draw(readingName(change)) : change.to;
    return LEVERS.get(change.lever)!.apply(soFar, { ...change, to });
  }, setting);
}
/** The calculators that have something to say about a question. */
export const partsOf = (changes: readonly CheckedChange[]): ReadonlySet<keyof Setting> => new Set(changes.map(({ lever }) => LEVERS.get(lever)!.part));
const readingName = ({ lever, starts }: CheckedChange): string => `reading of ${lever} from ${starts}`;

/** One run as the numbers an answer names: "rate 2040", or "net, 1980 average pay". */
export function modelFor(sources: Sources, before: Setting, years: readonly number[], withLives = true): Model<readonly CheckedChange[]> {
  const past = readPast(sources), chosen = withLives ? LIVES : [];
  return (changes, draw) => {
    const { pensions } = withChanges(before, changes, draw), run = outlook(sources, MIDDLE, { setting: pensions, chances: chancesOf(draw) });
    const times = timesOf(run, (year) => draw("prices", year), past);
    const lives = chosen.flatMap((life) => {
      const living = livingOf(life, run.law, run, times);
      return LIVING_NAMES.map((name) => [`${name}, ${life.birthYear} ${life.name}`, living[name]] as const);
    });
    return Object.fromEntries([...years.flatMap((year) => Object.entries(yearly(run, times, year)).map(([name, x]) => [`${name} ${year}`, x])), ...lives]);
  };
}

function yearly({ rows, points, civilServants }: Outlook, times: Times, year: number): Record<keyof typeof YEARLY, number> {
  const { accounts: { rate, income }, level, value, inPayment = 1 } = rows[year - START]!, billions = BILLIONS_A_YEAR;
  const federal = income.federalGeneral + income.federalAdditional + income.federalRaised + income.floorRefund + income.mothersRefund + income.children;
  const lately = rows.slice(Math.max(0, year - START - 4), year - START + 1);
  return {
    rate, rateOfFiveYears: lately.reduce((all, { accounts }) => all + accounts.rate, 0) / lately.length, level, points: points[year - START]!,
    employee: inPricesOfToday((times.pay(year) / 12) * (rate / 2), year, times),
    standard: inPricesOfToday(45 * value, year, times),
    federal: inPricesOfToday(federal / MILLIONS, year, times, billions), levelOfAll: level * inPayment,
    publicEmployers: inPricesOfToday(((civilServants?.[year - START] ?? 0) * payOf(rows[0]!, times, year) * rate) / 2 / MILLIONS, year, times, billions),
  };
}
const BILLIONS_A_YEAR = { currency: "billion EUR", prices: "current", kind: "per year", scope: "total", place: "DE" } as const;
/** All insured pay of the first year at the pay of a later one, million euros. */
const payOf = ({ year: first, accounts: { rate, income } }: Outlook["rows"][number], { pay }: Times, year: number): number =>
  ((income.compulsory + income.otherContributions) / rate) * (pay(year) / pay(first));

// --- The answer ---

export type Outcome = Item & {
  readonly key: string;
  readonly year?: number;
  readonly life?: { readonly birthYear: number; readonly name: string };
  /** Nothing uncertain surprises. */
  readonly before: number;
  readonly after: number;
  readonly change: number;
  /** Range of the change with uncertain values drawn separately, and moving together. */
  readonly apart: Range;
  readonly together: Range;
  /** The uncertain values that the change follows most closely, strongest first. `link` runs from -1 to 1. Empty if none does. */
  readonly decides: readonly { readonly name: string; readonly about: string; readonly link: number }[];
};

export type Grade = { readonly part: "data" | "checks" | "replays" | "fit"; readonly mark: "good" | "fair" | "weak"; readonly why: string };
export type Answer = {
  readonly question: Question;
  readonly pricesOf: number;
  readonly draws: number;
  readonly seed: number;
  readonly outcomes: readonly Outcome[];
  readonly notes: readonly string[];
  readonly notCounted: readonly string[];
  readonly grades: readonly Grade[];
  /** The lowest of the grades. */
  readonly grade: Grade["mark"];
};

export type Options = { readonly draws: number; readonly seed: number; readonly lives?: boolean };
type Inputs = Readonly<Record<string, { readonly input: Range | UncertainPath; readonly about: string; readonly origin: string }>>;

export const inputsFor = (sources: Sources, changes: readonly CheckedChange[]): Inputs => ({
  ...uncertainInputs(sources), ...readingInputs(changes),
});
export const readingInputs = (changes: readonly CheckedChange[]): Inputs => Object.fromEntries(changes.flatMap((change) => {
  if (!change.reading) return [];
  const { reason, ...input } = change.reading;
  return [[readingName(change), { input, about: `what is meant by ${change.lever}`, origin: reason }]];
}));

export function answer(question: Question, sources: Sources, { draws: n, seed, lives = true }: Options): Answer {
  const { changes, until, known } = question, inputs = inputsFor(sources, changes), ranges = mapped(inputs, ({ input }) => input);
  const years = [...new Set([...YEARS_SHOWN.filter((year) => year < until), until])].filter((year) => year > START);
  const model = modelFor(sources, settingOn(known), years, lives), drawn = (together: boolean) => draws(ranges, { seed, n, together, themes: THEMES });
  const middle = middleDraw(ranges), [before, after] = [model([], middle), model(changes, middle)];
  const columns = drawn(false), apart = pair(model, [], changes, columns), together = pair(model, [], changes, drawn(true));
  const until2070 = new Map<number, Columns>();
  const columnsTo = (year: number) => until2070.get(year) ?? until2070.set(year, summed(ranges, columns, year)).get(year)!;
  const outcomes = [...years.flatMap((year) => yearItems(year, changes)), ...(lives ? lifeItems() : [])].map((item): Outcome => {
    const { key, year = until } = item, change = apart[key]!.change;
    const decides = change.every((x) => x === change[0]) ? [] : ranks(columnsTo(year), change).filter(({ link }) => Math.abs(link) >= WEAK_LINK).slice(0, 2)
      .map(({ name, link }) => ({ name, about: inputs[name]!.about, link }));
    const [now, then] = [before[key]!, after[key]!];
    return { ...item, before: now, after: then, change: then - now, apart: rangeOf(change), together: rangeOf(together[key]!.change), decides };
  });
  const grades = gradesOf(changes), notes = [...new Set(changes.flatMap(({ lever }) => LEVERS.get(lever)!.notes))];
  const grade = (["weak", "fair", "good"] as const).find((mark) => grades.some((part) => part.mark === mark))!;
  return { question, pricesOf: PRICES_OF, draws: n, seed, outcomes, notes, notCounted: [...leftOut(question.id), ...NOT_COUNTED], grades, grade };
}

type Named = Item & Pick<Outcome, "key" | "year" | "life">;
const yearItems = (year: number, changes: readonly CheckedChange[]): Named[] => Object.entries(YEARLY)
  .filter(([, { only }]) => only === undefined || changes.some(({ lever }) => lever === only))
  .map(([name, item]) => ({ ...item, key: `${name} ${year}`, year }));
const lifeItems = (): Named[] => LIVES.flatMap(({ birthYear, name: life }) =>
  LIVING_NAMES.map((name) => ({ ...LIVING[name], key: `${name}, ${birthYear} ${life}`, life: { birthYear, name: life } })));

const mapped = <A, B>(record: Readonly<Record<string, A>>, change: (x: A) => B): Record<string, B> =>
  Object.fromEntries(Object.entries(record).map(([name, x]) => [name, change(x)]));

/** What the source of a question changes as well and the calculator cannot follow. Column "what" and the reason. */
const LEFT_OUT = readTable(readFileSync(new URL("../../questions/de/not-counted.csv", import.meta.url), "utf8"));
export const leftOut = (id: string): string[] => LEFT_OUT.filter(({ question }) => question === id).map(({ what, why }) => `${what}: ${why}`);
const NOT_COUNTED = [
  "How pay, jobs, prices and growth react to other contributions, pensions and taxes, or to a larger or smaller federal budget.",
  "Pensions of civil servants, company pensions, private savings, basic support for people with too little, and unemployment benefit.",
  "In the typical lives: pensions of widows and widowers, disability pensions and rehabilitation, which contributions pay for as well.",
  "Other laws that change later. The calculation carries today's law on until the last year.",
];

function gradesOf(changes: readonly CheckedChange[]): Grade[] {
  const vague = changes.filter(({ reading }) => reading).map(({ lever }) => lever), assumed = changes.filter(({ source }) => source.startsWith("assumption"));
  const fit: Grade = vague.length > 0
    ? { part: "fit", mark: "weak", why: `The text is vague about ${vague.join(", ")}. Until a person has decided the reading, this grade stays the lowest.` }
    : { part: "fit", mark: "fair", why: "The rules of the law are followed step by step; how people react is a range from few studies."
      + (assumed.length > 0 ? " The size or the start of the change is our assumption." : "") };
  return [
    { part: "data", mark: "good", why: "Official figures with document, day and page." },
    { part: "checks", mark: "good",
      why: "The law gives the official pension values to the cent, and the yearly loop comes close to the pension reports' own forecasts." },
    { part: "replays", mark: "weak", why: "Put back to past years, our forecasts were not better than the government's and the ranges were too narrow. "
      + "That concerns the level of all numbers more than the difference a change makes, which has not been tested." },
    fit,
  ];
}

