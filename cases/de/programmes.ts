// Party programmes as two blind readers turned them into changes. Joins the readings and hands them to the calculators that exist: money of the state
// (tax-money.ts), households, pensions. Rules, fixed beforehand: questions/programmes/RULES.md.
import { readFileSync } from "node:fs";
import { ends, join, readRows, type Dropped, type Joined, type Point, type Verdict } from "../../packages/questions/readings.ts";
import { readTable, type CheckedChange } from "../../packages/questions/index.ts";
import { householdTaxes, type Person } from "../../rules/de/tax/household.ts";
import { incomeTax, solidaritySurcharge } from "../../rules/de/tax/tariff.ts";
import type { Sources } from "./forecast.ts";
import { householdOf, monthOf, plannedRules, type Home } from "./households.ts";
import { LEVERS } from "./levers/index.ts";
import type { Setting } from "./levers/types.ts";
import { COUNTED_LEVERS, openSources as openTaxSources, taxMoney, taxpayersOf, type Taxpayers } from "./tax-money.ts";
import { middleDraw, uncertainInputs } from "./uncertain.ts";
import { modelFor, settingOn } from "./what-if.ts";

const FOLDER = new URL("../../questions/programmes/readings/", import.meta.url);
/** By the alphabet, as every page shows them. */
export const PARTIES = { "afd": "AfD", "bsw": "BSW", "cdu-csu": "CDU/CSU", "die-linke": "Die Linke", "fdp": "FDP", "gruene": "Grüne", "spd": "SPD" } as const;
export type Party = keyof typeof PARTIES;

/** Another promise about public money, in the words of the first reader; `both`: the second one named something on the same page as well. */
export type Other = { readonly what: string; readonly page: string; readonly both: boolean };
/** What a second look at the text found, written next to the readings, which stay as they are. */
export type Note = { readonly page: string; readonly note: string };
export type Programme = {
  readonly party: Party;
  readonly changes: readonly Joined[];
  readonly dropped: readonly Dropped[];
  readonly others: readonly Other[];
  readonly notes: readonly Note[];
};

export function programmeOf(party: Party): Programme {
  const text = (file: string) => readFileSync(new URL(file, FOLDER), "utf8");
  const third = readTable(text("third.csv")).filter((row) => row.party === party).map((row): Verdict => ({
    lever: row.lever!, supported: row.supported === "yes", low: value(row.low!), middle: value(row.middle!), high: value(row.high!), reason: row.reason!,
  }));
  const [first, second] = [readTable(text(`${party}-1-others.csv`)), readTable(text(`${party}-2-others.csv`))];
  const others = first.map(({ what, page }): Other => ({ what: what!, page: page!, both: second.some((other) => other.page === page) }));
  const notes = readTable(text("second-look.csv")).filter((row) => row.party === party).map(({ page, note }): Note => ({ page: page!, note: note! }));
  return { party, ...join(readRows(text(`${party}-1.csv`)), readRows(text(`${party}-2.csv`)), third), others, notes };
}
const value = (text: string): number | string => (text !== "" && Number.isFinite(Number(text)) ? Number(text) : text);

// --- From a reading to the numbers of the calculators ---

/** Rule 20: what comes instead has no amount, so neither side is counted. */
const REPLACED: Readonly<Partial<Record<Party, readonly string[]>>> = {
  "die-linke": ["commuter_allowance_near", "commuter_allowance_far"],
  "fdp": ["commuter_allowance_near", "commuter_allowance_far", "housing_benefit_exists"],
};
export const isReplaced = (party: Party, lever: string): boolean => REPLACED[party]?.includes(lever) ?? false;

/** Rule 19: how the form writes a curve that is made straight. */
export const STRAIGHT = 0.167;
/** For these a rule that is abolished is one with the number 0. */
const NOTHING_LEFT: readonly string[] = ["solidarity_rate", "pension_sustainability_weight"];

