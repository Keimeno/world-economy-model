// The years 2015 to 2025 of the same table as abroad.mjs: the outcomes of the locked test. Load them only after the choice is committed (replays/work/RULES.md).
// node data/facts/de-work/extract/abroad-later.mjs   writes   abroad-2015-2025.csv: thousand persons, one column per year
import { readFileSync } from "node:fs";
import { kept, save, table } from "./read.mjs";

const FROM = 2015, TO = 2025, places = new Set(table("abroad.csv").map((row) => row.place)), ages = new Set(table("abroad.csv").map((row) => row.age));
const [head, ...lines] = readFileSync(await kept("eurostat-lfs", "lfsa_egaps.tsv"), "utf8").trim().split("\n");
const years = head.split("\t").slice(1).map((cell) => Number(cell)), first = years.indexOf(FROM), rows = [];
if (first < 0 || years[first + TO - FROM] !== TO) throw new Error(`the table does not run from ${FROM} to ${TO}: ${years[0]} to ${years.at(-1)}`);
for (const line of lines) {
  const [key, ...cells] = line.split("\t"), [, , sex, code, , place] = key.split(","), age = /^Y(\d\d-\d\d)$/.exec(code)?.[1];
  if (!places.has(place) || !ages.has(age)) continue;
  const values = cells.slice(first, first + TO - FROM + 1).map((cell) => parseFloat(cell)).map((n) => (Number.isNaN(n) ? "" : n));
  if (values.some((n) => n !== "")) rows.push([place, sex === "M" ? "men" : "women", age, ...values]);
}
save("abroad-2015-2025.csv", ["place", "sex", "age", ...Array.from({ length: TO - FROM + 1 }, (_, i) => FROM + i)], rows);
