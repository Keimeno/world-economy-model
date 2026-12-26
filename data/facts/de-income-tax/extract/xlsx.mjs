// Reads the sheets of an xlsx file: a zip archive with XML in it. Needs `unzip`, which every Mac and Linux has.
import { execFileSync } from "node:child_process";

const part = (file, path) => execFileSync("unzip", ["-p", file, path], { encoding: "utf8", maxBuffer: 1 << 29 });
const plain = (xml) => xml.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))
  .replace(/&amp;/g, "&");
const words = (xml) => plain([...xml.matchAll(/<t(?: [^>]*)?>([\s\S]*?)<\/t>/g)].map((m) => m[1]).join("")).replace(/\s+/g, " ").trim();
const attribute = (tag, name) => new RegExp(`${name}="([^"]*)"`).exec(tag)?.[1];
const column = (cell) => [...cell.replace(/\d/g, "")].reduce((n, letter) => n * 26 + letter.charCodeAt(0) - 64, 0) - 1;

/** Rows of one sheet, each a list of texts. */
export function sheet(file, name) {
  const shared = [...part(file, "xl/sharedStrings.xml").matchAll(/<si>([\s\S]*?)<\/si>/g)].map((m) => words(m[1]));
  const tag = part(file, "xl/workbook.xml").match(/<sheet [^>]*>/g).find((s) => plain(attribute(s, "name")) === name);
  if (!tag) throw new Error(`${file} has no sheet ${name}`);
  const id = attribute(tag, "r:id"), link = part(file, "xl/_rels/workbook.xml.rels").match(/<Relationship [^>]*>/g).find((r) => attribute(r, "Id") === id);
  const xml = part(file, `xl/${attribute(link, "Target").replace(/^\/?(xl\/)?/, "")}`);
  return [...xml.matchAll(/<row [^>]*?(?:\/>|>([\s\S]*?)<\/row>)/g)].map(([, row = ""]) => {
    const cells = [];
    for (const [, tags, inside = ""] of row.matchAll(/<c ([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      const value = /<v[^>]*>([\s\S]*?)<\/v>/.exec(inside)?.[1], type = attribute(tags, "t");
      cells[column(attribute(tags, "r"))] = type === "s" ? shared[+value] : type === "inlineStr" ? words(inside) : plain(value ?? "");
    }
    return Array.from(cells, (cell) => cell ?? "");
  });
}
