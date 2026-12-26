// Official figures with two dates: the day the world could know them and the day we had them. File formats: BUILD.md. Reasons: STANDARDS.md, section 6.
// One wrong row and the whole folder is refused, with every problem listed by file and line. To see the problems of a folder:
//   node -p 'require("./packages/records/index.ts").check("data/facts/de-pensions").join("\n")'
import { existsSync, globSync, readFileSync } from "node:fs";
import { join } from "node:path";

const MARKS = ["as published then", "revised since", "unknown"] as const;
/** The day this record began. An earlier day of entry is a mix-up with the day of publication. */
const FIRST_ENTRY = "2026-12-25";

export type Figure = {
  readonly figure: string;
  readonly place: string;
  readonly variant: string;
  /** What it is about, a year or a day: "2027" or "2027-07-01". */
  readonly about: string;
  readonly year: number;
  readonly value: number;
  readonly unit: string;
  readonly doc: string;
  readonly page: string;
  readonly published: string;
  /** The day we entered this value, or corrected the row to it. */
  readonly entered: string;
  readonly mark: (typeof MARKS)[number];
};

export type Lookup = {
  readonly place: string;
  /** "actual" if left out. A forecast has to be asked for by name, so it never passes for a result. */
  readonly variant?: string | undefined;
  /** What the world knew on this day: only documents published by then count. */
  readonly world: string;
  /** What we had on this day: only what was entered or corrected by then counts. Everything if left out. */
  readonly us?: string | undefined;
  /** Look into this document only. */
  readonly doc?: string | undefined;
};

export type Ledger = {
  /** The figure in the newest document that has it, or undefined if there was none yet. */
  readonly known: (figure: string, about: string | number, lookup: Lookup) => Figure | undefined;
  /** The same for every year or day there is, in order. Neighbours can come from different documents; name a `doc` to stay within one. */
  readonly series: (figure: string, lookup: Lookup) => readonly Figure[];
  /** All figures of one document, as we had them on the day `us`. */
  readonly from: (doc: string, us?: string) => readonly Figure[];
};

/** Reads a folder such as data/facts/de-pensions. Throws with all problems at once if anything in it is wrong. */
export function open(folder: string): Ledger {
  const { figures, problems } = load(folder);
  if (problems.length > 0) throw new Error(`${folder} is refused, problems: ${problems.length}\n${problems.join("\n")}`);

  const oldestFirst = figures.toSorted((a, b) => a.published.localeCompare(b.published));
  const bySeries = Map.groupBy(oldestFirst, (f) => seriesKey(f.figure, f.place, f.variant));
  const byDocument = Map.groupBy(oldestFirst, (f) => f.doc);

  const held = (figure: string, { place, variant = "actual", world, us, doc }: Lookup, about?: string): Figure[] => {
    const series = seriesKey(figure, place, variant), rows = bySeries.get(series);
    if (!rows) throw new Error(`nothing is recorded as "${series}"`);
    if (doc !== undefined && !byDocument.has(doc)) throw new Error(`no document is called "${doc}"`);
    if (!isDay(world)) throw new Error(`"${world}" is not a day like 2026-11-18`);
    const form = rows[0]!.about.length; // 4 for a year, 10 for a day; load() lets no figure mix them
    if (about !== undefined && about.length !== form) throw new Error(`${figure} is recorded by ${form === 4 ? "year" : "day"}, not for "${about}"`);
    return asOf(rows.filter((f) => f.published <= world && (about === undefined || f.about === about) && (doc === undefined || f.doc === doc)), us);
  };

  return {
    known: (figure, about, lookup) => newest(held(figure, lookup, String(about))),
    series: (figure, lookup) => {
      const years = Map.groupBy(held(figure, lookup), (f) => f.about);
      return [...years.values()].flatMap((rows) => newest(rows) ?? []).sort((a, b) => a.about.localeCompare(b.about));
    },
    from: (doc, us) => {
      const rows = byDocument.get(doc);
      if (!rows) throw new Error(`no document is called "${doc}"`);
      return asOf(rows, us);
    },
  };
}

/** Everything that is wrong with a folder, as "file, line: reason". Empty if nothing is. */
export const check = (folder: string): readonly string[] => load(folder).problems;

/** The same ledger, but it remembers what it handed out, so that a result can list the figures it used. */
export function recording(ledger: Ledger): Ledger & { readonly used: () => readonly Figure[] } {
  const used = new Set<Figure>();
  const noted = (figure: Figure): Figure => {
    used.add(figure);
    return figure;
  };
  return {
    known: (figure, about, lookup) => {
      const found = ledger.known(figure, about, lookup);
      return found && noted(found);
    },
    series: (figure, lookup) => ledger.series(figure, lookup).map(noted),
    from: (doc, us) => ledger.from(doc, us).map(noted),
    used: () => [...used],
  };
}

const seriesKey = (figure: string, place: string, variant: string) => [figure, place, variant].join(", ");
const rowKey = (row: Pick<Figure, "doc" | "figure" | "place" | "variant" | "about">) => [row.doc, row.figure, row.place, row.variant, row.about].join(", ");

