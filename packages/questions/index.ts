// Reads a question (questions/README.md) and checks it before anything is calculated. All reasons for a refusal come at once, in plain words.
// The levers, the known places and what holds today are handed in, so this package knows no country and no law.

export const FORMAT = 1;
/** The last year that any calculator looks at. */
export const LAST_YEAR = 2070;

export type Value = number | "none";
/** A person's reading of a vague text. `min` and `max` are the limits of the lever, so that no draw leaves them. */
export type Reading = {
  readonly low: number; readonly middle: number; readonly high: number; readonly reason: string; readonly min: number; readonly max: number;
};

/** One change after the check: numbers in the unit of the lever, days as 2032-01-01. */
export type CheckedChange = {
  readonly lever: string;
  readonly place: string;
  readonly from: Value;
  /** Of a reading: its middle. */
  readonly to: Value;
  readonly reading?: Reading;
  readonly unit: string;
  readonly starts: string;
  readonly fullFrom: string;
  readonly ends?: string;
  /** How an amount of money goes on, "" for everything else. */
  readonly moves: string;
  /** Key of a source, or "assumption: ..." */
  readonly source: string;
};

export type Source = { readonly what: string; readonly published: string; readonly url: string };
export type Question = {
  readonly id: string;
  readonly question: string;
  readonly made: string;
  readonly place: string;
  readonly known: string;
  readonly until: number;
  /** In a fixed order, whatever the order in the file. */
  readonly changes: readonly CheckedChange[];
  readonly sources: Readonly<Record<string, Source>>;
};

/** A row of the table of levers. */
export type LeverRow = { readonly unit: string; readonly min: number; readonly max: number };

/** What a calculator can do with a lever. */
export type Movable<Setting> = {
  readonly now: (setting: Setting, day: string) => Value;
  readonly apply: (setting: Setting, change: CheckedChange) => Setting;
  /** For amounts of money: the ways to go on that this calculator can follow. */
  readonly moves?: readonly string[];
  /** The rule can come or go, so "none" is one of its values. */
  readonly none?: boolean;
  /** Only one change of it fits into a question. */
  readonly once?: boolean;
  /** Levers that set the same thing in another way. */
  readonly notWith?: readonly string[];
  /** The year the calculation starts from. It cannot follow a change that came before. */
  readonly first?: number;
};

export type Country<Setting> = {
  readonly levers: ReadonlyMap<string, LeverRow>;
  readonly places: ReadonlySet<string>;
  /** The places that a calculator answers for, each with the levers it can move. */
  readonly calculators: ReadonlyMap<string, ReadonlyMap<string, Movable<Setting>>>;
  /** The first and the last day whose law can be the starting point. */
  readonly laws: { readonly from: string; readonly to: string };
  /** What holds without any change, by the law known on a day. */
  readonly today: (known: string) => Setting;
  /** Values that contradict each other, in words. Empty if all is well. */
  readonly contradictions: (setting: Setting, until: number) => readonly string[];
};

/** `rule` is the number in the list "Refused, with the reason" of questions/README.md. */
export type Reason = { readonly rule: 1 | 2 | 3 | 4 | 5 | 6 | 7; readonly text: string };
export type Result = { readonly ok: true; readonly question: Question } | { readonly ok: false; readonly reasons: readonly Reason[] };

const FIELDS = ["format", "id", "question", "made", "place", "known", "until", "changes", "sources"];
const COLUMNS = ["lever", "place", "from", "to", "unit", "starts", "full from", "ends", "moves", "source"];
const SOURCE_FIELDS = ["what", "published", "url"];
const READING_FIELDS = ["low", "middle", "high", "reason"];
/** As in timeline/HOW-TO-ADD.md. */
export const MOVES = ["by decision", "with prices", "with pay", "with pensions", "not at all", "not given"] as const;
const ASSUMPTION = "assumption:", YES_OR_NO = "yes or no";
/** Shares are written with a few decimals, so the last digits of a computer do not count. */
const SAME = 1e-9;

type Fields = Readonly<Record<string, unknown>>;
type Say = (rule: Reason["rule"], text: string) => void;

