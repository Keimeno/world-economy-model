// Checks estimates.csv, documents.csv and reform-2026.csv.   node data/facts/de-measures/extract/check.mjs
// Sums of typed tables, limits, printed change against with minus without, known documents, and every German quote of the reform file on the page it names.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { readCsv } from "../../../../tools/notes.mjs";
import { pages } from "../../../../tools/source.mjs";
import { DOCUMENTS } from "./documents.mjs";
import { checkSums } from "./typed.mjs";

const HOME = join(import.meta.dirname, ".."), read = (f) => readCsv(readFileSync(join(HOME, f), "utf8")), wrong = [];
const known = new Set(readCsv(readFileSync(join(HOME, "../../../timeline/levers.csv"), "utf8")).map((l) => l.lever ?? Object.values(l)[0]));
const estimates = read("estimates.csv"), documents = read("documents.csv"), reform = read("reform-2026.csv"), docs = new Set(documents.map((d) => d.doc));
const LIMITS = { "share of pay": [0.1, 0.7], "share of average pay": [0.25, 0.6], "share of GDP": [0, 0.2] };

console.log(`${checkSums()} printed sums of typed tables fit`);
if (new Set(estimates.map((r) => r.id)).size !== estimates.length) wrong.push("an id is used twice");
let both = 0;
for (const r of estimates) {
  if (!docs.has(r.doc)) wrong.push(`${r.id}: unknown document`);
  if (!r.page || !r.year || !r.outcome_unit || (r.with === "" && r.change === "")) wrong.push(`${r.id}: page, year, unit or number missing`);
  for (const k of ["without", "with", "change"]) if (r[k] !== "" && !Number.isFinite(+r[k])) wrong.push(`${r.id}: ${k} is no number`);
  if (/changed together:/.test(r.assumptions) !== (r.lever === "package" && !/whole law|draft|proposals/.test(
    r.measure) && !/draft-ages/.test(r.id))) wrong.push(`${r.id}: several changes need the lever package and the list of levers`);
  if (r.lever !== "package" && /(highest|rate of at most).*(level|floor)|level.*(contribution )?rate (of )?at most/.test(
    r.measure) && !/on top of the other parts/.test(r.measure)) wrong.push(`${r.id}: two limits in one measure, lever ${r.lever}`);
  const limit = LIMITS[r.outcome_unit];
  if (limit) for (const k of ["without",
    "with"]) if (r[k] !== "" && (+r[k] < limit[0] || +r[k] > limit[1])) wrong.push(`${r.id}: ${k} ${r[k]} outside ${limit}`);
  if (limit && Math.abs(+r.change) > 0.1) wrong.push(`${r.id}: change ${r.change} too large for points`);
  if (r.without !== "" && r.with !== "" && r.change !== "") {
    both += 1;
    if (Math.abs(+r.with - +r.without - +r.change) > (limit ? 0.00101 : 0.11)) wrong.push(`${r.id}: ${r.with} - ${r.without} is not ${r.change}`);
  }
}
console.log(`${both} printed changes fit their two values (up to 0.1 points, rounding)`);
if (documents.length !== Object.keys(DOCUMENTS).length) wrong.push("documents.csv is older than documents.mjs");

for (const r of reform) {
  const source = documents.find((d) => d.doc === r.source), words = r.quote.split(/\s+/).length;
  if (!source) { wrong.push(`${r.lever}: unknown source ${r.source}`); continue; }
  if (words > 15) wrong.push(`${r.lever}: quote has ${words} words`);
  const page = (await pages(source.url)).find((p) => p.page === +r.page)?.text.replace(/\s+/g, " ") ?? "";
  if (!page.includes(r.quote)) wrong.push(`${r.lever}: quote not on page ${r.page} of ${r.source}`);
}
const fresh = [...new Set([...estimates, ...reform].map((r) => r.lever))].filter((l) => !known.has(l)).sort();
console.log(`${reform.length} quotes looked up; levers not yet in timeline/levers.csv: ${fresh.join(", ")}`);
if (wrong.length) { console.error(`${wrong.length} wrong:\n${wrong.slice(0, 40).join("\n")}`); process.exit(1); }
console.log(`${estimates.length} rows, ${documents.length} documents, nothing wrong`);