export type Values = ReadonlyMap<string, number>;
export type Points = Readonly<Record<string, Point>>;

/**
 * The numbers of a programme for one point of each reading, in the units of our levers. The curve is made straight at the very end, between the corners that
 * the programme itself has by then. `literal`: take 0.167 as it stands.
 */
export function valuesAt({ party, changes }: Programme, points: Points, today: (lever: string) => number, literal = false): Values {
  const values = new Map<string, number>();
  for (const change of changes) {
    const read = change[points[change.lever] ?? "middle"], number = read === "none" && NOTHING_LEFT.includes(change.lever) ? 0 : read;
    if (typeof number === "number" && !isReplaced(party, change.lever)) values.set(change.lever, number);
  }
  const at = (lever: string) => values.get(lever) ?? today(lever), extra = values.get("extra_rate");
  // The form asks for the rate that holds from there on, our lever for what the step adds.
  if (extra !== undefined) values.set("extra_rate", rounded(extra - (at("extra_rate_from") >= at("highest_rate_from") ? at("highest_rate") : at("top_rate"))));
  if (!literal && values.get("second_zone_rate") === STRAIGHT) values.set("second_zone_rate", straight(at));
  return values;
}
/** Shares are written with a few decimals: 0.75 less 0.6 is 0.15. */
const rounded = (share: number): number => Number(share.toFixed(9));

function straight(at: (lever: string) => number): number {
  const [from, corner, to] = [at("basic_allowance"), at("second_zone_from"), at("top_rate_from")];
  return at("lowest_income_tax_rate") + ((at("top_rate") - at("lowest_income_tax_rate")) * (corner - from)) / (to - from);
}

// --- Households ---

/** The law that everything is compared with (rule 11), and the year of the answer. */
export const LAW_OF = "2025-01-01", YEAR = 2025;

/** Our own choice of eight households, the same for every party. Pay in euros a year, rent and pension a month. */
export const HOMES: readonly Home[] = [
  { adults: 1, pay: 30_000, rent: 430, heating: 80, rentLevel: 3 },
  { adults: 1, pay: 60_000, rent: 430, heating: 80, rentLevel: 3 },
  { adults: 1, pay: 150_000, rent: 430, heating: 80, rentLevel: 3 },
  { adults: 1, pay: 35_000, ages: [7], rent: 530, heating: 100, rentLevel: 3 },
  { adults: 2, pay: 50_000, secondPay: 25_000, ages: [5, 9], rent: 730, heating: 140, rentLevel: 3 },
  { adults: 2, pay: 60_000, ages: [5, 9], rent: 730, heating: 140, rentLevel: 3 },
  { adults: 2, pay: 200_000, rent: 530, heating: 100, rentLevel: 3 },
  { adults: 1, pay: 0, pensions: [{ amount: 2000, since: 2020 }], rent: 430, heating: 80, rentLevel: 3 },
];

export const partOf = (lever: string): keyof Setting | undefined => LEVERS.get(lever)?.part;

/** The setting with these numbers from one day on. Values that no calculator knows are left out; the page names them. */
export function settingWith(setting: Setting, values: Values, part: keyof Setting, day: string): Setting {
  return [...values].filter(([lever]) => partOf(lever) === part).reduce((soFar, [lever, to]) => {
    const { now, apply } = LEVERS.get(lever)!, change: CheckedChange = { lever, place: "DE", from: now(setting, day), to, unit: "", starts: day, fullFrom: day,
      moves: "", source: "the programme" };
    return apply(soFar, change);
  }, setting);
}

/** What a household has left in a year, euros. */
export function leftOver(home: Home, values: Values): number {
  return 12 * monthOf(plannedRules(settingWith(settingOn(LAW_OF), values, "households", LAW_OF), YEAR), householdOf(home)).disposable;
}

/**
 * The same if each partner is taxed alone and income free of tax that one does not use goes to the other. The household calculator taxes couples together, so
 * the difference is worked out here from taxable income. Children: child benefit is taken to be worth more than the allowance.
 */