export function check<Setting>(file: unknown, country: Country<Setting>): Result {
  const reasons: Reason[] = [];
  const say: Say = (rule, text) => reasons.push({ rule, text });
  if (!isFields(file)) return { ok: false, reasons: [{ rule: 1, text: "a question is a list of named fields" }] };
  checkHead(file, country, say);
  checkSources(file.sources, file.made, say);
  const rows = Array.isArray(file.changes) ? file.changes : [];
  if (rows.length === 0) say(1, '"changes" needs at least one change');
  const changes = rows.flatMap((row, i) => readChange(row, `change ${i + 1}`, file, country, say) ?? []);
  checkOverlap(changes, say);
  checkTogether(changes, country.calculators.get(String(file.place)), say);
  // What a change does to the law can only be asked when every row is right in itself.
  if (reasons.length === 0) checkAgainstToday(file as unknown as Question, changes, country, say);
  if (reasons.length > 0) return { ok: false, reasons };
  return { ok: true, question: { ...(file as unknown as Question), changes: changes.toSorted(inOrder) } };
}

function checkHead<Setting>(file: Fields, { places, calculators, laws }: Country<Setting>, say: Say): void {
  checkFields(file, FIELDS, "the question", say);
  if ("format" in file && file.format !== FORMAT) say(1, `version ${show(file.format)} of the format is not known, only ${FORMAT}`);
  for (const name of ["id", "question"]) if (name in file && !isText(file[name])) say(1, `"${name}" needs a text`);
  if ("place" in file) {
    if (!isText(file.place) || !places.has(file.place)) say(1, `${show(file.place)} is not a known place`);
    else if (!calculators.has(file.place)) say(3, `there is no calculator for ${file.place}`);
  }
  checkKnown(file, laws, say);
  if (!("until" in file)) return;
  const first = isDay(file.known) ? yearOf(file.known) + 1 : 0;
  if (!Number.isInteger(file.until) || (file.until as number) < first || (file.until as number) > LAST_YEAR) {
    say(1, `"until" needs a year from ${first} to ${LAST_YEAR}, not ${show(file.until)}`);
  }
}

function checkKnown({ made, known, ...file }: Fields, { from, to }: Country<unknown>["laws"], say: Say): void {
  if (made !== undefined && !isDay(made)) say(4, `"made" is no day: ${show(made)}`);
  if (known !== undefined && !isDay(known)) say(4, `"known" is no day: ${show(known)}`);
  if (!isDay(known)) return;
  if (isDay(made) && known > made) say(4, `on ${made} nobody could know the law of ${known}`);
  else if (known < from || known > to) say(4, `the calculator of ${show(file.place)} knows the law of the days from ${from} to ${to}, not of ${known}`);
}

function checkSources(sources: unknown, made: unknown, say: Say): void {
  if (sources === undefined) return; // already said
  if (!isFields(sources)) return say(1, '"sources" needs a source under each key');
  for (const [key, source] of Object.entries(sources)) {
    const where = `source "${key}"`;
    if (!isFields(source)) {
      say(1, `${where} needs ${list(SOURCE_FIELDS)}`);
      continue;
    }
    checkFields(source, SOURCE_FIELDS, where, say);
    if ("what" in source && !isText(source.what)) say(7, `${where} does not say what it is`);
    if ("url" in source && !(isText(source.url) && /^https?:\/\/\S+$/.test(source.url))) say(7, `${where} has no address`);
    if (!("published" in source)) continue;
    const { published } = source;
    if (!isRoughDay(published)) say(4, `${where}: ${show(published)} is no day, month or year`);
    else if (isDay(made) && published > made) say(4, `${where} was published on ${published}, after the question was made`);
  }
}

/** One row. Undefined if it is too broken to go on with. */
function readChange<Setting>(row: unknown, place: string, file: Fields, country: Country<Setting>, say: Say): CheckedChange | undefined {
  if (!isFields(row)) return void say(1, `${place} is not a list of named fields`);
  const where = isText(row.lever) ? `${place} (${row.lever})` : place;
  if (!checkFields(row, COLUMNS, where, say)) return undefined;
  const lever = checkLever(row, where, file, country, say), days = checkDays(row, where, file, say);
  checkSource(row.source, file.sources, where, say);
  if (!lever || !days) return undefined;
  // A yes or no has no steps: it holds from the first day.
  const { reading, from, to } = lever, { starts, ends } = days, fullFrom = row.unit === YES_OR_NO ? starts : days.fullFrom;
  if ((from === "none" || to === "none") && fullFrom !== starts) say(4, `${where}: a rule comes or goes on one day, so "full from" has to be ${starts}`);
  const read = { lever: row.lever as string, place: row.place as string, unit: row.unit as string, moves: row.moves as string, source: row.source as string };
  return { ...read, from, to, starts, fullFrom, ...(ends ? { ends } : {}), ...(reading ? { reading } : {}) };
}

