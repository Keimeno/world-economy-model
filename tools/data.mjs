// Official figures: fetched by script, kept as dated copies, read into one local database. No packages needed.
//   node tools/data.mjs fetch [eurostat/demo_r_gind3]     saves a new copy only if the content has changed
//   node tools/data.mjs build                             reads the newest copies into data/model.db
//   node tools/data.mjs check                             do the figures add up, do districts sum to the country, where are gaps
//   node tools/data.mjs show DE-16054 population          one place, one measure, all years
// A table is described once in data/sources/<office>/<table>.json. data/copies.csv lists every copy and belongs in git; the copies do not.
import { readdirSync, readFileSync, writeFileSync, existsSync, mkdirSync, rmSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createHash } from "node:crypto";
import { gunzipSync, gzipSync } from "node:zlib";
import { DatabaseSync } from "node:sqlite";
import { csv, readCsv } from "./notes.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), ".."), DATA = join(ROOT, "data"), DB = join(DATA, "model.db"), LIST = join(DATA, "copies.csv");
const HEAD = ["table", "copied", "checked", "sha256", "bytes", "path"];
const copies = () => (existsSync(LIST) ? readCsv(readFileSync(LIST, "utf8")) : []);
const save = (rows) => writeFileSync(LIST, csv([HEAD, ...rows.sort((a, b) => a.table.localeCompare(b.table) || a.copied.localeCompare(b.copied)).map((r) => HEAD.map((h) => r[h]))]));
const recipes = () => readdirSync(join(DATA, "sources"), { withFileTypes: true }).filter((d) => d.isDirectory()).flatMap((d) => readdirSync(join(DATA, "sources", d.name)).filter((f) => f.endsWith(".json")).map((f) => ({ id: `${d.name}/${f.slice(0, -5)}`, ...JSON.parse(readFileSync(join(DATA, "sources", d.name, f), "utf8")) })));
const hash = (b) => createHash("sha256").update(b).digest("hex");
const placeFiles = () => readdirSync(join(ROOT, "timeline/places")).filter((f) => f.endsWith(".csv") && !f.endsWith("-changes.csv"));
const mergers = () => readdirSync(join(ROOT, "timeline/places")).filter((f) => f.endsWith("-changes.csv")).flatMap((f) => readCsv(readFileSync(join(ROOT, "timeline/places", f), "utf8"))).filter((c) => c.what === "merged into");
const places = () => placeFiles().flatMap((f) => readCsv(readFileSync(join(ROOT, "timeline/places", f), "utf8")));

async function fetchTable(r) {
  const res = await fetch(r.url, { signal: AbortSignal.timeout(120_000) });
  if (!res.ok) throw new Error(`${r.id}: the server answered ${res.status}`);
  let body = Buffer.from(await res.arrayBuffer());
  if (body[0] === 0x1f && body[1] === 0x8b) body = gunzipSync(body);
  if (body.length < 100 || body.subarray(0, 200).toString().trimStart().startsWith("<")) throw new Error(`${r.id}: got no table`);
  const all = copies(), today = new Date().toISOString().slice(0, 10), sha256 = hash(body), latest = all.filter((c) => c.table === r.id).at(-1);
  if (latest?.sha256 === sha256) { latest.checked = today; save(all); return `${r.id}: unchanged since ${latest.copied}`; }
  const path = `raw/${r.id}/${today}${latest?.copied === today ? `-${sha256.slice(0, 6)}` : ""}.gz`;
  mkdirSync(dirname(join(DATA, path)), { recursive: true });
  writeFileSync(join(DATA, path), gzipSync(body, { level: 9 }));
  save([...all, { table: r.id, copied: today, checked: today, sha256, bytes: statSync(join(DATA, path)).size, path }]);
  return `${r.id}: new copy ${path}`;
}

