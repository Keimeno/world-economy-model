// Exchange rates of the euro and purchasing power parities, into figures/exchange.csv.
//   node data/facts/oecd-pensions/extract/exchange.mjs [folder for the raw answers]
// Checks: every year is there; the parity divided by the exchange rate gives Eurostat's own price level; the OECD's table is the second source.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { readCsv } from "../../../../tools/notes.mjs";

const HERE = dirname(fileURLToPath(import.meta.url)), RAW = process.argv[2] ?? join(tmpdir(), "oecd-pensions"),
  YEARS = Array.from({ length: 27 }, (_, i) => String(1999 + i));
const CURRENCY = { SEK: "SE", DKK: "DK", USD: "US", GBP: "UK", JPY: "JP" },
  PLACES = ["DE", "AT", "NL", "FR", "SE", "DK", "US", "JP", "IT", "UK", "EA20", "EA21", "EU27_2020"];
const OECD = { DEU: "DE", AUT: "AT", NLD: "NL", FRA: "FR", SWE: "SE", DNK: "DK", USA: "US", JPN: "JP", ITA: "IT", GBR: "UK" };
mkdirSync(RAW, { recursive: true });
async function raw(name, url, accept) {
  const file = join(RAW, name);
  if (!existsSync(file)) {
    const res = await fetch(url, { headers: accept ? { Accept: accept } : {} });
    if (!res.ok) throw new Error(`${url}: status ${res.status}`);
    writeFileSync(file, await res.text());
  }
  return readFileSync(file, "utf8");
}
const documents = readCsv(readFileSync(join(HERE, "../documents/exchange.csv"), "utf8")), url = (doc) => documents.find((d) => d.doc === doc).url;
const rows = [], problems = [], rates = new Map();

const [head, ...lines] = (await raw("ecb-rates.csv", url("ecb-exr"))).trim().split(/\r?\n/).map((l) => l.split(","));
for (const l of lines) {
  const get = (name) => l[head.indexOf(name)], place = CURRENCY[get("CURRENCY")], kind = { A: "average", E: "end-of-year" }[get("EXR_SUFFIX")];
  rates.set(`${place} ${kind} ${get("TIME_PERIOD")}`, Number(get("OBS_VALUE")));
  rows.push(["ecb-exr", "exchange_rate_euro", place, kind, get("TIME_PERIOD"), get("OBS_VALUE"), "own currency per euro", "-", get("KEY")]);
}
for (const place of Object.values(CURRENCY)) for (const kind of ["average",
  "end-of-year"]) for (const y of YEARS) if (!(rates.get(`${place} ${kind} ${y}`) > 0)) problems.push(`no rate: ${place} ${kind} ${y}`);

const query = ["PPP_EU27_2020", "PLI_EU27_2020"].map((v) => `&indic_ppp=${v}`).join("") + "&ppp_cat18=E011&ppp_cat18=A01" + PLACES.map((v) =>
  `&geo=${v}`).join("");
const table = JSON.parse(await raw("eurostat-ppp.json", url("eurostat-ppp") + query));
if (!table.updated.startsWith("2026-12-17")) problems.push(`Eurostat's table is a new edition (${table.updated}): it needs its own document`);
const position = (dimension, code) => table.dimension[dimension].category.index[code];
const value = (codes) => table.value[table.id.reduce((at, d, i) => at * table.size[i] + position(d, codes[d]), 0)];
for (const [category, figure] of [["E011", "ppp_household"], ["A01", "ppp_actual_consumption"]]) for (const geo of PLACES) for (const time of YEARS) {
  const get = (indic_ppp) => value({ freq: "A", indic_ppp, ppp_cat18: category, geo, time }), ppp = get("PPP_EU27_2020"), level = get("PLI_EU27_2020"),
    place = geo === "EU27_2020" ? "EU27" : geo;
  if (!(ppp > 0)) { problems.push(`no parity: ${geo} ${category} ${time}`); continue; }
  const rate = rates.get(`${geo} average ${time}`) ?? 1;
  if (Math.abs((ppp / rate) * 100 - level) > 0.11) {
    problems.push(`${geo} ${category} ${time}: parity over rate is ${((ppp / rate) * 100).toFixed(2)}, Eurostat's price level ${level}`);
  }
  if (place !== "EU27") rows.push(["eurostat-ppp", figure, place, "EU27-is-1", time, ppp, "own currency per EU euro", "-", `category ${category}`]);
}

// Second source: the OECD counts in dollars, so both are set against Germany.
const second = new Map(), measured = "https://sdmx.oecd.org/public/rest/data/OECD.SDD.NAD,DSD_NAMAIN10@DF_TABLE4,/"
  + "A.DEU+AUT+NLD+FRA+SWE+DNK+USA+JPN+ITA+GBR+EA20+EU27_2020...PPP_P31S14+PPP_P41+EXC_A+EXC_E........?startPeriod=1999&dimensionAtObservation=AllDimensions";
const [top, ...body] = (await raw("ppp.csv", measured, "application/vnd.sdmx.data+csv; labels=both")).trim().split(/\r?\n/)
  .map((l) => [...l.matchAll(/(?:"((?:[^"]|"")*)"|([^",]*))(?:,|$)/g)].map((m) => (m[1] ?? m[2]).split(": ")[0]));
for (const l of body) second.set(["REF_AREA", "TRANSACTION", "TIME_PERIOD"].map((n) => l[top.indexOf(n)]).join(" "), Number(l[top.indexOf("OBS_VALUE")]));
const recorded = new Map(rows.map((r) => [`${r[1]} ${r[2]} ${r[4]} ${r[3]}`, Number(r[5])]));
for (const [figure, code] of [["ppp_household", "PPP_P31S14"], ["ppp_actual_consumption", "PPP_P41"], ["exchange_rate_euro", "EXC_A"]]) {
  const gaps = [];
  for (const [area, place] of Object.entries(OECD)) for (const y of YEARS) {
    const theirs = second.get(`${area} ${code} ${y}`) / second.get(`DEU ${code} ${y}`), kind = figure === "exchange_rate_euro" ? "average" : "EU27-is-1";
    const mine = recorded.get(`${figure} ${place} ${y} ${kind}`) / (figure === "exchange_rate_euro" ? 1 : recorded.get(`${figure} DE ${y} ${kind}`));
    if (theirs > 0 && mine > 0) gaps.push([Math.abs(mine / theirs - 1), `${place} ${y}`]);
  }
  gaps.sort((a, b) => b[0] - a[0]);
  const worst = gaps.slice(0, 6).map(([g, w]) => `${w} ${(g * 100).toFixed(2)}%`).join(", "), far = gaps.filter((g) => g[0] > 0.01).length;
  console.log(`${figure} against the OECD: ${gaps.length} pairs, ${far} more than 1% apart, largest ${worst}`);
}
if (problems.length > 0) throw new Error(`${problems.length} checks failed\n${problems.join("\n")}`);
const cell = (v) => (/[",]/.test(String(v)) ? `"${String(v).replaceAll('"', '""')}"` : v);
mkdirSync(join(HERE, "../figures"), { recursive: true });
const text = rows.map((r) => r.map(cell).join(",")).join("\n");
writeFileSync(join(HERE, "../figures/exchange.csv"), `doc,figure,place,variant,about,value,unit,page,note\n${text}\n`);
console.log(`${rows.length} figures written`);