export function leftOverTaxedAlone(home: Home, values: Values): number {
  const { law, step } = plannedRules(settingWith(settingOn(LAW_OF), values, "households", LAW_OF), YEAR).taxes, childless = !home.ages?.length;
  const person = (salary: number): Person => ({ salary, pension: 0, pensionTaxableShare: 1, childless }), pays = [home.pay, home.secondPay ?? 0] as const;
  const due = (income: number, couple: boolean) => {
    const persons = couple ? 2 : 1, extra = persons * step.rate * Math.max(0, Math.min(income / persons, step.to) - step.from);
    const tax = incomeTax(law, income, couple) + extra;
    return tax + solidaritySurcharge(law, tax, couple);
  };
  const [one, two] = pays.map((pay) => (pay > 0 ? householdTaxes(law, [person(pay)]).taxableIncome : 0)) as [number, number];
  const unused = (income: number) => Math.max(0, law.basicAllowance - income);
  const alone = due(Math.max(0, one - unused(two)), false) + due(Math.max(0, two - unused(one)), false);
  return leftOver(home, values) - (alone - due(householdTaxes(law, [person(pays[0]), person(pays[1])]).taxableIncome, true));
}

/** Income tax and surcharge that a household pays in a year by today's law. */
export function taxToday(home: Home): number {
  const { incomeTax: tax, solidarity } = monthOf(plannedRules(settingOn(LAW_OF), YEAR), householdOf(home));
  return 12 * (tax + solidarity);
}

/** The same programme with some readings left out, or with one read another way: what hangs on a single reading. */
export const without = (programme: Programme, ...levers: readonly string[]): Programme =>
  ({ ...programme, changes: programme.changes.filter(({ lever }) => !levers.includes(lever)) });
export const readAs = (programme: Programme, lever: string, value: number): Programme =>
  ({ ...programme, changes: programme.changes.map((change) => (change.lever === lever ? { ...change, low: value, middle: value, high: value } : change)) });

// --- Pensions, for all who read on: they are not part of the test (rule 17) ---

/** The texts, all from the party's own site. `published`: as exactly as the text or its address says. */
export const TEXTS: Readonly<Record<Party, { readonly url: string; readonly published: string }>> = {
  "afd": { url: "https://www.afd.de/wp-content/uploads/2025/02/AfD_Bundestagswahlprogramm2025_web.pdf", published: "2025-01-12" },
  "bsw": { url: "https://bsw-vg.de/wp-content/themes/bsw/assets/downloads/BSW%20Wahlprogramm%202025.pdf", published: "2025" },
  "cdu-csu": { url: "https://www.cdu.de/app/uploads/2025/01/km_btw_2025_wahlprogramm_langfassung_ansicht.pdf", published: "2025-01" },
  "die-linke": { url: "https://www.die-linke.de/fileadmin/user_upload/Wahlprogramm_Langfassung_Linke-BTW25_01.pdf", published: "2025" },
  "fdp": { url: "https://www.fdp.de/sites/default/files/2024-12/fdp-wahlprogramm_2025.pdf", published: "2024-12" },
  "gruene": { url: "https://cms.gruene.de/uploads/assets/20250205_Regierungsprogramm_DIGITAL_DINA5.pdf", published: "2025-02-05" },
  "spd": { url: "https://www.spd.de/fileadmin/Dokumente/Beschluesse/Programm/2025_SPD_Regierungsprogramm.pdf", published: "2025" },
};
/** Pensions are compared with today's law like every other question about them. `starts`: the first 1 July after it. */
const PENSIONS = { known: "2026-12-25", starts: "2027-07-01", guaranteeEnds: "2032-01-01", until: 2060, made: "2026-12-26" } as const;
/** The calculator has no pension before this age. */
const EARLIEST = 63;
const UNITS: Readonly<Record<string, string>> = {
  pension_level_floor: "share", pension_sustainability_weight: "share", retirement_age: "years", early_full_pension_age: "years",
  pension_covers_civil_servants: "yes or no", pension_covers_self_employed: "yes or no", pension_federal_extra: "billion euros a year",
};

