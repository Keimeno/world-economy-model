// Reads official sources and compares our entries with them. No packages needed (PDFs: macOS only, tools/pdftext.js).
//   node tools/source.mjs find <url> <words or /regex/> [how many]     passages around each hit, with the page
//   node tools/source.mjs page <url> <page>                            text of one page (web pages: part 1, 2, 3 ...)
//   node tools/source.mjs picture <url> <page>                         page as a picture, for tables that are not in the text
//   node tools/source.mjs compare <event.md or rates.csv> ...          is every number in the source it names?
// Each source is fetched once and kept in data/raw/sources/. A site that refuses automated readers is not asked again.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { join, dirname, resolve, relative } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { load } from "./timeline.mjs";
import { readCsv } from "./notes.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), ".."), KEEP = join(ROOT, "data/raw/sources");
const base = (url) => join(KEEP, createHash("sha256").update(url).digest("hex").slice(0, 16));
const NAMED = { nbsp: " ", amp: "&", lt: "<", gt: ">", quot: '"', auml: "ä", ouml: "ö", uuml: "ü", Auml: "Ä", Ouml: "Ö", Uuml: "Ü", szlig: "ß", sect: "§", euro: "€", ndash: "–", shy: "" };
const plain = (html) => html.replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d)).replace(/&(\w+);/g, (m, n) => NAMED[n] ?? m);

