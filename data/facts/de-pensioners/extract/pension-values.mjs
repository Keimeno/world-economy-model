// Pension value of 1 July for West and East, 1992 to 2019, from page 254 of "Rentenversicherung in Zeitreihen", October 2019.
// node data/facts/de-pensioners/extract/pension-values.mjs   writes   pension-values.csv
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { pdf, pdfRows } from "./read.mjs";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "../pension-values.csv");
const URL = "https://www.bmas.de/SharedDocs/Downloads/DE/Rente/Kommission-Verlaesslicher-Generationenvertrag/deutsche-rentenversicherung-rentenversicherung-in-zeitreihen.pdf?__blob=publicationFile&v=1";
const PAGE = 254, MARKS_PER_EURO = 1.95583;
const number = (text) => Number(text.replace(",", "."));

const out = ["date,place,value,unit,page"];
let year = 0, last;
for (const row of pdfRows(await pdf(URL), PAGE)) {
  const cells = row.map((c) => c.text);
  if (/^(19|20)\d\d$/.test(cells[0])) year = Number(cells.shift());
  if (cells[0] === "2") cells.shift(); // footnote mark behind 2002
  if (year < 1992 || cells[0] !== "1.7." || cells.length !== 8) continue;
  const [west, east] = cells.slice(4, 6), rises = cells.slice(1, 3).map(number);
  // "x": no rise, the value of the year before goes on.
  const now = west === "x" ? last : [west, east].map((text) => (year < 2002 ? number(text) / MARKS_PER_EURO : number(text)));
  // The printed rise must fit the printed values. The East's rises before 1997 have a second step in January.
  if (last && west !== "x" && Math.abs(now[0] / last[0] - 1 - rises[0] / 100) > 0.0005) throw new Error(`${year}: ${last[0]} to ${now[0]}, printed rise ${rises[0]}%`);
  last = now;
  ["DE-W", "DE-E"].forEach((place, i) => out.push([`${year}-07-01`, place, now[i].toFixed(4), "euros a month per point", PAGE].join(",")));
}
if (out.length !== 1 + 2 * 28) throw new Error(`${out.length - 1} rows, 56 expected`);
writeFileSync(OUT, `${out.join("\n")}\n`);
console.log(`${out.length - 1} rows`);