/** What a programme changes in the pension insurance, as a question that the pension calculator takes. Undefined if it moves none of its levers. */
export function pensionQuestion(programme: Programme): object | undefined {
  const { party } = programme, name = PARTIES[party], today = settingOn(PENSIONS.known), { url, published } = TEXTS[party];
  const mine = programme.changes.filter(({ lever }) => partOf(lever) === "pensions" && !isReplaced(party, lever));
  if (mine.length === 0) return undefined;
  const changes = mine.map(({ lever, low, middle, high, rows }) => {
    const [least, usual, most] = [low, middle, high].map((read) => numberFor(lever, read)) as [number, number, number], { now } = LEVERS.get(lever)!;
    // A guarantee of today's 48% changes something only once today's own guarantee has ended.
    const starts = usual === now(today, PENSIONS.starts) ? PENSIONS.guaranteeEnds : PENSIONS.starts, reason = rows.find((row) => row.reason)?.reason ?? "";
    const to = least === most ? usual : { low: least, middle: usual, high: most, reason: `two readers; ${reason}` };
    return { lever, place: "DE", from: now(today, starts), to, unit: UNITS[lever], starts, "full from": "", ends: "",
      moves: lever === "pension_federal_extra" ? "with pay" : "", source: "programme" };
  });
  const pages = [...new Set(mine.flatMap(({ rows }) => rows.map(({ page }) => page)))].sort((a, b) => a - b).join(", ");
  return {
    format: 1, id: `DE-programme-2025-${party}-pensions`, made: PENSIONS.made, place: "DE", known: PENSIONS.known, until: PENSIONS.until, changes,
    question: `What would the plans of ${name} for the election of 2025 change for pensions, as two blind readers understood them?`,
    sources: { programme: { what: `${name}, programme for the federal election of February 2025, pages ${pages} of the file`, published, url } },
  };
}
function numberFor(lever: string, read: number | string): number {
  const number = read === "none" && NOTHING_LEFT.includes(lever) ? 0 : read;
  if (typeof number !== "number") throw new Error(`${lever} needs a number, not "${read}"`);
  return lever === "early_full_pension_age" ? Math.max(EARLIEST, number) : number;
}

/** One run without surprises for one point of every reading: what the page shows about pensions. */
export function pensionsAt(sources: Sources, programme: Programme, points: Points, year: number): Pensions {
  const setting = settingOn(PENSIONS.known), question = pensionQuestion(programme) as { readonly changes: readonly PensionChange[] } | undefined;
  const changes = (question?.changes ?? []).map(({ lever, from, to, unit, starts, moves }): CheckedChange =>
    ({ lever, place: "DE", from, to: typeof to === "number" ? to : to[points[lever] ?? "middle"], unit, starts, fullFrom: starts, moves, source: "" }));
  const inputs = Object.fromEntries(Object.entries(uncertainInputs(sources)).map(([name, { input }]) => [name, input]));
  const run = modelFor(sources, setting, [year], false)(changes, middleDraw(inputs)), at = (name: string) => run[`${name} ${year}`]!;
  return { rateOfFiveYears: at("rateOfFiveYears"), level: at("level"), federal: at("federal") };
}
/** Contribution rate as an average of five years, pension level, and federal money in billion euros a year. */
export type Pensions = { readonly rateOfFiveYears: number; readonly level: number; readonly federal: number };
type PensionChange = { readonly lever: string; readonly from: number | "none"; readonly to: number | Record<Point, number>; readonly unit: string;
  readonly starts: string; readonly moves: string };

// --- Money of the state ---

