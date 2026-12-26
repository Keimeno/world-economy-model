// Is every figure of this folder printed on the page it names? The rows were typed, not read by a script, so this is their second look.
//   node data/facts/de-downturn-2009/extract/check.mjs [folder]     folder: with <doc>.pdf for a source that no longer answers
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { pages } from "../../../../tools/source.mjs";

const HERE = join(import.meta.dirname, ".."), PDF_TEXT = join(HERE, "../../../tools/pdftext.js"), [copies] = process.argv.slice(2);
const cells = (line) => [...line.matchAll(/("(?:[^"]|"")*"|[^,]*)(?:,|$)/g)].map(([, cell]) => cell.replace(/^"|"$/g, ""));
const rows = (file) => {
  const [head, ...lines] = readFileSync(join(HERE, file), "utf8").trim().split("\n").map(cells);
  return lines.map((line) => Object.fromEntries(head.map((name, i) => [name, line[i]])));
};

/** The page of a source, or of a copy on this computer. */
async function pageOf({ doc, url }, page) {
  const copy = copies && join(copies, `${doc}.pdf`);
  if (!copy || !existsSync(copy)) return (await pages(url)).find((one) => one.page === page)?.text;
  return execFileSync("osascript", ["-l", "JavaScript", PDF_TEXT, copy, String(page), String(page)], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
}

/** Ways a German text writes the number, without its sign: the word before it says whether it is a fall. */
function spellings(value, unit) {
  if (unit === "share") return [Math.abs(100 * value).toFixed(1).replace(".", ",")];
  const [whole, part] = Math.abs(value).toString().split("."), full = unit === "thousand persons" ? [`${whole}.000`, `${whole} 000`] : [];
  return [" ", "."].map((gap) => whole.replace(/\B(?=(\d{3})+$)/g, gap) + (part ? `,${part}` : "")).concat(full);
}

const documents = new Map(rows("documents/downturn.csv").map((row) => [row.doc, row])), figures = rows("figures/downturn.csv");
const found = [], missing = [], unread = new Set();
for (const row of figures) {
  const text = await pageOf(documents.get(row.doc), Number(row.page)).catch((error) => void unread.add(`${row.doc}: ${error.message}`));
  if (text === undefined) continue;
  (spellings(Number(row.value), row.unit).some((words) => text.replace(/\s+/g, " ").includes(words)) ? found : missing).push(row);
}
console.log(`${found.length} of ${figures.length} figures stand on their page, ${missing.length} do not`);
for (const row of missing) console.log(`not found: ${Object.values(row).join(", ")}`);
for (const reason of unread) console.log(`not read: ${reason}`);