type Values = { readonly from: Value; readonly to: Value; readonly reading?: Reading };

function checkLever<Setting>(row: Fields, where: string, file: Fields, country: Country<Setting>, say: Say): Values | undefined {
  if (!isText(row.place) || !country.places.has(row.place)) say(1, `${where}: ${show(row.place)} is not a known place`);
  else if (row.place !== file.place) say(3, `${where}: the calculator of ${show(file.place)} cannot change a rule of ${row.place} alone`);
  const lever = isText(row.lever) ? country.levers.get(row.lever) : undefined;
  if (!lever) return void say(2, `${where}: ${show(row.lever)} is not in the table of levers`);
  const calculator = isText(file.place) ? country.calculators.get(file.place) : undefined, movable = calculator?.get(row.lever as string);
  if (calculator && !movable) say(3, `${where}: the calculator of ${show(file.place)} cannot move this lever yet`);
  if (row.unit !== lever.unit) say(2, `${where}: the unit is "${lever.unit}", not ${show(row.unit)}`);
  checkMoves(row.moves, lever, movable?.moves, where, say);

  checkFirst(row, movable?.first, file.until, where, say);
  return checkValues(row, lever, movable?.none ?? false, where, say);
}

function checkValues(row: Fields, lever: LeverRow, noneFits: boolean, where: string, say: Say): Values | undefined {
  const reading = isFields(row.to) ? readReading(row.to, lever, where, say) : undefined;
  const from = valueOf(row.from), to = reading ? reading.middle : valueOf(row.to);
  if (from === undefined) say(1, `${where}: "from" needs a number or "none", not ${show(row.from)}`);
  if (to === undefined && !isFields(row.to)) say(1, `${where}: "to" needs a number, "none" or a reading, not ${show(row.to)}`);
  if (from === undefined || to === undefined) return undefined;
  for (const x of new Set([from, ...(reading ? [reading.low, reading.middle, reading.high] : [to])])) checkValue(x, lever, noneFits, where, say);
  if (reading && lever.unit === YES_OR_NO) say(2, `${where}: between yes and no there is nothing to read, ask one question for each`);
  if (!reading && same(from, to)) say(2, `${where}: "from" and "to" are the same, so nothing changes`);
  if (reading && same(from, reading.low) && same(from, reading.high)) say(2, `${where}: every reading leaves it as it is, so nothing changes`);
  return { from, to, ...(reading ? { reading } : {}) };
}

function checkValue(x: Value, { unit, min, max }: LeverRow, noneFits: boolean, where: string, say: Say): void {
  if (x === "none") {
    if (!noneFits) say(2, `${where}: this rule cannot be missing, so "none" is no value for it`);
  } else if (x < min || x > max) say(2, `${where}: ${x} is outside ${min} to ${max} ${unit}`);
  else if (unit === YES_OR_NO && x !== 0 && x !== 1) say(2, `${where}: yes is 1 and no is 0, ${x} is neither`);
  else if (unit === "year" && !Number.isInteger(x)) say(2, `${where}: ${x} is not a whole year`);
}

/** What came before the first year of a calculation is already in its figures, and it shows nothing before the year after. */
function checkFirst({ starts }: Fields, first: number | undefined, until: unknown, where: string, say: Say): void {
  if (first === undefined) return;
  if (isDay(starts) && yearOf(starts) < first) say(4, `${where}: it starts on ${starts}, but the calculation starts from ${first}`);
  if (typeof until === "number" && until <= first) say(1, `${where}: "until" needs a year after ${first}, from which the calculation starts`);
}

function readReading(to: Fields, { min, max }: LeverRow, where: string, say: Say): Reading | undefined {
  if (!checkFields(to, READING_FIELDS, `${where}, reading`, say)) return undefined;
  const { low, middle, high, reason } = to;
  if (!isText(reason)) say(7, `${where}: a reading needs its reason`);
  if (![low, middle, high].every(isNumber)) return void say(1, `${where}: a reading needs three numbers`);
  const [a, b, c] = [low, middle, high] as [number, number, number];
  if (!(a <= b && b <= c)) return void say(1, `${where}: the middle of a reading lies between low and high, and low is the smallest number`);
  return { low: a, middle: b, high: c, reason: String(reason), min, max };
}