/** Whose taxpayers, and by which law everything is compared. Institutes that compare with another year are met with that year (rule 11). */
export type Base = { readonly law: number; readonly people: Taxpayers };
export const moneyBase = (year: number): Base => ({ law: year, people: taxpayersOf(openTaxSources(), year) });
/** Million euros a year, plus is more money for the state. */
export type StateMoney = { readonly parts: Readonly<Record<string, number>>; readonly total: number };

const CURVE = ["basic_allowance", "lowest_income_tax_rate", "second_zone_from", "second_zone_rate", "top_rate_from", "top_rate", "highest_rate_from",
  "highest_rate", "extra_rate_from", "extra_rate"];
const SURCHARGE = ["solidarity_rate", "solidarity_free_tax"], CHILDREN = ["child_tax_allowance", "child_benefit_each_child"];
/** What an institute may have counted. Fixed before their numbers were opened. */
export const SETS: Readonly<Record<string, readonly string[]>> = {
  "curve": CURVE,
  "surcharge": SURCHARGE,
  "curve and surcharge": [...CURVE, ...SURCHARGE],
  "children": CHILDREN,
  "curve, surcharge, children": [...CURVE, ...SURCHARGE, ...CHILDREN],
  "curve, surcharge, children, single parents": [...CURVE, ...SURCHARGE, ...CHILDREN, "single_parent_tax_relief"],
  "everything we count": COUNTED_LEVERS,
};

/** The levers of a set that the programme moves and that open tables carry by income (rules 13 and 20). */
export const countedFor = ({ party, changes }: Programme, set: readonly string[] = COUNTED_LEVERS): string[] =>
  changes.map(({ lever }) => lever).filter((lever) => set.includes(lever) && COUNTED_LEVERS.includes(lever) && !isReplaced(party, lever));

/** `literal`: with 0.167 as it stands instead of a straight line (rule 19). */
export function stateMoney(programme: Programme, points: Points, { law, people }: Base, only = countedFor(programme), literal = false): StateMoney {
  const start = settingOn(`${law}-12-31`), today = (lever: string) => Number(LEVERS.get(lever)!.now(start, `${law}-01-01`));
  const changes = [...valuesAt(programme, points, today, literal)].filter(([lever]) => only.includes(lever)).map(([lever, to]) => ({ lever, to }));
  const { parts, total } = taxMoney(changes, { law, people });
  return { total, parts: Object.fromEntries(parts.map(({ part, total: money }) => [part, money])) };
}

/** Rule 14: what the calculator misses on average on laws it had not seen. */
export const OWN_MISS = 0.025;
/** Rule 22: changes that the test did not hold, and by how much they may be too large here. */
const TOP = ["top_rate", "highest_rate", "highest_rate_from", "extra_rate_from", "extra_rate", "solidarity_rate"], TOO_LARGE = 0.25;

export type MoneyRange = {
  /** Every change at the reading that costs the state most, in the middle, and at the one that costs it least (rule 12). */
  readonly least: number; readonly middle: number; readonly most: number;
  /** The range that is marked (rule 15). */
  readonly marked: readonly [number, number];
  /** For information: with what rates at the top and the surcharge bring made up to a quarter smaller (rule 22). */
  readonly known: readonly [number, number];
};
export function moneyRange(programme: Programme, base: Base, only = countedFor(programme)): MoneyRange {
  const vague = programme.changes.filter(({ lever, low, high }) => only.includes(lever) && low !== high).map(({ lever }) => lever);
  const total = (points: Points, levers = only) => stateMoney(programme, points, base, levers).total;
  const { least, middle, most } = ends(vague, total), rest = only.filter((lever) => !TOP.includes(lever));
  const smaller = (points: Points) => { const all = total(points); return all - TOO_LARGE * (all - total(points, rest)); };
  const marked = [least.worth - OWN_MISS * Math.abs(least.worth), most.worth + OWN_MISS * Math.abs(most.worth)] as const;
  return { least: least.worth, middle, most: most.worth, marked,
    known: [Math.min(marked[0], smaller(least.points)), Math.max(marked[1], smaller(most.points), smaller(least.points))] };
}
