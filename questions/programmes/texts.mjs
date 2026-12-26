// The seven programmes as the readers saw them, and whether every quote stands on the page it names. Fetches the PDFs once (tools/source.mjs, macOS only).
//   node questions/programmes/texts.mjs write <folder>     one text file for each party, with page numbers
//   node questions/programmes/texts.mjs quotes             looks up every quote of the 14 readings
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { TEXTS } from "../../cases/de/programmes.ts";
import { readTable } from "../../packages/questions/index.ts";
import { pages } from "../../tools/source.mjs";

/** The CDU/CSU file prints bold words twice, one copy on top of the other, so "Wir" comes out as "WWiirr". */
const isDouble = (word) => word.length % 2 === 0 && [...word].every((letter, i) => letter === word[i - (i % 2)]);
const hasLetters = (word) => word.length >= 4 && new Set(word.replace(/[^A-Za-zÄÖÜäöüß]/g, "")).size >= 2;

/** Halves runs of double words. A lone "11" or "1100" may be a real number, so a run needs at least one real word. */
export function repair(text) {
  return text.split("\n").map((line) => {
    const parts = line.split(/(\s+)/), words = parts.flatMap((part, i) => (part.trim() ? [i] : []));
    for (let from = 0; from < words.length;) {
      let to = from;
      while (to < words.length && isDouble(parts[words[to]])) to += 1;
      const run = words.slice(from, to);
      if (run.some((i) => hasLetters(parts[i]))) for (const i of run) parts[i] = [...parts[i]].filter((_, k) => k % 2 === 0).join("");
      from = Math.max(to, from + 1);
    }
    return parts.join("");
  }).join("\n");
}

async function textOf(party) {
  const read = await pages(TEXTS[party].url);
  return read.map(({ page, text }) => ({ page, text: party === "cdu-csu" ? repair(text) : text }));
}

const bare = (text) => text.toLowerCase().replace(/[^a-zäöüß0-9]/g, "");
/** A quote may leave something out in the middle and may run on to the next page. */
export function standsOn(texts, page, quote) {
  const parts = quote.split(/\s*(?:\.\.\.|…)\s*/).map(bare).filter(Boolean), at = (n) => bare(texts.find((x) => x.page === n)?.text ?? "");
  return parts.every((part) => (at(page) + at(page + 1)).includes(part));
}

if (import.meta.main) {
  const [task, folder] = process.argv.slice(2), parties = Object.keys(TEXTS);
  const texts = new Map(await Promise.all(parties.map(async (party) => [party, await textOf(party)])));
  if (task === "write" && folder) {
    mkdirSync(folder, { recursive: true });
    const asPages = (read) => read.map(({ page, text }) => `\n===== page ${page} =====\n${text.trim()}\n`).join("");
    for (const [party, read] of texts) writeFileSync(join(folder, `${party}.txt`), asPages(read));
  } else if (task === "quotes") {
    let all = 0;
    const lost = [];
    for (const party of parties) for (const file of [`${party}-1`, `${party}-2`, `${party}-1-others`, `${party}-2-others`]) {
      for (const { lever, what, page, quote } of readTable(readFileSync(new URL(`readings/${file}.csv`, import.meta.url), "utf8"))) {
        all += 1;
        if (!standsOn(texts.get(party), Number(page), quote)) lost.push(`${file}: ${lever ?? what}, page ${page}: ${quote}`);
      }
    }
    console.log(`${all} quotes, ${all - lost.length} on the page they name${lost.map((line) => `\n  not there: ${line}`).join("")}`);
  } else console.log("write <folder>, or quotes");
}