function checkMoves(moves: unknown, { unit }: LeverRow, possible: readonly string[] | undefined, where: string, say: Say): void {
  const isMoney = /\b(euros?|[A-Z]{3})\b/.test(unit); // "euros a month", or the three letters of another currency: "SEK a month"
  if (!isMoney) {
    if (moves !== "") say(1, `${where}: "moves" is for money only`);
  } else if (!MOVES.some((way) => way === moves)) say(1, `${where}: "moves" says how the amount goes on: ${list(MOVES)}, not ${show(moves)}`);
  else if (possible && !possible.some((way) => way === moves)) {
    say(3, `${where}: the calculator can only move this amount ${list(possible)}, not ${show(moves)}`);
  }
}

type Days = { readonly starts: string; readonly fullFrom: string; readonly ends?: string };

function checkDays(row: Fields, where: string, { known, until }: Fields, say: Say): Days | undefined {
  const { starts, ends } = row, fullFrom = row["full from"] === "" ? starts : row["full from"];
  let right = true;
  const wrong = (text: string) => {
    say(4, `${where}: ${text}`);
    right = false;
  };
  if (!isDay(starts)) wrong(`"starts" is no day: ${show(starts)}`);
  if (row["full from"] !== "" && !isDay(fullFrom)) wrong(`"full from" is no day: ${show(fullFrom)}`);
  if (ends !== "" && !isDay(ends)) wrong(`"ends" is no day: ${show(ends)}`);
  if (!right) return undefined;
  const [first, full, last] = [starts, fullFrom, ends] as [string, string, string];
  if (isDay(known) && first < known) wrong(`it starts on ${first}, before the day of the law it starts from (${known})`);
  if (typeof until === "number" && yearOf(first) > until) wrong(`it starts on ${first}, after the last year of the answer (${until})`);
  if (full < first) wrong(`it holds in full from ${full}, before it starts on ${first}`);
  if (last !== "" && (last < first || last < full)) wrong(`it ends on ${last}, before it ${last < first ? "starts" : "holds in full"}`);
  return { starts: first, fullFrom: full, ...(last === "" ? {} : { ends: last }) };
}

function checkSource(source: unknown, sources: unknown, where: string, say: Say): void {
  if (!isText(source)) return say(7, `${where} names no source`);
  if (source.startsWith(ASSUMPTION)) {
    if (!source.slice(ASSUMPTION.length).trim()) say(7, `${where}: an assumption needs its reason`);
  } else if (!isFields(sources) || !Object.hasOwn(sources, source)) say(7, `${where}: there is no source "${source}" in the question`);
}

function checkOverlap(changes: readonly CheckedChange[], say: Say): void {
  changes.forEach((a, i) => changes.slice(i + 1).filter((b) => a.lever === b.lever && a.place === b.place).forEach((b) => {
    const [first, second] = a.starts <= b.starts ? [a, b] : [b, a];
    if (first.ends !== undefined && first.ends < second.starts) return;
    say(1, `two changes of ${a.lever} overlap: ${first.starts} to ${first.ends ?? "open"} and from ${second.starts}`);
  }));
}

/** What single levers cannot take: a second change, or a change of another lever that sets the same thing. */
function checkTogether<Setting>(changes: readonly CheckedChange[], calculator: ReadonlyMap<string, Movable<Setting>> | undefined, say: Say): void {
  const names = changes.map(({ lever }) => lever);
  for (const lever of new Set(names)) {
    const { once, notWith = [] } = calculator?.get(lever) ?? {};
    if (once && names.indexOf(lever) !== names.lastIndexOf(lever)) say(3, `the calculator can change ${lever} only once in a question`);
    for (const other of notWith) if (names.includes(other)) say(3, `${lever} and ${other} set the same thing, so only one of them can change`);
  }
}

function checkAgainstToday<Setting>({ known, until, place }: Question, changes: readonly CheckedChange[], country: Country<Setting>, say: Say): void {
  const before = country.today(known), movable = country.calculators.get(place)!;
  for (const { lever, from, starts } of changes) {
    const holds = movable.get(lever)!.now(before, starts);
    if (!same(holds, from)) say(5, `${lever} is ${holds} on ${starts} without this change, not ${from}: the question starts from a wrong picture of today`);
  }
  const after = (plan: readonly CheckedChange[]) => plan.reduce((setting, change) => movable.get(change.lever)!.apply(setting, change), before);
  const found = new Set(cornersOf(changes.toSorted(inOrder)).flatMap((plan) => [...country.contradictions(after(plan), until)]));
  for (const text of found) say(6, `after all changes ${text}`);
}

