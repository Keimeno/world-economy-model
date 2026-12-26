// Writes figures/coverage.csv: who is outside the public pension, who works and draws one, and how long people live. macOS only (it uses the system's PDF
// reader).
//   node data/facts/de-coverage/extract/coverage.mjs [folder for the Excel files and the answer of Eurostat]
// Nothing is written if a check fails: sums over ages and sexes, totals of a second source, and for typed figures the words on the page.
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { lives } from "./lives.mjs";
import { publicService } from "./public-service.mjs";
import { OUT, problems, rows } from "./read.mjs";
import { selfEmployed } from "./self-employed.mjs";
import { typed } from "./typed.mjs";
import { workAndPension } from "./work-and-pension.mjs";

for (const part of [publicService, selfEmployed, workAndPension, lives, typed]) await part();
if (problems.length > 0) {
  console.error(problems.join("\n"));
  process.exit(1);
}
const cell = (x) => (/[",\n]/.test(String(x)) ? `"${String(x).replaceAll('"', '""')}"` : String(x)), columns = ["doc", "figure", "place", "variant", "about",
  "value", "unit", "page", "note"];
rows.sort((a, b) => a.figure.localeCompare(b.figure) || a.doc.localeCompare(b.doc)); // stable, so ages keep their order
writeFileSync(join(OUT, "figures/coverage.csv"), `${[columns.join(), ...rows.map((r) => columns.map((c) => cell(r[c])).join())].join("\n")}\n`);
console.log(`${rows.length} figures`);