/** Every row in the state it had on the day `us`. Expects the states of a row oldest first. */
function asOf(figures: readonly Figure[], us: string | undefined): Figure[] {
  if (us !== undefined && !isDay(us)) throw new Error(`"${us}" is not a day like 2026-11-18`);
  const had = us === undefined ? figures : figures.filter((f) => f.entered <= us);
  return [...new Map(had.map((f) => [rowKey(f), f])).values()];
}

/** Expects the oldest document first. Two documents of one day that disagree leave no newest one, so the caller has to choose. */
function newest(figures: readonly Figure[]): Figure | undefined {
  const last = figures.at(-1);
  const rival = figures.find((f) => f.published === last?.published && f.value !== last.value);
  if (last && rival) throw new Error(`published on the same day, name one as doc: ${rowKey(rival)} is ${rival.value}, ${rowKey(last)} is ${last.value}`);
  return last;
}

type Name = { readonly where: string; readonly unit: string; readonly min: number; readonly max: number };
type Document = Pick<Figure, "published" | "entered" | "mark"> & { readonly where: string };
type Refuse = (reason: string) => void;
type Row<Column extends string> = { readonly where: string; readonly cells: Readonly<Record<Column, string>>; readonly refuse: Refuse };

function load(folder: string): { readonly figures: readonly Figure[]; readonly problems: readonly string[] } {
  const problems: string[] = [];
  const names = readNames(folder, problems);
  const figures = readFigures(folder, names, readDocuments(folder, problems), problems);
  const corrected = existsSync(join(folder, "corrections.csv")) ? readCorrections(folder, names, figures, problems) : [];
  return { figures: [...figures, ...corrected], problems };
}

function readNames(folder: string, problems: string[]): Map<string, Name> {
  const names = new Map<string, Name>();
  for (const { where, cells, refuse } of readRows(folder, "names*.csv", ["figure", "unit", "min", "max", "about"], problems)) {
    const twin = names.get(cells.figure), min = toNumber(cells.min), max = toNumber(cells.max);
    refuseEmpty(cells, ["figure", "unit"], refuse);
    if (!(min <= max)) refuse(`the limits "${cells.min}" and "${cells.max}" are not two numbers in order`);
    if (twin) refuse(`"${cells.figure}" already stands in ${twin.where}; a name is explained in one place only`);
    else names.set(cells.figure, { where, unit: cells.unit, min, max });
  }
  return names;
}

function readDocuments(folder: string, problems: string[]): Map<string, Document> {
  const documents = new Map<string, Document>();
  const columns = ["doc", "title", "published", "entered", "url", "mark", "read_by", "checked_by"] as const;
  for (const { where, cells, refuse } of readRows(folder, "documents/*.csv", columns, problems)) {
    const { doc, published, entered } = cells, twin = documents.get(doc), mark = MARKS.find((m) => m === cells.mark) ?? "unknown";
    refuseEmpty(cells, ["doc", "title", "url"], refuse);
    refuseUnlessDay("published", published, refuse);
    refuseUnlessDay("entered", entered, refuse);
    if (isDay(entered) && entered < FIRST_ENTRY) refuse(`entered on ${entered}, but this record began on ${FIRST_ENTRY}`);
    else if (isDay(entered) && isDay(published) && entered < published) refuse(`entered on ${entered}, before it was published on ${published}`);
    if (mark !== cells.mark) refuse(`mark is "${cells.mark}", not one of: ${MARKS.join(", ")}`);
    if (twin) refuse(`document "${doc}" already stands in ${twin.where}`);
    else documents.set(doc, { where, published, entered, mark });
  }
  return documents;
}

function readFigures(folder: string, names: ReadonlyMap<string, Name>, documents: ReadonlyMap<string, Document>, problems: string[]): Figure[] {
  const figures: Figure[] = [], firstSeen = new Map<string, string>(), firstAbout = new Map<string, { about: string; where: string }>();
  const columns = ["doc", "figure", "place", "variant", "about", "value", "unit", "page", "note"] as const;
  for (const { where, cells, refuse } of readRows(folder, "figures/*.csv", columns, problems)) {
    const { doc, figure, place, variant, about, unit, page } = cells;
    const document = documents.get(doc), name = names.get(figure), twin = firstSeen.get(rowKey(cells));
    if (!document) refuse(`document "${doc}" is not listed in documents/`);
    if (!name) refuse(`"${figure}" is not in names.csv or names-<group>.csv`);
    else if (unit !== name.unit) refuse(`unit is "${unit}", but ${figure} is in "${name.unit}"`);
    refuseEmpty(cells, ["place", "variant", "page"], refuse);
    // If a figure were about years here and about days there, everybody who asks would miss one half of it.
    const first = firstAbout.get(figure) ?? { about, where };
    if (!/^\d{4}$/.test(about) && !isDay(about)) refuse(`about is "${about}", not a year like 2027 or a day like 2027-07-01`);
    else if (about.length !== first.about.length) refuse(`about is "${about}", but ${figure} is about "${first.about}" in ${first.where}`);
    else firstAbout.set(figure, first);
    const value = readValue(cells.value, figure, name, refuse);
    if (twin) refuse(`the same figure already stands in ${twin}: ${rowKey(cells)}`);
    else firstSeen.set(rowKey(cells), where);
    if (!document) continue;
    const { published, entered, mark } = document;
    figures.push({ figure, place, variant, about, year: Number(about.slice(0, 4)), value, unit, doc, page, published, entered, mark });
  }
  return figures;
}

