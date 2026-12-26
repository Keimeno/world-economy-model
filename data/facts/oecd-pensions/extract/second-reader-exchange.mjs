// Second reading of figures/exchange.csv, from other tables than the first: yearly averages and last days worked out from the ECB's daily rates,
// averages also against Eurostat, parities from Eurostat's plain table. All rows are compared.
//   node data/facts/oecd-pensions/extract/second-reader-exchange.mjs
import { readFileSync } from "node:fs";
import { readCsv } from "../../../../tools/notes.mjs";

const EUROSTAT = "https://ec.europa.eu/eurostat/api/dissemination/sdmx/2.1/data", ECB = "https://data-api.ecb.europa.eu/service/data/EXR";
const get = async (url) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: status ${res.status}`);
  return (await res.text()).trim().split(/\r?\n/);
};
/** Eurostat's plain table: "A,AVG,NAC,SEK,2024" -> value. */
const plain = ([head, ...lines]) => {
  const years = head.split("\t").slice(1).map((y) => y.trim());
  return new Map(lines.flatMap((l) => l.split("\t").slice(1).map((v, i) => [`${l.split("\t")[0]},${years[i]}`, Number.parseFloat(v)])));
};
const [daily, averages, parities] = await Promise.all([
  get(`${ECB}/D.SEK+DKK+USD+GBP+JPY.EUR.SP00.A?startPeriod=1999-01-01&endPeriod=2025-12-31&format=csvdata&detail=dataonly`),
  get(`${EUROSTAT}/ert_bil_eur_a?format=TSV`).then(plain), get(`${EUROSTAT}/prc_ppp_ind_1/A.PPP_EU27_2020.E011+A01.?format=TSV`).then(plain)]);
const head = daily[0].split(","), at = (name) => head.indexOf(name);
const days = Map.groupBy(daily.slice(1).map((l) => l.split(",")).filter((c) => Number(c[at("OBS_VALUE")]) > 0),
  (c) => c[at("CURRENCY")] + c[at("TIME_PERIOD")].slice(0, 4));

const CURRENCY = { SE: "SEK", DK: "DKK", US: "USD", UK: "GBP", JP: "JPY" }, wrong = [];
const rows = readCsv(readFileSync(new URL("../figures/exchange.csv", import.meta.url), "utf8"));
const same = (r, mine, tolerance) => { if (!(Math.abs(mine / Number(r.value) - 1) <=
  tolerance)) wrong.push(`${r.figure} ${r.place} ${r.variant} ${r.about}: ${r.value}, read ${mine}`); };
for (const r of rows) {
  if (r.figure !== "exchange_rate_euro") {
    same(r, parities.get(`A,PPP_EU27_2020,${r.figure === "ppp_household" ? "E011" : "A01"},${r.place},${r.about}`), 1e-5);
    continue;
  }
  const year = days.get(CURRENCY[r.place] + r.about).sort((a,
    b) => a[at("TIME_PERIOD")].localeCompare(b[at("TIME_PERIOD")])).map((c) => Number(c[at("OBS_VALUE")]));
  if (r.variant === "end-of-year") same(r, year.at(-1), 1e-9);
  else same(r, year.reduce((a, b) => a + b, 0) / year.length, 1e-9), same(r, averages.get(`A,AVG,NAC,${CURRENCY[r.place]},${r.about}`), 2e-4);
}
console.log(`${rows.length} rows compared, ${wrong.length} differences`);
if (wrong.length > 0) throw new Error(wrong.join("\n"));
