// Opens the official figures in data/facts/ that this country uses.
import { readFileSync } from "node:fs";
import { readHistory, type History, type PlaceFile } from "../../blocks/people/history.ts";
import { open, type Ledger } from "../../packages/records/index.ts";

export const FACTS = new URL("../../data/facts/", import.meta.url);

/** `path` as in "de-work/counted.csv". */
export const text = (path: string): string => readFileSync(new URL(path, FACTS), "utf8");

/** Opens a folder of figures when it is first asked for, and keeps it: reading and checking thousands of rows takes longer than most calculations. */
export function kept(folder: string): () => Ledger {
  let ledger: Ledger | undefined;
  return () => (ledger ??= open(new URL(folder, FACTS).pathname));
}

/** Regulations and pension reports, with the day each was published. */
export const openLedger = kept("de-pensions");

/** Population of a place by sex and age, with deaths, births and moves. */
export const readPeople = (place = "DE"): History => readHistory(JSON.parse(text(`people/${place}.json`)) as PlaceFile);

/** Parses one CSV line. Commas inside quotes count as text, doubled quotes stand for one. */
export function parseCsvLine(line: string): string[] {
  const cell = /(?:"((?:[^"]|"")*)"|([^",]*))(,|$)/y, out: string[] = [];
  for (;;) {
    const hit = cell.exec(line);
    if (!hit) throw new Error(`malformed CSV line: ${line}`);
    out.push(hit[1]?.replaceAll('""', '"') ?? hit[2] ?? "");
    if (hit[3] === "") return out;
  }
}

/** Non-empty rows of a CSV file, the header left out. */
export const cells = (csv: string): string[][] =>
  csv.replace(/^\uFEFF/, "").split(/\r?\n/).filter((line) => line.trim() !== "").slice(1).map(parseCsvLine);

/** Rows of a CSV file under `data/facts/`, keyed by the column names in its header. */
export function table(path: string): Readonly<Record<string, string>>[] {
  const lines = text(path).replace(/^\uFEFF/, "").split(/\r?\n/).filter((line) => line.trim() !== "");
  const [head = "", ...rows] = lines, names = parseCsvLine(head);
  return rows.map((line) => {
    const values = parseCsvLine(line);
    return Object.fromEntries(names.map((name, i) => [name, values[i] ?? ""]));
  });
}