/** Pages of a source as text: [{ page, text }]. Throws with the reason if it cannot be read. */
export async function pages(url) {
  mkdirSync(KEEP, { recursive: true });
  const b = base(url), no = `${b}.refused`, txt = `${b}.json`;
  if (existsSync(no)) throw new Error(`cannot be read (${readFileSync(no, "utf8")}); use another official source`);
  if (existsSync(txt)) return JSON.parse(readFileSync(txt, "utf8")).pages;
  let res;
  try { res = await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(60_000), headers: { "User-Agent": "Mozilla/5.0 (research, source check)" } }); } catch (e) { throw new Error(`no answer (${e.cause?.code ?? e.name}); try once more later`); }
  if (!res.ok) { if ([401, 403, 404, 410, 429, 451].includes(res.status)) writeFileSync(no, `status ${res.status}`); throw new Error(`cannot be read (status ${res.status}); use another official source`); }
  const body = Buffer.from(await res.arrayBuffer());
  let out;
  if (body.subarray(0, 5).toString() === "%PDF-") {
    writeFileSync(`${b}.pdf`, body);
    const text = execFileSync("osascript", ["-l", "JavaScript", join(ROOT, "tools/pdftext.js"), `${b}.pdf`, "1", "3000"], { encoding: "utf8", maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "ignore"] }).split(/\n----- page (\d+) -----\n/);
    out = Array.from({ length: (text.length - 1) / 2 }, (_, i) => ({ page: +text[2 * i + 1], text: text[2 * i + 2] }));
  } else {
    const type = /charset=([\w-]+)/i.exec(res.headers.get("content-type") ?? "")?.[1] ?? /charset=["']?([\w-]+)/i.exec(body.subarray(0, 3000).toString("latin1"))?.[1] ?? "utf-8";
    const text = plain(new TextDecoder(type).decode(body)).replace(/\s+/g, " ");
    out = Array.from({ length: Math.ceil(text.length / 6000) }, (_, i) => ({ page: i + 1, text: text.slice(i * 6000, (i + 1) * 6000 + 200) }));
  }
  const all = out.map((p) => p.text).join(" ");
  // Sites that answer an address they do not know with a friendly page or their front page instead of an error
  if ((all.length < 9000 && /^\s*404\b|页面不存在|您访问的页面不存在/.test(all)) || (/npc\.gov\.cn\/./.test(url) && /^\s*中国人大网/.test(all))) { writeFileSync(no, "the page does not exist there"); throw new Error("cannot be read (the page does not exist there); use another official source"); }
  if (all.length < 4000 && /vorübergehend nicht erreichbar|temporarily unavailable|Wartungsarbeiten/i.test(all)) throw new Error("the site is down for maintenance; try again later or use another source");
  out = out.map((p) => ({ page: p.page, text: p.text.replace(/\u00ad/g, "").replace(/([a-zäöüß])-\s*\n\s*(?=[a-zäöüß])/g, "$1") }));
  writeFileSync(txt, JSON.stringify({ url, read: new Date().toISOString().slice(0, 10), pages: out }));
  return out;
}

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** The same comparison for rows of legal rates: is the value on the page the row links to? */
export async function compareRates(file) {
  const out = { found: 0, open: [], unread: [] }, texts = new Map();
  for (const r of readCsv(readFileSync(file, "utf8"))) {
    if (!texts.has(r.url)) try { texts.set(r.url, (await pages(r.url)).map((p) => p.text).join(" ").replace(/\s+/g, " ")); } catch (e) { texts.set(r.url, null); out.unread.push(`${r.url}: ${e.message}`); }
    const t = texts.get(r.url), at = `${r.lever} ${r.place} ${r.starts} ${r.value}`;
    if (t === null || r.value === "none") continue;
    if (r.value.replace(/ DM$/, "").split(" to ").every((v) => occurs(v, r.unit, t))) out.found += 1; else out.open.push(at);
  }
  return out;
}
const HAN = "零一二三四五六七八九";
/** A whole number in Chinese numerals: 3500 is 三千五百, 105 is 一百零五. */
function chinese(n) {
  if (n < 10) return HAN[n];
  for (const [size, sign] of [[1e8, "亿"], [1e4, "万"], [1000, "千"], [100, "百"], [10, "十"]]) if (n >= size) { const rest = n % size; return chinese(Math.floor(n / size)) + sign + (rest ? (rest < size / 10 ? "零" : "") + chinese(rest) : ""); }
}
/** Ways a Chinese text may write a number: 0.2 as 20% or 百分之二十, 3500 as 三千五百, 1.5 million as 150万, 850 billion as 8500亿 or 0.85万亿. */
function spellingsChinese(value, unit) {
  const n = Math.abs(Number(String(value).replace(/ [A-Z]{3}$/, ""))), out = new Set(), near = (x) => +x.toFixed(6), amount = /billion/.test(unit) ? n * 1e9 : /million/.test(unit) ? n * 1e6 : n;
  const words = (x) => { const [a, b] = String(near(x)).split("."); if (+a > 1e13) return []; const w = chinese(+a) + (b ? `点${[...b].map((d) => HAN[d]).join("")}` : ""); return [w, w.replace(/^一十/, "十"), w.replace(/二(?=[千万亿])/g, "两")]; };
  const add = (x, end = "") => { out.add(`${near(x)}${end}`); for (const w of words(x)) out.add(w + end); };
  if (/share/.test(unit)) { for (const w of words(n * 100)) out.add(`百分之${w}`); for (const w of words(n * 1000)) out.add(`千分之${w}`); add(n * 10, "成"); return [...out]; }
  add(amount);
  if (amount >= 1e4) add(amount / 1e4, "万");
  if (amount >= 1e8) add(amount / 1e8, "亿");
  if (amount >= 1e12) add(amount / 1e12, "万亿");
  return [...out];
}
/** All ways a German or English text may write a number: 13725, 13 725, 13.725, 13,725, and 0.19 as 19. */
function spellings(value, unit) {
  value = String(value).replace(/ [A-Z]{3}$/, ""); // "250000 USD" stands as $250,000 in the source
  const out = new Set(), n = Math.abs(Number(value)), add = (x) => {
    for (const d of [0, 1, 2, 3, 4, 5]) { const t = x.toFixed(d); if (Math.abs(+t - x) > 1e-9) continue; const [a, b] = t.split("."); for (const sep of ["", " ", ".", ","]) for (const dot of b ? [",", "."] : [""]) if (!b || sep !== dot) out.add(a.replace(/\B(?=(\d{3})+$)/g, sep) + (b ? dot + b : "")); }
  };
  add(n);
  if (/share/.test(unit)) add(+(n * 100).toFixed(6));
  if (/billion/.test(unit)) add(+(n * 1000).toFixed(6));
  if (/billion/.test(unit)) add(Math.round(n * 1e9));
  if (/thousand/.test(unit)) add(Math.round(n * 1000));
  if (/megawatt hour/.test(unit)) { add(+(n / 10).toFixed(6)); add(+(n / 1000).toFixed(6)); } // cents or whole units of the currency per kilowatt hour
  if (/million/.test(unit)) { add(+(n / 1000).toFixed(6)); add(+(n * 1e6).toFixed(0)); }
  if (n >= 1e6) add(n / 1e6);
  if (n >= 1e9) add(n / 1e9);
  return [...out];
}

export const occurs = (v, unit, t) => {
  const stands = (f, digit) => new RegExp(`(^|[^${digit}.,]|[^${digit}][.,])${escape(f)}(?![${digit}]|[.,][${digit}])`).test(t);
  if (spellings(v, unit).some((f) => stands(f, "\\d"))) return true;
  if (!/[\u4e00-\u9fff]{4}/.test(t)) return false;
  t = t.normalize("NFKC").replace(/(\d),(?=\d{3})/g, "$1").replace(/〇/g, "零").replace(/(\d)\s+(?=[万亿千百])/g, "$1");
  return spellings(v, unit).some((f) => stands(f, "\\d")) || spellingsChinese(v, unit).some((f) => stands(f, `\\d${HAN}十百千万亿点两`));
};