/** Every reader turns a table into rows of { code, measure, detail, year, value, flag }; detail is the age, sex or industry. A new office needs a new reader, nothing else. */
export const READERS = {
  *"eurostat-tsv"(text, r) {
    const [head, ...lines] = text.split("\n"), [keys, ...years] = head.split("\t"), cols = keys.split("\\")[0].split(","), geo = cols.indexOf("geo");
    const want = r.measures.map((m) => ({ ...m, tests: Object.entries(m.where).map(([c, w]) => { const i = cols.indexOf(c), not = typeof w === "string" && w[0] === "!", set = new Set([].concat(not ? w.slice(1).split(",") : w)); if (i < 0) throw new Error(`${r.id}: no column "${c}"`); return (k) => set.has(k[i]) !== not; }), at: (m.split ?? []).map((c) => cols.indexOf(c)) }));
    const instead = Object.fromEntries(Object.entries(r.better_code ?? {}).map(([to, b]) => [b.code, to]));
    for (const line of lines) {
      const [key, ...cells] = line.split("\t"), k = key.split(","), m = want.find((x) => x.tests.every((t) => t(k)));
      if (!m) continue;
      const code = instead[k[geo]] ?? k[geo], plain = r.better_code?.[k[geo]], detail = m.at.map((i) => k[i]).join(" ");
      for (let i = 0; i < cells.length; i += 1) {
        const [value, flag = ""] = cells[i].trim().split(" ");
        if (plain && Number(years[i]) < plain.plain_from) continue;
        if (value && value !== ":") yield { code, weak: Boolean(plain), measure: m.name, detail, year: Number(years[i]), value: Number(value), flag };
      }
    }
  },
};

function build() {
  rmSync(DB, { force: true });
  const db = new DatabaseSync(DB), known = places(), byCode = new Map(), skipped = new Map();
  for (const p of known) p.eurostat.split(" ").filter(Boolean).forEach((c, i, a) => byCode.set(c, { code: p.code, old: i < a.length - 1 }));
  const mine = new Set(placeFiles().map((f) => f.slice(0, 2)).filter((c) => /^[A-Z]{2}$/.test(c)));
  db.exec("create table figures (place text, measure text, detail text, year int, value real, unit text, flag text, borders text, source text, copy text, primary key (place, measure, detail, year, source)) without rowid");
  const put = db.prepare("insert into figures values (?,?,?,?,?,?,?,?,?,?)"), out = [];
  db.exec("begin");
  for (const r of recipes()) {
    const c = copies().filter((x) => x.table === r.id).at(-1);
    if (!c) { out.push(`${r.id}: no copy yet, run fetch`); continue; }
    const body = gunzipSync(readFileSync(join(DATA, c.path)));
    if (hash(body) !== c.sha256) throw new Error(`${c.path} was changed after it was saved`);
    const rows = new Map(), unit = Object.fromEntries(r.measures.map((m) => [m.name, m.unit])), lost = new Set(), skip = r.skip_codes && new RegExp(r.skip_codes);
    for (const x of READERS[r.reader](body.toString(), r)) {
      const p = byCode.get(x.code), land = x.code.slice(0, 2);
      if (!p) { if (mine.has(land) && skip?.test(x.code)) continue; if (mine.has(land)) lost.add(x.code); else skipped.set(land, (skipped.get(land) ?? 0) + 1); continue; }
      const k = `${p.code}|${x.measure}|${x.detail}|${x.year}`; // where a district has an old and a new code, the new one wins
      if (!rows.has(k) || !(p.old || x.weak)) rows.set(k, { ...x, place: p.code, borders: p.old ? "old" : "" });
    }
    // Offices calculate a successor back into the past. Then a dissolved district is already inside it and must not be counted twice.
    const twoCodes = new Set(known.filter((p) => p.eurostat.includes(" ")).map((p) => p.code));
    for (const m of mergers()) if (twoCodes.has(m.new)) for (const x of rows.values()) if (x.place === m.old && rows.get(`${m.new}|${x.measure}|${x.detail}|${x.year}`)?.borders === "") x.borders = `inside ${m.new}`;
    for (const x of rows.values()) put.run(x.place, x.measure, x.detail, x.year, x.value, unit[x.measure], x.flag, x.borders, r.id, c.copied);
    out.push(`${r.id}, copy of ${c.copied}: ${rows.size} figures${lost.size ? `; no place for the codes ${[...lost].join(", ")}` : ""}`);
  }
  db.exec("commit");
  if (skipped.size) out.push(`left out, no place list yet: ${skipped.size} countries`);
  return out;
}

