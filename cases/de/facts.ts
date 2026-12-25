// Opens the official figures in data/facts/ that this country uses.
import { readFileSync } from "node:fs";
import { readHistory, type History, type PlaceFile } from "../../blocks/people/history.ts";
import { open, type Ledger } from "../../packages/records/index.ts";

export const FACTS = new URL("../../data/facts/", import.meta.url);

/** `path` as in "de-work/counted.csv". */
export const text = (path: string): string => readFileSync(new URL(path, FACTS), "utf8");

/** Regulations and pension reports, with the day each was published. */
export const openLedger = (): Ledger => open(new URL("de-pensions", FACTS).pathname);

/** Population of a place by sex and age, with deaths, births and moves. */
export const readPeople = (place = "DE"): History => readHistory(JSON.parse(text(`people/${place}.json`)) as PlaceFile);

/** Lines of a CSV file without quoted text, the head left out. */
export const cells = (csv: string): string[][] => csv.trim().split("\n").slice(1).map((line) => line.split(","));

/** The same by the names in the head. Only the columns before any quoted text are right. */
export function table(path: string): Readonly<Record<string, string>>[] {
  const csv = text(path), names = csv.slice(0, csv.indexOf("\n")).split(",");
  return cells(csv).map((line) => Object.fromEntries(names.map((name, i) => [name, line[i] ?? ""])));
}
