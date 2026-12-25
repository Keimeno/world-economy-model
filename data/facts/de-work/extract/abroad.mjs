// Employees by sex and age in other countries, for choosing the rule without looking at Germany's own future.
// node data/facts/de-work/extract/abroad.mjs   writes   abroad.csv: thousand persons, one column per year, ends in 2014 on purpose
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { FOLDER, kept, save } from "./read.mjs";

const FROM = 1983, TO = 2014, AGES = /^Y(\d\d-\d\d)$/,
  FIVE = new Set(["15-19", "20-24", "25-29", "30-34", "35-39", "40-44", "45-49", "50-54", "55-59", "60-64"]);
const [, ...lines] = readFileSync(await kept("eurostat-lfs", "lfsa_egaps.tsv"), "utf8").trim().split("\n");
const rows = [];
for (const line of lines) {
  const [key, ...cells] = line.split("\t"), [, , sex, code, , place] = key.split(","), age = AGES.exec(code)?.[1];
  if (!FIVE.has(age) || place === "DE" || !existsSync(join(FOLDER, `../people/${place}.json`))) continue;
  const values = cells.slice(0, TO - FROM + 1).map((cell) => parseFloat(cell)).map((n) => (Number.isNaN(n) ? "" : n));
  if (values.some((n) => n !== "")) rows.push([place, sex === "M" ? "men" : "women", age, ...values]);
}
save("abroad.csv", ["place", "sex", "age", ...Array.from({ length: TO - FROM + 1 }, (_, i) => FROM + i)], rows);
