// Pay, contribution rates, prices and value added tax for a forecast made today. Writes figures/pay-now.csv, documents/pay-now.csv and names-pay-now.csv.
//   node data/facts/de-pensions/extract/pay-now.mjs          reads the kept answers of Eurostat and the kept table of the finance ministry
//   node data/facts/de-pensions/extract/pay-now.mjs fetch    asks Eurostat again. Its figures are revised, so a new answer needs a new doc name and date.
// Everything else is read with tools/source.mjs. Typed by hand, because it stands in a sentence or a picture: the rows marked "typed" below.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { pages } from "../../../../tools/source.mjs";

const HERE = dirname(fileURLToPath(import.meta.url)), OUT = join(HERE, ".."), KEPT = join(HERE, "pay-now.eurostat.json");
const TODAY = "2026-12-25", EUROSTAT = "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/";
const SERIES = {
  payYear: "nama_10_gdp?format=JSON&geo=DE&na_item=D11&unit=CP_MEUR",
  employeesYear: "nama_10_pe?format=JSON&geo=DE&na_item=SAL_DC&unit=THS_PER",
  payQuarter: "namq_10_gdp?format=JSON&geo=DE&na_item=D11&unit=CP_MEUR&s_adj=NSA",
  employeesQuarter: "namq_10_pe?format=JSON&geo=DE&na_item=SAL_DC&unit=THS_PER&s_adj=NSA",
};
const BMAS = "https://www.bmas.de/SharedDocs/Downloads/DE/", BMF = "https://www.bundesfinanzministerium.de/Content/DE/";
const PRICES_OLD = "https://www.destatis.de/DE/Themen/Wirtschaft/Preise/Verbraucherpreisindex/Publikationen/Downloads-Verbraucherpreise/verbraucherpreisindex-lange-reihen-pdf-5611103.pdf?__blob=publicationFile";
const PRICES_NEW = "https://www.destatis.de/DE/Themen/Wirtschaft/Preise/Verbraucherpreisindex/Tabellen/Verbraucherpreise-12Kategorien.html";
const RATES_OLD = `${BMAS}Rente/Kommission-Verlaesslicher-Generationenvertrag/deutsche-rentenversicherung-rentenversicherung-in-zeitreihen.pdf?__blob=publicationFile&v=1`;
const TAX = `${BMF}Standardartikel/Themen/Steuern/Steuerschaetzungen_und_Steuereinnahmen/Steuerschaetzung/2026-10-22-ergebnisse-171-steuerschaetzung-dl.pdf?__blob=publicationFile&v=3`;
const TAX_PRESS = `${BMF}Pressemitteilungen/Finanzpolitik/2026/10/2026-10-22-ergebnisse-der-171-steuerschaetzung.html`;
const VAT = `${BMF}Downloads/Steuern/Steuerschaetzung-Steuereinnahmen/Steuereinnahmen/steuereinnahmen-nach-steuerarten.xlsx?__blob=publicationFile&v=5`;
const PROJECTION = "https://www.bundeswirtschaftsministerium.de/Redaktion/DE/Downloads/E/eckwerte-der-herbstprojektion-2026.pdf?__blob=publicationFile&v=6";

