// Shared tools of the scripts in this folder: fetch a table once, read an Excel file, read words of a PDF page with their place, collect rows. macOS only.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { readCsv } from "../../../../tools/notes.mjs";
import { pages } from "../../../../tools/source.mjs";

const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = join(HERE, "../../../..");
/** Excel files and service answers are kept here; PDFs and web pages by tools/source.mjs. */
const RAW = process.argv[2] ?? join(tmpdir(), "de-coverage");
export const OUT = join(HERE, "..");
export const SEXES = ["both", "men", "women"];

const documents = Object.fromEntries(readCsv(readFileSync(join(OUT, "documents/coverage.csv"), "utf8")).map((d) => [d.doc, d]));
const units = Object.fromEntries(readCsv(readFileSync(join(OUT, "names.csv"), "utf8")).map((n) => [n.figure, n.unit]));
export const rows = [], problems = [];

/** One figure. `variant` is age/sex/kind, always in this order. */
export function add(doc, figure, variant, about, value, page, note = "", place = "DE") {
  if (!documents[doc]) throw new Error(`no document ${doc}`);
  if (!Number.isFinite(value)) throw new Error(`${doc} ${figure} ${variant} ${about}: "${value}" is no number`);
  if (variant.split("/").length !== 3) throw new Error(`${variant} is not age/sex/kind`);
  rows.push({ doc, figure, place, variant, about: String(about), value: Number(value.toFixed(6)), unit: units[figure], page: String(page), note });
}
export const expect = (what, found, wanted, slack = 0) => {
  if (!(Math.abs(found - wanted) <= slack)) problems.push(`${what}: ${found}, but expected ${wanted}`);
};

/** German numbers: 1.234.567 and 8,5. */
export const german = (text) => Number(text.replaceAll(".", "").replace(",", "."));
export const inThousands = (value) => Math.round(value * 1000);

export async function text(doc, page) {
  const found = (await pages(documents[doc].url)).find((p) => p.page === page);
  if (!found) throw new Error(`${doc} has no page ${page}`);
  return found.text;
}

export async function file(doc) {
  mkdirSync(RAW, { recursive: true });
  const { url } = documents[doc], path = join(RAW, `${doc}${/xlsx/.test(url) ? ".xlsx" : ".tsv"}`);
  if (existsSync(path)) return path;
  const answer = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (research, source check)" }, signal: AbortSignal.timeout(60_000) });
  if (!answer.ok) throw new Error(`${doc}: status ${answer.status}`);
  writeFileSync(path, Buffer.from(await answer.arrayBuffer()));
  return path;
}

/** Words of a page as { left, right, height, word }. */
export async function words(doc, page) {
  await pages(documents[doc].url);
  const pdf = join(ROOT, "data/raw/sources", `${createHash("sha256").update(documents[doc].url).digest("hex").slice(0, 16)}.pdf`);
  const script = join(ROOT, "data/facts/de-pensions/extract/rvb-2017-2019.words.js");
  const out = execFileSync("osascript", ["-l", "JavaScript", script, pdf, String(page)], { encoding: "utf8", maxBuffer: 1 << 26 });
  return out.trim().split("\n").map((line) => line.split("\t")).map(([, left, right, height, word]) => ({ left: +left, right: +right, height: +height, word }));
}

const decode = (s) => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g,
  '"').replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d)).replace(/&amp;/g, "&");
const attribute = (tag, name) => new RegExp(`${name}="([^"]*)"`).exec(tag)?.[1];

/** A sheet of an Excel file as rows by number: sheet(5).B is cell B5. */
export function workbook(path) {
  const part = (name) => execFileSync("unzip", ["-p", path, name], { encoding: "utf8", maxBuffer: 1 << 28 });
  const plain = (xml) => decode([...xml.matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map((t) => t[1]).join(""));
  const shared = [...part("xl/sharedStrings.xml").matchAll(/<si>([\s\S]*?)<\/si>/g)].map((s) => plain(s[1]));
  const targets = new Map([...part("xl/_rels/workbook.xml.rels").matchAll(/<Relationship [^>]*>/g)].map(([tag]) => [attribute(tag, "Id"), attribute(tag,
    "Target")]));
  const sheets = new Map([...part("xl/workbook.xml").matchAll(/<sheet [^>]*>/g)].map(([tag]) => [decode(attribute(tag, "name")), targets.get(attribute(tag,
    "r:id"))]));
  const valueOf = (kind, inner) => {
    if (/t="inlineStr"/.test(kind)) return plain(inner);
    const value = /<v>([\s\S]*?)<\/v>/.exec(inner)?.[1];
    return value === undefined ? undefined : /t="s"/.test(kind) ? shared[+value] : /t="str"/.test(kind) ? decode(value) : +value;
  };
  return (name) => {
    if (!sheets.has(name)) throw new Error(`${path} has no sheet ${name}`);
    const xml = part(`xl/${sheets.get(name).replace(/^\/?(xl\/)?/, "")}`), found = [];
    for (const [, number, cells = ""] of xml.matchAll(/<row [^>]*?r="(\d+)"[^>]*?(?:\/>|>([\s\S]*?)<\/row>)/g)) {
      const row = { row: +number };
      for (const [, column, kind, inner = ""] of cells.matchAll(/<c r="([A-Z]+)\d+"([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) row[column] = valueOf(kind, inner);
      found.push(row);
    }
    return found;
  };
}