/** Bookkeeping: births - deaths + migration = change; states and districts sum to the country (within rounding, 0.1%). */
export function check() {
  const db = new DatabaseSync(DB, { readOnly: true }), out = [], bad = [], all = places();
  db.exec("create temp table p (code text primary key, land text, level text)");
  const add = db.prepare("insert into p values (?,?,?)");
  for (const f of placeFiles().filter((f) => f !== "world.csv")) for (const p of readCsv(readFileSync(join(ROOT, "timeline/places", f), "utf8"))) add.run(p.code, f.slice(0, -4), p.level);
  const lands = placeFiles().map((f) => f.slice(0, -4)).filter((c) => c !== "world"), now = (land, l) => all.filter((p) => p.code.startsWith(land) && p.level === l && !p.to).length;
  const sums = db.prepare("select f.detail, f.year, sum(case when p.level = 'country' then value end) as whole, sum(case when p.level = ?1 then value end) as parts, count(case when p.level = ?1 then 1 end) as n from figures f join p on p.code = f.place where p.land = ?2 and measure = ?3 and source = ?4 and borders not like 'inside%' group by f.detail, f.year having whole is not null and n > 0");
  for (const r of recipes()) {
    if (r.adds_up) {
      const { total, parts } = r.adds_up, get = parts.map((p) => p.replace("-", "")), sign = parts.map((p) => (p.startsWith("-") ? -1 : 1));
      const rows = db.prepare(`select t.place, t.year, t.value - (${get.map((_, i) => `${sign[i]} * p${i}.value`).join(" + ")}) as gap from figures t ${get.map((g, i) => `join figures p${i} on p${i}.place = t.place and p${i}.year = t.year and p${i}.measure = '${g}' and p${i}.source = t.source and p${i}.borders = t.borders`).join(" ")} where t.measure = '${total}' and t.source = ?`).all(r.id), off = rows.filter((x) => Math.abs(x.gap) > 0.5);
      out.push(`${r.id}: ${total} = ${parts.join(" + ").replace("+ -", "- ")}: right in ${rows.length - off.length} of ${rows.length} cases`);
      off.slice(0, 5).forEach((x) => bad.push(`${x.place} ${x.year}: off by ${x.gap}`));
    }
    for (const m of r.measures.filter((m) => m.adds)) for (const land of lands) for (const l of ["region", "district"]) {
      const rows = sums.all(l, land, m.name, r.id).filter((x) => !m.adds_not?.some((d) => x.detail.split(" ").includes(d)));
      if (!rows.length) continue;
      const full = rows.filter((x) => x.n >= now(land, l)), wrong = full.filter((x) => Math.abs(x.whole - x.parts) > Math.max(0.5, Math.abs(x.whole) * 0.001)), years = full.map((x) => x.year);
      out.push(`${land} ${m.name}: ${now(land, l)} ${l}s sum to the country in ${full.length - wrong.length} of ${full.length} complete cases${years.length ? `, ${Math.min(...years)} to ${Math.max(...years)}` : ""}${rows.length > full.length ? `; ${rows.length - full.length} cases lack some ${l}s` : ""}`);
      const worst = wrong.sort((x, y) => Math.abs(y.parts / y.whole - 1) - Math.abs(x.parts / x.whole - 1))[0];
      if (worst) bad.push(`${land} ${m.name} by ${l}, largest gap: ${worst.detail} ${worst.year}, parts ${+worst.parts.toFixed(1)}, country ${worst.whole} (${(100 * (worst.parts / worst.whole - 1)).toFixed(2)}%)`);
    }
  }
  return { out, bad };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const [cmd, a, b] = process.argv.slice(2);
  try {
    if (cmd === "fetch") {
      const queue = recipes().filter((r) => !a || r.id === a);
      await Promise.all([1, 2, 3, 4].map(async () => { for (let r; (r = queue.shift()); ) try { console.log(await fetchTable(r)); } catch (e) { console.log(`${r.id}: ${e.message}`); process.exitCode = 1; } }));
    }
    else if (cmd === "build") build().forEach((x) => console.log(x));
    else if (cmd === "check") { const { out, bad } = check(); [...out, ...bad.map((x) => `  ${x}`)].forEach((x) => console.log(x)); }
    else if (cmd === "show") for (const x of new DatabaseSync(DB, { readOnly: true }).prepare("select * from figures where place = ? and measure = ? order by source, detail, year").all(a, b)) console.log(`${x.year}  ${x.detail}${String(x.value).padStart(12)} ${x.unit}${x.flag ? `  flag ${x.flag}` : ""}${x.borders ? "  old borders" : ""}`);
    else console.log(readFileSync(fileURLToPath(import.meta.url), "utf8").split("\n").filter((l) => l.startsWith("//")).join("\n"));
  } catch (e) { console.error(e.message); process.exit(1); }
}