export async function compare(event) {
  const texts = new Map(), out = { found: 0, open: [], unread: [] };
  for (const s of event.sources) {
    try {
      const t = s.read === "note" ? event.research.map((n) => { const d = join(ROOT, "research"); const f = readdirSync(d, { withFileTypes: true }).filter((x) => x.isDirectory()).map((x) => join(d, x.name, `${n}.md`)).find(existsSync); return f ? readFileSync(f, "utf8") : ""; }).join(" ") : (await pages(s.url)).map((p) => p.text).join(" ");
      if (t.replace(/\(no text on this page\)/g, "").trim().length < 200) throw new Error("has no text, probably scanned: read it with `picture`");
      texts.set(s.key, t.replace(/\s+/g, " ").replace(/(\d), (\d\d)(?!\d)/g, "$1,$2 $1, $2")); // "17, 90" is a misprint for 17,90
    } catch (e) { out.unread.push(`${s.key}: ${e.message}`); }
  }
  const rows = [...event.changes.flatMap((r) => ["from", "to"].map((c) => [`change of ${r.lever}`, c, r])), ...event.expected.flatMap((r) => ["without", "with", "change"].map((c) => [`${r.who}: ${r.outcome} ${r.for}`, c, r]))];
  for (const [name, col, r] of rows) {
    if (!r[col] || r[col] === "none" || /yes or no/.test(r.unit)) continue;
    const t = r.source.split(/,\s*/).map((k) => texts.get(k) ?? "").join(" ");
    for (const v of r[col].replace(/ DM$/, "").split(" to ")) {
      if (occurs(v, r.unit, t)) out.found += 1;
      else if (col === "change" && r.without && r.with) out.found += 1; // our own subtraction, checked by timeline.mjs
      else out.open.push(`${name}, ${col} ${v} [${r.source}]`);
    }
  }
  return out;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const [cmd, a, b, c] = process.argv.slice(2);
  try {
    if (cmd === "find") {
      const re = /^\/.*\/$/.test(b) ? new RegExp(b.slice(1, -1), "gi") : new RegExp(b.trim().split(/\s+/).map(escape).join("\\s+"), "gi");
      const all = await pages(a), hits = all.flatMap((p) => { const t = p.text.replace(/\s+/g, " "); return [...t.matchAll(re)].map((m) => `[page ${p.page}] ...${t.slice(Math.max(0, m.index - 200), m.index + m[0].length + 260)}...`); });
      console.log(`${all.length} pages, ${hits.length} hits${all.every((p) => p.text.trim().length < 40) ? " (no text at all: scanned, use picture)" : ""}`);
      hits.slice(0, Number(c ?? 5)).forEach((h) => console.log(`\n${h}`));
    } else if (cmd === "page") console.log((await pages(a)).find((p) => p.page === Number(b))?.text ?? "no such page");
    else if (cmd === "picture") {
      await pages(a);
      const png = `${base(a)}-${b}.png`;
      if (!existsSync(`${base(a)}.pdf`)) throw new Error("not a PDF");
      execFileSync("osascript", ["-l", "JavaScript", join(ROOT, "tools/pdfpage.js"), `${base(a)}.pdf`, b, png], { stdio: "ignore" });
      console.log(png);
    } else if (cmd === "compare") {
      const given = process.argv.slice(3), print = (head, { open, unread }) => { console.log(head); unread.forEach((x) => console.log(`  source ${x}`)); open.forEach((x) => console.log(`  not found: ${x}`)); };
      for (const f of given.filter((f) => f.endsWith(".csv"))) {
        const r = await compareRates(f);
        print(`${f}: ${r.found} values found on the page they name, ${r.open.length} not found, ${r.unread.length} pages not readable`, r);
      }
      const want = given.filter((f) => !f.endsWith(".csv")).map((f) => relative(join(ROOT, "timeline"), resolve(f)));
      if (given.length && !want.length) process.exit(0);
      const list = load().events.filter((e) => !want.length || want.includes(e.path));
      if (list.length < want.length) console.log(`${want.length - list.length} file(s) not found or without a readable header`);
      for (const e of list) {
        const r = await compare(e);
        print(`${e.id}: ${r.found} numbers found in their source, ${r.open.length} not found, ${r.unread.length} sources not readable`, r);
      }
    } else console.log(readFileSync(fileURLToPath(import.meta.url), "utf8").split("\n").filter((l) => l.startsWith("//")).join("\n"));
  } catch (e) { console.error(e.message); process.exit(1); }
}
