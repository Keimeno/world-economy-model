// What the scripts here share: the kept copies of the office files, and CSV.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { readCsv } from "../../../../tools/notes.mjs";

export const FOLDER = join(dirname(fileURLToPath(import.meta.url)), "..");
const RAW = join(FOLDER, "raw");
const documents = new Map(readCsv(readFileSync(join(FOLDER, "documents.csv"), "utf8")).map((row) => [row.doc, row]));
const checksums = new Map(readCsv(readFileSync(join(FOLDER, "raw.csv"), "utf8")).map((row) => [row.file, row.sha256]));

export const address = (doc) => documents.get(doc).url;

/**
 * The kept copy of an office file, fetched once into raw/. Some addresses always hold the newest issue: raw.csv tells whether it is still the one read
 * here.
 */
export async function kept(doc, name) {
  const file = join(RAW, name);
  if (!existsSync(file)) await fetchTo(file, doc);
  if (createHash("sha256").update(readFileSync(file)).digest("hex") !== checksums.get(name)) console.warn(`${name}: not the file these figures were read from`);
  return file;
}
async function fetchTo(file, doc) {
  const answer = await fetch(address(doc), { headers: { "User-Agent": "Mozilla/5.0 (research, source check)" } });
  if (!answer.ok) throw new Error(`${doc}: status ${answer.status}`);
  mkdirSync(RAW, { recursive: true });
  writeFileSync(file, Buffer.from(await answer.arrayBuffer()));
}

export const table = (name) => readCsv(readFileSync(join(FOLDER, name), "utf8"));
export const save = (name, head, rows) => {
  writeFileSync(join(FOLDER, name), `${[head, ...rows].map((row) => row.join(",")).join("\n")}\n`);
  console.log(`${name}: ${rows.length} rows`);
};