/** The corrected states of rows. The wrong ones stay in the record, so that an old run can be repeated with its mistakes. */
function readCorrections(folder: string, names: ReadonlyMap<string, Name>, figures: readonly Figure[], problems: string[]): Figure[] {
  const latest = new Map(figures.map((f) => [rowKey(f), f])), corrected: Figure[] = [];
  const columns = ["date", "doc", "figure", "place", "variant", "about", "old", "new", "reason"] as const;
  for (const { cells, refuse } of readRows(folder, "corrections.csv", columns, problems)) {
    const before = latest.get(rowKey(cells)), value = readValue(cells.new, cells.figure, names.get(cells.figure), refuse);
    refuseEmpty(cells, ["reason"], refuse);
    refuseUnlessDay("date", cells.date, refuse);
    if (!before) {
      refuse(`there is no such row to correct: ${rowKey(cells)}`);
      continue;
    }
    if (toNumber(cells.old) !== before.value) refuse(`old is "${cells.old}", but the row says ${before.value}`);
    if (isDay(cells.date) && cells.date < before.entered) refuse(`dated ${cells.date}, but the row was entered or last corrected on ${before.entered}`);
    const after = { ...before, value, entered: cells.date };
    latest.set(rowKey(after), after);
    corrected.push(after);
  }
  return corrected;
}

/** All rows of the files that match, one at a time, so that problems come in the order of the lines. One that does not fit the columns is left out. */
function* readRows<Column extends string>(folder: string, pattern: string, columns: readonly Column[], problems: string[]): Iterable<Row<Column>> {
  const files = globSync(pattern, { cwd: folder }).sort();
  if (files.length === 0) problems.push(`${pattern}: there is no such file, so nothing was checked`);
  for (const file of files) {
    // Excel starts a file with an invisible mark.
    const [head = "", ...lines] = readFileSync(join(folder, file), "utf8").replace(/^\uFEFF/, "").split(/\r?\n/);
    if (readLine(head)?.join() !== columns.join()) {
      problems.push(`${file}, line 1: the columns have to be ${columns.join()}`);
      continue;
    }
    for (const [i, line] of lines.entries()) {
      if (line.trim() === "") continue;
      const where = `${file}, line ${i + 2}`, cells = readLine(line);
      const refuse = (reason: string) => void problems.push(`${where}: ${reason}`);
      if (!cells) refuse("a quote is not closed on this line, or text stands right next to it");
      else if (cells.length !== columns.length) refuse(`${cells.length} cells instead of ${columns.length}; a text with a comma needs quotes around it`);
      // A space around a cell means nothing, but left in place or variant it would hide the figure from everybody who asks.
      else yield { where, refuse, cells: Object.fromEntries(columns.map((column, k) => [column, cells[k]!.trim()])) as Record<Column, string> };
    }
  }
}

/** The cells of one line, or undefined if its quotes do not add up. Commas count as text inside quotes, and two quotes there stand for one. */
export function readLine(line: string): string[] | undefined {
  const cell = /(?:"((?:[^"]|"")*)"|([^",]*))(,|$)/y, cells: string[] = [];
  for (;;) {
    const hit = cell.exec(line);
    if (!hit) return undefined;
    cells.push(hit[1]?.replaceAll('""', '"') ?? hit[2] ?? "");
    if (hit[3] === "") return cells;
  }
}

function readValue(text: string, figure: string, limits: Name | undefined, refuse: Refuse): number {
  const value = toNumber(text);
  if (Number.isNaN(value)) refuse(`the value "${text}" is not a plain number like 0.186`);
  else if (limits && (value < limits.min || value > limits.max)) refuse(`${figure} is ${text}, outside its limits ${limits.min} to ${limits.max}`);
  return value;
}

/** Number() alone would take an empty cell for 0. */
const toNumber = (text: string) => (/^-?\d+(\.\d+)?$/.test(text) ? Number(text) : NaN);

/** JavaScript reads 30 February as 2 March, so a real day has to come back as it went in. */
function isDay(text: string): boolean {
  const time = Date.parse(`${text}T00:00:00Z`);
  return !Number.isNaN(time) && new Date(time).toISOString().slice(0, 10) === text;
}

function refuseUnlessDay(column: string, text: string, refuse: Refuse): void {
  if (!isDay(text)) refuse(`${column} is "${text}", not a day like 2026-11-18`);
}

function refuseEmpty<Column extends string>(cells: Readonly<Record<Column, string>>, columns: readonly Column[], refuse: Refuse): void {
  for (const column of columns) if (cells[column] === "") refuse(`${column} is missing`);
}