/** All readings in the middle, all low, all high, and every two of them at opposite ends: drawn separately they can meet like that. */
function cornersOf(changes: readonly CheckedChange[]): CheckedChange[][] {
  const vague = changes.filter(({ reading }) => reading);
  const at = (end: (change: CheckedChange) => "low" | "middle" | "high") => changes.map((c) => (c.reading ? { ...c, to: c.reading[end(c)] } : c));
  if (vague.length === 0) return [at(() => "middle")];
  const opposite = vague.flatMap((a) => vague.filter((b) => b !== a).map((b) => at((c) => (c === a ? "low" : c === b ? "high" : "middle"))));
  return [at(() => "middle"), at(() => "low"), at(() => "high"), ...opposite];
}

/** The order of the rows in a file means nothing. */
const inOrder = (a: CheckedChange, b: CheckedChange): number => (a.lever === b.lever ? compare(a.starts, b.starts) : compare(a.lever, b.lever));
const compare = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);

const same = (a: Value, b: Value): boolean => (a === "none" || b === "none" ? a === b : Math.abs(a - b) <= SAME * Math.max(1, Math.abs(a)));
const valueOf = (x: unknown): Value | undefined => (x === "none" || isNumber(x) ? x : undefined);
const isNumber = (x: unknown): x is number => typeof x === "number" && Number.isFinite(x);
const isText = (x: unknown): x is string => typeof x === "string" && x.trim() !== "";
const isFields = (x: unknown): x is Fields => typeof x === "object" && x !== null && !Array.isArray(x);
const show = (x: unknown): string => JSON.stringify(x) ?? "nothing";
const list = (names: readonly string[]): string => names.map((name) => `"${name}"`).join(", ");
export const yearOf = (day: string): number => Number(day.slice(0, 4));

/** Gives false if a field is missing or too many. */
function checkFields(found: Fields, wanted: readonly string[], where: string, say: Say): boolean {
  const missing = wanted.filter((name) => !Object.hasOwn(found, name)), unknown = Object.keys(found).filter((name) => !wanted.includes(name));
  if (missing.length > 0) say(1, `${where}: missing ${list(missing)}`);
  if (unknown.length > 0) say(1, `${where}: unknown ${list(unknown)}`);
  return missing.length === 0;
}

const DAYS_IN_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

/** A day of the calendar as 2032-01-31. */
export function isDay(x: unknown): x is string {
  const [, year, month, day] = /^(\d{4})-(\d{2})-(\d{2})$/.exec(typeof x === "string" ? x : "") ?? [];
  if (!year || !month || !day) return false;
  const y = Number(year), leap = y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0), days = DAYS_IN_MONTH[Number(month) - 1];
  return days !== undefined && Number(day) >= 1 && Number(day) <= days + (leap && month === "02" ? 1 : 0);
}

/** A day, or a month or a year if the source says no more. */
const isRoughDay = (x: unknown): x is string => typeof x === "string" && /^\d{4}(-\d\d){0,2}$/.test(x) && isDay(`${x}-01-01`.slice(0, 10));

/** The table of levers from the texts of its files (timeline/levers*.csv). Two different rows for one lever are refused. */
export function readLevers(...files: readonly string[]): ReadonlyMap<string, LeverRow> {
  const levers = new Map<string, LeverRow>();
  for (const { lever, unit, min, max } of files.flatMap(readTable)) {
    const row = { unit: unit!, min: Number(min), max: Number(max) }, before = levers.get(lever!);
    if (!unit || !min || !max || !(row.min <= row.max)) throw new Error(`lever ${lever}: needs a unit and limits`);
    if (before && show(before) !== show(row)) throw new Error(`lever ${lever} stands in two tables with different units or limits`);
    levers.set(lever!, row);
  }
  return levers;
}

/** Rows of a CSV text by the names in its head. Text in double quotes may hold commas. */
export function readTable(csv: string): Readonly<Record<string, string>>[] {
  const [head = [], ...rows] = csv.trim().split(/\r?\n/).map(cellsOf);
  return rows.map((cells) => Object.fromEntries(head.map((name, i) => [name, cells[i] ?? ""])));
}

const cellsOf = (line: string): string[] =>
  [...`,${line}`.matchAll(/,(?:"((?:[^"]|"")*)"|([^,]*))/g)].map(([, quoted, plain]) => quoted?.replaceAll('""', '"') ?? plain ?? "");
