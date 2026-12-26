// Two readers turn the same text into changes without seeing each other. This joins what they wrote down by a rule and not by taste:
// questions/programmes/RULES.md, rules 2 and 10. It knows no country and no lever.
import { readLine } from "../records/index.ts";

/** A number, "none" for a rule that ends or does not exist, or words for a rule that has no number. */
export type Written = number | string;
export type Read = { readonly low: Written; readonly middle: Written; readonly high: Written };
export type Row = Read & {
  readonly lever: string;
  readonly kind: string;
  readonly starts: string;
  readonly condition: string;
  readonly page: number;
  readonly quote: string;
  readonly reason: string;
};
/** What a third reader said about a sentence that only one of the two had turned into a change, or that they had understood in different ways. */
export type Verdict = Read & { readonly lever: string; readonly supported: boolean; readonly reason: string };

export type Joined = Read & {
  readonly lever: string;
  readonly found: "by both" | "by one, a third agrees";
  /** Both wrote down the same three values. */
  readonly same: boolean;
  readonly rows: readonly Row[];
};
export type Dropped = { readonly row: Row; readonly reason: string };
export type Join = { readonly changes: readonly Joined[]; readonly dropped: readonly Dropped[] };

const COLUMNS = ["lever", "low", "middle", "high", "kind", "starts", "condition", "page", "quote", "reason"] as const;

/** The rows of a table of readings. */
export function readRows(csv: string): Row[] {
  const [head, ...lines] = csv.trimEnd().split("\n");
  if (head !== COLUMNS.join()) throw new Error(`the columns have to be ${COLUMNS.join()}`);
  return lines.map((line, i) => {
    const cells = readLine(line);
    if (cells?.length !== COLUMNS.length) throw new Error(`line ${i + 2} does not have ${COLUMNS.length} cells`);
    const row = Object.fromEntries(COLUMNS.map((column, k) => [column, cells[k]!])) as Record<(typeof COLUMNS)[number], string>;
    return { ...row, low: written(row.low), middle: written(row.middle), high: written(row.high), page: Number(row.page) };
  });
}
const written = (text: string): Written => (text !== "" && Number.isFinite(Number(text)) ? Number(text) : text);

/** The changes of a text that hold, in the order in which the first reader found them, and those a third reader did not see in it. */
export function join(one: readonly Row[], two: readonly Row[], third: readonly Verdict[]): Join {
  const changes: Joined[] = [], dropped: Dropped[] = [];
  for (const lever of new Set([...one, ...two].map((row) => row.lever))) {
    const rows = [one, two].flatMap((reader) => onlyRow(reader, lever) ?? []), [first, second] = rows, verdict = third.find((v) => v.lever === lever);
    if (first && second && alike(first, second)) changes.push({ lever, ...between(first, second), found: "by both", same: sameValues(first, second), rows });
    else if (!verdict) throw new Error(`${lever} needs a third reader: ${second ? "the two understood it in different ways" : "only one found it"}`);
    else if (second) changes.push({ lever, ...valuesOf(verdict), found: "by both", same: false, rows });
    else if (verdict.supported) changes.push({ lever, ...valuesOf(first!), found: "by one, a third agrees", same: false, rows });
    else dropped.push({ row: first!, reason: verdict.reason });
  }
  return { changes, dropped };
}

function onlyRow(rows: readonly Row[], lever: string): Row | undefined {
  const mine = rows.filter((row) => row.lever === lever);
  if (mine.length > 1) throw new Error(`one reader has ${mine.length} rows for ${lever}`);
  return mine[0];
}

const valuesOf = ({ low, middle, high }: Read): Read => ({ low, middle, high });
const sameValues = (a: Read, b: Read): boolean => a.low === b.low && a.middle === b.middle && a.high === b.high;
type Numbers = { readonly low: number; readonly middle: number; readonly high: number };
const inNumbers = (values: Read): values is Numbers => [values.low, values.middle, values.high].every((value) => typeof value === "number");
/** Two rows can be joined by the rule if both are numbers, or if they say the same. */
const alike = (a: Read, b: Read): boolean => sameValues(a, b) || (inNumbers(a) && inNumbers(b));

/** Where they differ: the lower low, the higher high, and the average of the middles. */
function between(a: Read, b: Read): Read {
  if (sameValues(a, b) || !inNumbers(a) || !inNumbers(b)) return valuesOf(a);
  return { low: Math.min(a.low, b.low), middle: (a.middle + b.middle) / 2, high: Math.max(a.high, b.high) };
}
