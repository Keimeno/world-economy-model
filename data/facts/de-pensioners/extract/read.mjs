// Reads tables from the office files: PDF pages with the place of every word, and Excel sheets. No packages needed (PDFs: macOS only).
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { pages } from "../../../../tools/source.mjs";

const HERE = dirname(fileURLToPath(import.meta.url)), RAW = join(HERE, "../raw"), SOURCES = join(HERE, "../../../raw/sources");
const run = (program, args) => execFileSync(program, args, { encoding: "utf8", maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "ignore"] });

/** The kept copy of a PDF. The shared tool fetches it once. */
export async function pdf(url) {
  await pages(url);
  return join(SOURCES, `${createHash("sha256").update(url).digest("hex").slice(0, 16)}.pdf`);
}

/** The kept copy of an Excel file, fetched once into raw/. */
export async function workbook(url, name) {
  const file = join(RAW, name);
  if (!existsSync(file)) {
    const answer = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (research, source check)" } });
    if (!answer.ok) throw new Error(`${url}: status ${answer.status}`);
    mkdirSync(RAW, { recursive: true });
    writeFileSync(file, Buffer.from(await answer.arrayBuffer()));
  }
  return file;
}

/** Rows of a PDF page from top to bottom: cells with their place. Groups of three digits belong to one number. */
export function pdfRows(file, page, tolerance = 3) {
  const words = JSON.parse(run("osascript", ["-l", "JavaScript", join(HERE, "words.js"), file, String(page)]))[page];
  const lines = [];
  for (const word of words.sort((a, b) => b[2] - a[2])) {
    const line = lines.at(-1);
    if (line && Math.abs(line[0][2] - word[2]) < tolerance) line.push(word); else lines.push([word]);
  }
  return lines.map((line) => {
    const cells = [];
    for (const [left, right, , text] of line.sort((a, b) => a[0] - b[0])) {
      const last = cells.at(-1);
      if (last && left - last.right < 5 && /^\d{3}(,\d+)?$/.test(text) && /^\d{1,3}( \d{3})*$/.test(last.text)) Object.assign(last, { right, text: `${last.text} ${text}` });
      else cells.push({ left, right, text });
    }
    return cells;
  });
}

const decode = (text) => text.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
const texts = (xml) => decode([...xml.matchAll(/<t(?: [^>]*)?>([\s\S]*?)<\/t>/g)].map((m) => m[1]).join(""));

/** Rows of an Excel sheet as arrays of text; empty cells are undefined. */
export function sheet(file, name) {
  const part = (path) => run("unzip", ["-p", file, path]);
  const id = new RegExp(`<sheet [^>]*name="${name}"[^>]*r:id="([^"]+)"`).exec(part("xl/workbook.xml"))[1];
  const relation = part("xl/_rels/workbook.xml.rels").match(/<Relationship [^>]*>/g).find((r) => r.includes(`Id="${id}"`));
  const shared = (part("xl/sharedStrings.xml").match(/<si>[\s\S]*?<\/si>/g) ?? []).map(texts);
  const column = (ref) => [...ref.replace(/\d/g, "")].reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0) - 1;
  return part(`xl/${/Target="([^"]+)"/.exec(relation)[1].replace(/^\/?(xl\/)?/, "")}`).match(/<row [\s\S]*?<\/row>/g).map((row) => {
    const cells = [];
    for (const [, attributes, body] of row.matchAll(/<c ([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      const value = /<v>([\s\S]*?)<\/v>/.exec(body ?? "")?.[1];
      cells[column(/r="([A-Z]+)\d+"/.exec(attributes)[1])] = /t="s"/.test(attributes) ? shared[Number(value)] : /t="inlineStr"/.test(attributes) ? texts(body) : value;
    }
    return cells;
  });
}