const names = [], documents = [], figures = [];
const cell = (x) => (/[",]/.test(String(x)) ? `"${String(x).replaceAll('"', '""')}"` : String(x));
const plain = (x, digits) => String(Number(x.toFixed(digits)));
const german = (s) => Number(s.replace("−", "-").replaceAll(".", "").replace(",", "."));
const add = (doc, figure, about, value, page = 1, note = "", variant = "actual") => figures.push([doc, figure, "DE", variant, about, value, UNIT[figure], page, note]);
const share = (percent) => plain(percent / 100, 5);
const must = (ok, what) => { if (!ok) throw new Error(what); };

// ---- names
const UNIT = { health_rate: "share", health_extra_rate: "share", care_rate: "share", unemployment_insurance_rate: "share", social_contribution_employee: "share", pay_growth: "share", employees_growth: "share" };
const name = (figure, unit, min, max, about) => { UNIT[figure] = unit; names.push([figure, unit, min, max, about]); };
name("pay_per_employee", "euros a year", 15000, 200000, "gross pay per employee, national accounts, domestic concept, in the state of the data of the document");
name("pay_per_employee_quarter", "euros a quarter", 3000, 50000, "same for one quarter, not adjusted for season; about is the first day of the quarter");
name("gross_pay", "million euros", 500000, 6000000, "gross wages and salaries (D11), domestic concept");
name("gross_pay_quarter", "million euros", 100000, 1500000, "same for one quarter, not adjusted for season; about is the first day of the quarter");
name("employees", "thousand persons", 25000, 60000, "employees, national accounts, domestic concept");
name("employees_quarter", "thousand persons", 25000, 60000, "same for one quarter, not adjusted for season; about is the first day of the quarter");
name("pay_growth_domestic", "share", -0.05, 0.12, "growth of gross pay per employee, domestic concept, over the year before (pay_growth of the forecasts counts residents)");
name("pay_growth_three_quarters", "share", -0.05, 0.12, "same, first three quarters over the first three quarters of the year before");
name("gross_pay_growth", "share", -0.08, 0.15, "growth of all gross wages and salaries together, residents");
name("price_index", "index, 2020 is 100", 40, 400, "consumer price index, average of the year (Verbraucherpreisindex)");
name("price_growth", "share", -0.03, 0.15, "growth of consumer prices, average of the year over the year before");
name("vat_revenue", "million euros", 100000, 1200000, "revenue from value added tax with import value added tax (Steuern vom Umsatz)");
name("health_rate_from_july", "share", 0.1, 0.3, "general contribution rate of health insurance from 1 July, only if it changed on that day; health_rate is the rate on 1 January");
name("care_rate_from_july", "share", 0.005, 0.15, "contribution rate of care insurance from 1 July, only if it changed on that day; care_rate is the rate on 1 January");
name("care_childless_rate", "share", 0, 0.03, "supplement for the childless in care insurance on 1 January, paid by the employee alone");
name("care_childless_rate_from_july", "share", 0, 0.03, "same from 1 July, only if it changed on that day");

const document = (doc, title, published, url, mark = "as published then", reader = "Claude Opus 5.6 (script)") =>
  documents.push([doc, title, published, TODAY, url, mark, reader, ""]);

// ---- 1 and 2: pay per employee
if (process.argv[2] === "fetch") {
  const kept = {};
  for (const [key, query] of Object.entries(SERIES)) {
    const answer = await (await fetch(EUROSTAT + query)).json(), times = answer.dimension.time.category.index;
    must(answer.id.every((d, i) => d === "time" || answer.size[i] === 1), `${key}: more than one series`);
    kept[key] = { url: EUROSTAT + query, updated: answer.updated, values: Object.fromEntries(Object.entries(times).flatMap(([t, i]) => (answer.value[i] == null ? [] : [[t, answer.value[i]]]))) };
  }
  writeFileSync(KEPT, JSON.stringify(kept, null, 1));
}
const euro = JSON.parse(readFileSync(KEPT, "utf8")), { payYear, employeesYear, payQuarter, employeesQuarter } = euro;
const day = (series) => series.updated.slice(0, 10);
document("eurostat-pay-2026-12", "Eurostat nama_10_gdp, gross wages and salaries (D11), Germany, current prices", day(payYear), payYear.url, "revised since");
document("eurostat-employees-2026-12", "Eurostat nama_10_pe, employees, domestic concept (SAL_DC), Germany", day(employeesYear), employeesYear.url, "revised since");
document("eurostat-pay-quarters-2026-12", "Eurostat namq_10_gdp, gross wages and salaries (D11), Germany, current prices, not adjusted", day(payQuarter), payQuarter.url, "revised since");
document("eurostat-employees-quarters-2026-12", "Eurostat namq_10_pe, employees, domestic concept (SAL_DC), Germany, not adjusted", day(employeesQuarter), employeesQuarter.url, "revised since");
const worked = "worked out: gross pay divided by employees";
const perHead = (year) => (payYear.values[year] / employeesYear.values[year]) * 1000;
const years = Object.keys(payYear.values).filter((y) => y >= 1991 && employeesYear.values[y]);
for (const y of years) {
  add("eurostat-pay-2026-12", "gross_pay", y, payYear.values[y]);
  add("eurostat-employees-2026-12", "employees", y, employeesYear.values[y]);
  add("eurostat-pay-2026-12", "pay_per_employee", y, plain(perHead(y), 1), 1, worked);
  if (payYear.values[y - 1]) add("eurostat-pay-2026-12", "pay_growth_domestic", y, plain(perHead(y) / perHead(y - 1) - 1, 5), 1, "worked out from pay_per_employee");
}
const quarters = Object.keys(payQuarter.values).filter((q) => q >= "2005" && employeesQuarter.values[q]);
for (const q of quarters) {
  const about = `${q.slice(0, 4)}-${{ 1: "01", 2: "04", 3: "07", 4: "10" }[q.at(-1)]}-01`;
  add("eurostat-pay-quarters-2026-12", "gross_pay_quarter", about, payQuarter.values[q]);
  add("eurostat-employees-quarters-2026-12", "employees_quarter", about, employeesQuarter.values[q]);
  add("eurostat-pay-quarters-2026-12", "pay_per_employee_quarter", about, plain((payQuarter.values[q] / employeesQuarter.values[q]) * 1000, 1), 1, worked);
}
const three = (series, y) => [1, 2, 3].reduce((sum, k) => sum + series.values[`${y}-Q${k}`], 0);
const threePay = (y) => (three(payQuarter, y) / (three(employeesQuarter, y) / 3)) * 1000;
for (let y = 2006; y <= 2026; y += 1)
  add("eurostat-pay-quarters-2026-12", "pay_growth_three_quarters", y, plain(threePay(y) / threePay(y - 1) - 1, 5), 1, "worked out: pay of three quarters divided by average employees of these quarters");

// ---- 3: contribution rates. 1996 to 2004 from the table of the pension insurance, from 2005 from the yearly notices of the labour ministry.
const table = (await pages(RATES_OLD)).find((p) => p.page === 255).text.replace(/\s+/g, " ");
document("drv-zeitreihen-2019", "Rentenversicherung in Zeitreihen 2019, contribution rates to social insurance; state of October 2019, exact day not printed", "2019-10-31", RATES_OLD);
const LABELS = ["1995", "1996", "1996 July", "1997", "1998", "1999", "1999 April", ...range(2000, 2008), "2008 July", "2009", "2009 July", ...range(2010, 2019)];
const careAndAll = [...table.matchAll(/(\d,\d\d) (\d\d,\d\d)(?= |$)/g)].slice(-LABELS.length).map((m) => [german(m[1]), german(m[2])]);
const run = table.slice(table.indexOf("14,00 23,50"), table.indexOf(" x 23,80")).split(" ").map(german);
const unemployment = run.slice(-LABELS.length), jobless = run.findIndex((x, i) => i > 60 && x === 2 && run[i + 1] === 2);
const health = run.slice(jobless - LABELS.length, jobless), pension = pairs(run.slice(0, jobless)).slice(0, 47).slice(-LABELS.length).map(([general]) => general);
const old = Object.fromEntries(LABELS.map((label, i) => {
  const [care, all] = careAndAll[i], sum = pension[i] + health[i] + unemployment[i] + care;
  must(Math.abs(sum - all) < 0.011, `${label}: rates add up to ${sum}, printed ${all}`);
  return [label, { health: health[i], care, unemployment: unemployment[i] }];
}));
const FUNDS = "average over all funds on 1 January";
for (const y of range(1996, 2008).filter((y) => y !== "2005"))
  add("drv-zeitreihen-2019", "health_rate", y, share(old[y].health), 255, y > "2005" ? `${FUNDS}; 0.9 points of it are paid by the employee alone` : FUNDS);
for (const y of range(1996, 2004)) {
  add("drv-zeitreihen-2019", "care_rate", y, share(old[y].care), 255);
  add("drv-zeitreihen-2019", "unemployment_insurance_rate", y, share(old[y].unemployment), 255);
}
for (const y of ["1996", "2008"]) add("drv-zeitreihen-2019", "care_rate_from_july", y, share(old[`${y} July`].care), 255);
add("drv-zeitreihen-2019", "health_rate_from_july", "2009", share(old["2009 July"].health), 255, "0.9 points of it are paid by the employee alone");

const LONG = "Soziale-Sicherung/bekanntmachung-des-durchschnittlichen-";
const NOTICE = { 2005: `${LONG}gesamtsozialversicherungsbeitragssatzes-und-des-faktors-f-fuer-das-jahr-2005`, 2006: `${LONG}gesamtsozialversicherungsbeitragssatzes-und-des-faktors-f-2006`, 2007: `${LONG}gesamtsosialversicherungsbeitragssatzes-und-des-faktor-f-2007`, 2008: `${LONG}gesamtsosialversicherungsbeitragssatzes-und-des-faktor-f-2008` };
const VERSION = { 2022: 3, 2023: 4, 2025: 4, 2026: 3 }, MONTH = { November: "11", Dezember: "12" };
// Typed: the notice for 2021 is a scan (read from the picture), the one for 2020 has no date in its text (taken from the file).
const TYPED = { 2021: "Vom 11. Dezember 2020 Rentenversicherung (18,6 v. H.), Pflegeversicherung (3,05 v. H.) und zur Arbeitsförderung (2,4 v. H.) in der gesetzlichen Krankenversicherung (14,6 v. H.), Zusatzbeitragssatzes in Höhe von 1,3 v. H." };
const DATED = { 2020: "2019-12-13" };
for (const y of range(2005, 2026)) {
  const url = `${BMAS}${NOTICE[y] ?? `Soziale-Sicherung/faktor-f-${y}`}.pdf?__blob=publicationFile&v=${VERSION[y] ?? 2}`, doc = `contributions-${y}`;
  const text = TYPED[y] ?? (await pages(url)).map((p) => p.text).join(" ").replace(/\s+/g, " ");
  const [, d, m, when] = /Vom (\d+)\. (\w+) (\d{4})/.exec(text) ?? [];
  const rate = (after) => german(new RegExp(`${after}[^(]*\\((\\d+(?:,\\d+)?) ?(?:v\\. ?H|Prozent)`).exec(text)?.[1] ?? "x");
  const extra = german((/Zusatzbeitragssatz(?:es)? (?:in Höhe von |\()(\d+(?:,\d+)?)/.exec(text) ?? [])[1] ?? "x");
  document(doc, `Notice of the labour ministry on the total contribution rate and factor F for ${y}${DATED[y] ? "; not dated, day of the file" : ""}`,
    DATED[y] ?? `${when}-${MONTH[m]}-${d.padStart(2, "0")}`, url, "as published then", TYPED[y] ? "Claude Opus 5.6 (from the picture)" : undefined);
  add(doc, "care_rate", y, share(rate("Pflegeversicherung")));
  add(doc, "unemployment_insurance_rate", y, share(rate("Arbeitsförderung")));
  if (y >= 2009) add(doc, "health_rate", y, share(rate("in der gesetzlichen Krankenversicherung")), 1, y < 2015 ? "0.9 points of it are paid by the employee alone" : "");
  if (y === "2006") add(doc, "health_rate", "2005", share(rate("zum 1. März 2005")), 1, "average over all funds on 1 March 2005; the table of the pension insurance prints 13.73% for 1 January 2005, left out as it fits neither this nor 2006");
  if (y >= 2015) add(doc, "health_extra_rate", y, share(extra));
}

const FIGURE_II8 = "https://www.sozialpolitik-aktuell.de/files/sozialpolitik-aktuell/_Politikfelder/Finanzierung/Datensammlung/PDF-Dateien/abbII8_09_25.pdf";
document("sozialpolitik-ii8-2025", "Contribution rates 1995 to 2025, figure II.8 of sozialpolitik-aktuell.de (University of Duisburg-Essen) after the labour ministry; September 2025, exact day not printed", "2025-09-30", FIGURE_II8);
const childless = /Kinderlose \(ab 2005: (0,\d+)%; ab 2022: (0,\d+)%; ab 2023: (0,\d+)%/.exec((await pages(FIGURE_II8))[0].text.replace(/\s+/g, " "))?.slice(1).map(german);
must(childless, "childless supplement not found");
for (const y of range(2005, 2025)) add("sozialpolitik-ii8-2025", "care_childless_rate", y, share(childless[y < 2022 ? 0 : y < 2024 ? 1 : 2]), 1, y === "2023" ? "until 30 June 2023" : "");
// Typed: sentences on page 52 of the pension report 2026 (document of the group rvb-2023-2026).
add("rvb-2026", "care_rate_from_july", 2023, 0.034, 52);
add("rvb-2026", "care_childless_rate_from_july", 2023, 0.006, 52);
add("rvb-2026", "care_childless_rate", 2026, 0.006, 52, "in force since 1 July 2023, 0.9 points from 2027");

// Typed: what is decided for 2027.
document("health-extra-2027", "Health ministry sets the average additional contribution rate for 2027, press release of 30 October 2026", "2026-10-30", "https://www.bundesgesundheitsministerium.de/presse/pressemitteilungen/zusatzbeitragssatz-gkv-2027-festgelegt.html");
document("care-law-2027", "Pflegeneuordnungsgesetz as passed by the Bundestag on 11 December 2026, Bundesrat paper 727/26; the Bundesrat let it pass on 18 December 2026", "2026-12-11", "https://dserver.bundestag.de/brd/2026/0727-26.pdf");
document("sgb-5-241-2026-12", "Section 241 SGB V, general contribution rate of health insurance, text in force as read on this day", TODAY, "https://www.gesetze-im-internet.de/sgb_5/__241.html");
document("sgb-3-341-2026-12", "Section 341 SGB III, contribution rate of unemployment insurance, text in force as read on this day", TODAY, "https://www.gesetze-im-internet.de/sgb_3/__341.html");
add("health-extra-2027", "health_extra_rate", 2027, 0.029, 2);
add("care-law-2027", "care_rate", 2027, 0.036, 37, "article 1 no. 47: section 55 SGB XI now says 3.6, set by a regulation before");
add("care-law-2027", "care_childless_rate", 2027, 0.009, 37, "article 1 no. 47");
add("sgb-5-241-2026-12", "health_rate", 2027, 0.146, 1, "no change for 2027 found");
add("sgb-3-341-2026-12", "unemployment_insurance_rate", 2027, 0.026, 1, "no change for 2027 found");
add("sgb-3-341-2026-12", "social_contribution_employee", 2027, share((18.6 + 14.6 + 2.9 + 3.6 + 2.6) / 2), 1,
  "worked out: half of pension 18.6% (labour ministry, new rules for 2027), health 14.6% and 2.9%, care 3.6%, unemployment 2.6%; the regulation of 2027 will print it");

// ---- 4: prices and value added tax
const [, , levels, , rates] = await pages(PRICES_OLD);
const yearRows = (text) => {
  const cells = text.replace(/\s+/g, " ").split("2034 JD ")[1].split(" 1 Frühere")[0].split(" ").filter((c) => /^(-?\d+,\d|-)$/.test(c));
  return cells.filter((c) => c !== "-").map(german);
};
// 1991 to 1999 have 10 numbers a year (the rates start with 4 and lack retail and east for 1991), later years only prices and retail.
const first = (numbers, wide) => [...wide.map((i) => numbers[i]), ...numbers.slice(wide.at(-1) + 10).filter((_, i) => i % 2 === 0)];
const oldLevel = first(yearRows(levels.text), [...Array(9).keys()].map((i) => i * 10)), oldRate = first(yearRows(rates.text), [...Array(8).keys()].map((i) => 4 + i * 10));
must(oldLevel.length === 32 && oldRate.length === 31, `prices: ${oldLevel.length} levels and ${oldRate.length} rates`);
oldRate.forEach((r, i) => must(Math.abs((oldLevel[i + 1] / oldLevel[i] - 1) * 100 - r) < 0.13, `prices ${1992 + i}: ${r} does not fit the levels`));
document("destatis-prices-2022", "Verbraucherpreisindex, Lange Reihen ab 1948, December 2022 (last edition, 2015 is 100)", "2023-01-17", PRICES_OLD);
document("destatis-prices-2026-12", "Verbraucherpreisindex, yearly averages, 2020 is 100, state of 10 December 2026", "2026-12-10", PRICES_NEW);
for (const y of range(1992, 2020)) add("destatis-prices-2022", "price_growth", y, share(oldRate[y - 1992]), 5);
const block = (await pages(PRICES_NEW)).map((p) => p.text).join(" ").split("Wasser, Strom, Gas und andere Brennstoffe 04 2025 ")[1];
const level = { 2020: 100, 2025: german(block.split(" ")[0]) };
for (const y of range(2021, 2024)) level[y] = german(new RegExp(` ${y} (\\d+,\\d)`).exec(block)[1]);
for (const y of range(2021, 2025)) {
  add("destatis-prices-2026-12", "price_index", y, level[y], 3);
  add("destatis-prices-2026-12", "price_growth", y, plain(level[y] / level[y - 1] - 1, 3), 3, "worked out from price_index");
}

const book = (part) => execFileSync("unzip", ["-p", join(HERE, "pay-now.vat.xlsx"), part], { encoding: "utf8" });
const words = [...book("xl/sharedStrings.xml").matchAll(/<si>(.*?)<\/si>/gs)].map((m) => m[1].replace(/<[^>]+>/g, ""));
const rows = Object.fromEntries([...book("xl/worksheets/sheet1.xml").matchAll(/<row [^>]*r="(\d+)".*?<\/row>/gs)].map(([row, n]) => [n,
  [...row.matchAll(/<c r="[A-Z]+\d+"([^>]*)>(?:<f>.*?<\/f>)?<v>(.*?)<\/v>/gs)].map(([, kind, v]) => (kind.includes('t="s"') ? words[v] : v))]));
must(rows[3][0] === "Jahr" && rows[10][0] === "Steuern vom Umsatz" && rows[11][0] === "Umsatzsteuer" && rows[12][0] === "Einfuhrumsatzsteuer", "the tax table looks different");
document("bmf-taxes-2026-06", "Finance ministry, tax revenue by tax 2000 to 2025 (spreadsheet, state of 11 June 2026)", "2026-06-11", VAT);
const vat = {};
rows[3].slice(1).forEach((y, i) => {
  vat[y] = Number(rows[10][i + 1]);
  must(Math.abs(Number(rows[11][i + 1]) + Number(rows[12][i + 1]) - vat[y]) < 0.01, `value added tax ${y} does not add up`);
  add("bmf-taxes-2026-06", "vat_revenue", y, plain(vat[y], 1), 1, "sheet 1, row 10");
});

document("tax-estimate-2026-10", "Results of the 171st tax estimate, 20 to 22 October 2026, law as of October 2026", "2026-10-22", TAX);
const estimate = (await pages(TAX)).find((p) => p.page === 3).text.split("\n").filter((l) => /^\d{2,3}\.\d{3},\d \d/.test(l)).map((l) => l.trim().split(/\s+/).map(german)).filter((r) => r.length === 8);
const k = estimate.findIndex((r) => Math.abs(r[1] - vat[2025]) < 0.1);
must(k > 0 && estimate[k].every((x, i) => Math.abs(estimate[k + 1][i] + estimate[k + 2][i] - x) < 0.2), "tax estimate: parts do not add up");
range(2026, 2031).forEach((y, i) => add("tax-estimate-2026-10", "vat_revenue", y, estimate[k][i + 2], 3, "", "tax-estimate"));

// ---- 5: official forecasts. Pay per employee and employees until 2031 stand under rvb-2026, which uses the same projection.
document("autumn-projection-2026", "Herbstprojektion of the federal government, key figures of 8 October 2026; pay and employees count residents", "2026-10-08", PROJECTION);
document("tax-estimate-press-2026-10", "Press release on the 171st tax estimate, table 1: assumptions of the autumn projection until 2031", "2026-10-22", TAX_PRESS);
const outlook = (await pages(PROJECTION))[0].text;
for (const [figure, line] of [["pay_growth", "Bruttolöhne und -gehälter je Arbeitnehmer"], ["employees_growth", "Arbeitnehmer"], ["gross_pay_growth", "Bruttolöhne und -gehälter"], ["price_growth", "Verbraucherpreisindex"]]) {
  const values = new RegExp(`^${line} (-?\\d.*)$`, "m").exec(outlook)[1].trim().split(/\s+/).map(german);
  must(values.length === 4, `${line}: ${values.length} values`);
  values.forEach((v, i) => { if (i > 0) add("autumn-projection-2026", figure, 2025 + i, share(v), 1, "", "government"); });
}
const press = (await pages(TAX_PRESS)).map((p) => p.text).join(" "), later = /Bruttolöhne und -gehälter ((?:[+-]\d,\d ){6})/.exec(press)[1].trim().split(" ").map((v) => german(v.replace("+", "")));
later.forEach((v, i) => add("tax-estimate-press-2026-10", "gross_pay_growth", 2026 + i, share(v), 3, "", "government"));

for (const [file, head, lines] of [["figures/pay-now.csv", "doc,figure,place,variant,about,value,unit,page,note", figures],
  ["documents/pay-now.csv", "doc,title,published,entered,url,mark,read_by,checked_by", documents], ["names-pay-now.csv", "figure,unit,min,max,about", names]])
  writeFileSync(join(OUT, file), [head, ...lines.map((l) => l.map(cell).join())].join("\n") + "\n");
console.log(`${figures.length} figures, ${documents.length} documents, ${names.length} names`);

function range(from, to) { return Array.from({ length: to - from + 1 }, (_, i) => String(from + i)); }
function pairs(list) { return list.flatMap((x, i) => (i % 2 ? [] : [[x, list[i + 1]]])); }
