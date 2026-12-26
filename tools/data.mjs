// Official figures: fetched by script, kept as dated copies, read into one local database. No packages needed.
//   node tools/data.mjs fetch [eurostat/demo_r_gind3]     saves a new copy only if the content has changed
//   node tools/data.mjs build                             reads the newest copies into data/model.db
//   node tools/data.mjs check                             do the figures add up, do districts sum to the country, where are gaps
//   node tools/data.mjs jumps                             where a country's population jumps for one year: often two series joined, sometimes a war
//   node tools/data.mjs show DE-16054 population          one place, one measure, all years
// A table is described once in data/sources/<office>/<table>.json. data/copies.csv lists every copy and belongs in git; the copies do not.
import { readdirSync, readFileSync, writeFileSync, existsSync, mkdirSync, rmSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createHash } from "node:crypto";
import { gunzipSync, gzipSync, inflateRawSync } from "node:zlib";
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
  *"eurostat-tsv"(body, r) {
    const [head, ...lines] = body.toString().split("\n"), [keys, ...years] = head.split("\t"), cols = keys.split("\\")[0].split(","), geo = cols.indexOf("geo");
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
  /** World Bank: one indicator, all countries and years. Groups of countries have codes we do not know and drop out. */
  *"worldbank-json"(body, r) {
    const [info, rows] = JSON.parse(body.toString());
    if (info.pages !== 1) throw new Error(`${r.id}: only the first of ${info.pages} pages was fetched`);
    for (const x of rows) if (x.value !== null) yield { code: x.country.id, measure: r.measures[0].name, detail: "", year: Number(x.date), value: x.value, flag: "" };
  },
  *"oecd-csv"(body, r) {
    for (const x of readCsv(body.toString().replace(/^\ufeff/, ""))) {
      const m = r.measures.find((m) => Object.entries(m.where).every(([c, v]) => x[c] === v));
      if (m && x.OBS_VALUE !== "") yield { code: x.TERRITORIAL_LEVEL === "CTRY" ? `country ${x.REF_AREA}` : x.REF_AREA, measure: m.name, detail: "", year: Number(x.TIME_PERIOD), value: Number(x.OBS_VALUE), flag: x.OBS_STATUS === "A" ? "" : x.OBS_STATUS.toLowerCase() };
    }
  },
  /** One row per county, one column per measure and year. */
  *"us-census-csv"(body, r) {
    for (const x of readCsv(new TextDecoder(r.encoding).decode(body))) for (const m of r.measures) for (let y = r.years[0]; y <= r.years[1]; y += 1) {
      const v = x[`${m.columns}${y}`];
      if (v !== undefined && v !== "" && v !== "X") yield { code: `${x.STATE}${x.COUNTY}`, measure: m.name, detail: "", year: y, value: Number(v), flag: "" };
    }
  },
  *"bea-zip"(body, r) {
    const rows = readCsv(new TextDecoder("latin1").decode(unzip(body, r.entry)).replace(/^ "/gm, '"'));
    const years = Object.keys(rows[0]).filter((k) => /^\d{4}$/.test(k));
    for (const x of rows) { const m = r.measures.find((m) => m.line === x.LineCode?.trim()); if (m) for (const y of years) if (/^-?[\d.]+$/.test(x[y])) yield { code: x.GeoFIPS.replace(/\D/g, ""), measure: m.name, detail: "", year: Number(y), value: Number(x[y]), flag: "" }; }
  },
};
/** The one file of a zip whose name contains `part`. */
function unzip(b, part) {
  for (let at = b.lastIndexOf(Buffer.from("PK\x05\x06", "latin1")), i = b.readUInt32LE(at + 16), n = b.readUInt16LE(at + 10); n > 0; n -= 1) {
    const size = b.readUInt32LE(i + 20), name = b.toString("utf8", i + 46, i + 46 + b.readUInt16LE(i + 28)), from = b.readUInt32LE(i + 42);
    if (name.includes(part)) { const start = from + 30 + b.readUInt16LE(from + 26) + b.readUInt16LE(from + 28), raw = b.subarray(start, start + size); return b.readUInt16LE(i + 10) ? inflateRawSync(raw) : raw; }
    i += 46 + b.readUInt16LE(i + 28) + b.readUInt16LE(i + 30) + b.readUInt16LE(i + 32);
  }
  throw new Error(`no file with "${part}" in the zip`);
}
/** Finds our place for the code an office uses: { code, old } or undefined. */
function placeFinder(known) {
  const by = { eurostat: new Map(), iso: new Map(), oecd: new Map(), fips: new Map([["00000", { code: "US" }]]) };
  for (const p of known) {
    (p.eurostat ?? "").split(" ").filter(Boolean).forEach((c, i, a) => by.eurostat.set(c, { code: p.code, old: i < a.length - 1 }));
    if (p.level === "country") { by.iso.set(p.code, { code: p.code }); if (p.oecd) by.oecd.set(`country ${p.oecd}`, { code: p.code }); } else if (p.oecd) by.oecd.set(p.oecd, { code: p.code });
    if (p.code.startsWith("US-")) by.fips.set(p.level === "region" ? `${p.oecd.slice(2)}000` : p.code.slice(3), { code: p.code });
  }
  return (kind, code) => by[kind].get(code);
}

function build() {
  rmSync(DB, { force: true });
  const db = new DatabaseSync(DB), known = places(), find = placeFinder(known), european = new Set(known.filter((p) => p.level === "country" && p.eurostat).map((p) => p.code));
  db.exec("create table figures (place text, measure text, detail text, year int, value real, unit text, flag text, borders text, source text, copy text, primary key (place, measure, detail, year, source)) without rowid");
  const put = db.prepare("insert into figures values (?,?,?,?,?,?,?,?,?,?)"), out = [];
  db.exec("begin");
  for (const r of recipes()) {
    const c = copies().filter((x) => x.table === r.id).at(-1);
    if (!c) { out.push(`${r.id}: no copy yet, run fetch`); continue; }
    const body = gunzipSync(readFileSync(join(DATA, c.path)));
    if (hash(body) !== c.sha256) throw new Error(`${c.path} was changed after it was saved`);
    const rows = new Map(), unit = Object.fromEntries(r.measures.map((m) => [m.name, m.unit])), lost = new Set(), skip = r.skip_codes && new RegExp(r.skip_codes);
    for (const x of READERS[r.reader](body, r)) {
      const p = find(r.place_codes, x.code);
      if (!p) { if (!skip?.test(x.code)) lost.add(x.code); continue; }
      if (r.skip_places === "eurostat" && european.has(p.code.slice(0, 2))) continue;
      const k = `${p.code}|${x.measure}|${x.detail}|${x.year}`; // where a district has an old and a new code, the new one wins
      if (!rows.has(k) || !(p.old || x.weak)) rows.set(k, { ...x, place: p.code, borders: p.old ? "old" : "" });
    }
    // Offices calculate a successor back into the past. Then a dissolved district is already inside it and must not be counted twice.
    const twoCodes = new Set(known.filter((p) => p.eurostat.includes(" ")).map((p) => p.code));
    for (const m of mergers()) if (twoCodes.has(m.new)) for (const x of rows.values()) if (x.place === m.old && rows.get(`${m.new}|${x.measure}|${x.detail}|${x.year}`)?.borders === "") x.borders = `inside ${m.new}`;
    for (const x of rows.values()) put.run(x.place, x.measure, x.detail, x.year, x.value, unit[x.measure], x.flag, x.borders, r.id, c.copied);
    out.push(`${r.id}, copy of ${c.copied}: ${rows.size} figures${lost.size ? `; no place for ${lost.size} codes, such as ${[...lost].slice(0, 6).join(", ")}` : ""}`);
  }
  db.exec("commit");
  db.exec("create index by_measure on figures (measure, source)");
  return out;
}

/** Bookkeeping: births - deaths + migration = change; regions and districts sum to their country (within rounding, 0.1%). */
export function check() {
  const db = new DatabaseSync(DB, { readOnly: true }), out = [], bad = [], now = {};
  db.exec("create temp table p (code text primary key, land text, level text); begin");
  const add = db.prepare("insert into p values (?,?,?)");
  for (const p of places()) if (["country", "region", "district"].includes(p.level)) { add.run(p.code, p.code.slice(0, 2), p.level); if (!p.to) now[`${p.code.slice(0, 2)} ${p.level}`] = (now[`${p.code.slice(0, 2)} ${p.level}`] ?? 0) + 1; }
  db.exec("commit");
  const sums = db.prepare("select p.land, f.detail, f.year, sum(case when p.level = 'country' then value end) as whole, sum(case when p.level = 'region' then value end) as region, count(case when p.level = 'region' then 1 end) as nregion, sum(case when p.level = 'district' then value end) as district, count(case when p.level = 'district' then 1 end) as ndistrict from figures f join p on p.code = f.place where measure = ? and source = ? and borders not like 'inside%' group by p.land, f.detail, f.year having whole is not null");
  for (const r of recipes()) {
    if (r.adds_up) {
      const { total, parts } = r.adds_up, get = parts.map((p) => p.replace("-", "")), sign = parts.map((p) => (p.startsWith("-") ? -1 : 1));
      const rows = db.prepare(`select t.place, t.year, t.value - (${get.map((_, i) => `${sign[i]} * p${i}.value`).join(" + ")}) as gap from figures t ${get.map((g, i) => `join figures p${i} on p${i}.place = t.place and p${i}.year = t.year and p${i}.measure = '${g}' and p${i}.source = t.source and p${i}.borders = t.borders`).join(" ")} where t.measure = '${total}' and t.source = ?`).all(r.id), off = rows.filter((x) => Math.abs(x.gap) > 1.5);
      out.push(`${r.id}: ${total} = ${parts.join(" + ").replace("+ -", "- ")}: right in ${rows.length - off.length} of ${rows.length} cases`);
      off.sort((x, y) => Math.abs(y.gap) - Math.abs(x.gap)).slice(0, 1).forEach((x) => bad.push(`${r.id}: ${x.place} ${x.year} off by ${Math.round(x.gap)}`));
    }
    for (const m of r.measures.filter((m) => m.adds)) {
      const rows = sums.all(m.name, r.id).filter((x) => !m.adds_not?.some((d) => x.detail.split(" ").includes(d)));
      for (const l of ["region", "district"]) {
        const full = rows.filter((x) => now[`${x.land} ${l}`] && x[`n${l}`] >= now[`${x.land} ${l}`]), wrong = full.filter((x) => Math.abs(x.whole - x[l]) > Math.max(0.5, Math.abs(x.whole) * 0.001)), lands = (a) => new Set(a.map((x) => x.land)).size;
        if (!full.length) continue;
        out.push(`${m.name} (${r.id.split("/")[1]}): ${l}s sum to the country in ${full.length - wrong.length} of ${full.length} complete cases, ${lands(full)} countries`);
        const worst = Object.values(Object.groupBy(wrong, (x) => x.land)).map((a) => a.sort((x, y) => Math.abs(y[l] / y.whole - 1) - Math.abs(x[l] / x.whole - 1))[0]).sort((x, y) => Math.abs(y[l] / y.whole - 1) - Math.abs(x[l] / x.whole - 1)).slice(0, 1);
        for (const x of worst) bad.push(`${m.name} (${r.id.split("/")[1]}) by ${l}: ${x.land} ${x.year} ${x.detail}, parts ${Math.round(x[l])}, country ${Math.round(x.whole)} (${(100 * (x[l] / x.whole - 1)).toFixed(2)}%)`);
      }
    }
  }
  return { out, bad };
}

/** Years in which the growth of a series is far from the years around it, in points. A join of two sources looks like this, and so do wars and flight. */
export function jumps(series, limit = 1.5) {
  const t = [...series.keys()].sort((a, b) => a - b), growth = new Map(t.slice(1).filter((y) => series.has(y - 1)).map((y) => [y, 100 * (series.get(y) / series.get(y - 1) - 1)]));
  return [...growth].map(([y, g]) => { const near = [-3, -2, -1, 1, 2, 3].map((k) => growth.get(y + k)).filter((x) => x !== undefined).sort((a, b) => a - b); return { year: y, growth: g, usual: near[Math.floor(near.length / 2)] }; }).filter((x) => x.usual !== undefined && Math.abs(x.growth - x.usual) > limit);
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
    else if (cmd === "jumps") {
      const by = new Map(), names = new Map(places().map((p) => [p.code, p.name])), out = [];
      for (const x of new DatabaseSync(DB, { readOnly: true }).prepare("select place, year, value from figures where measure = 'population_midyear' and source like 'worldbank/%'").all()) { if (!by.has(x.place)) by.set(x.place, new Map()); by.get(x.place).set(x.year, x.value); }
      for (const [p, m] of by) for (const j of jumps(m)) out.push({ ...j, p, people: Math.abs(m.get(j.year) * (j.growth - j.usual)) / 100 });
      out.sort((a, b) => b.people - a.people); console.log(`${out.length} jumps in ${new Set(out.map((x) => x.p)).size} of ${by.size} countries, largest first`);
      out.slice(0, 40).forEach((x) => console.log(`  ${names.get(x.p).padEnd(28)} ${x.year}  ${x.growth.toFixed(1).padStart(6)}% instead of about ${x.usual.toFixed(1)}%, ${(x.people / 1e6).toFixed(1)} million people`));
    }
    else if (cmd === "show") for (const x of new DatabaseSync(DB, { readOnly: true }).prepare("select * from figures where place = ? and measure = ? order by source, detail, year").all(a, b)) console.log(`${x.year}  ${x.detail}${String(Number.isInteger(x.value) ? x.value : +x.value.toPrecision(x.value >= 1000 ? 7 : 4)).padStart(12)} ${x.unit}${x.flag ? `  flag ${x.flag}` : ""}${x.borders ? "  old borders" : ""}`);
    else console.log(readFileSync(fileURLToPath(import.meta.url), "utf8").split("\n").filter((l) => l.startsWith("//")).join("\n"));
  } catch (e) { console.error(e.message); process.exit(1); }
}
