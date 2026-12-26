// Second reading by another reader: the picture tables typed again from the pictures, the council's Excel files found by the names in their head lines instead of
// by column letters, and its table 24 from the printed page instead of the Excel file. All are compared with estimates.csv.
//   node data/facts/de-measures/extract/second.mjs     (run estimates.mjs first: it fetches the Excel files)
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { readCsv } from "../../../../tools/notes.mjs";
import { pages } from "../../../../tools/source.mjs";
import { DOCUMENTS } from "./documents.mjs";

const rows = readCsv(readFileSync(join(import.meta.dirname, "../estimates.csv"), "utf8")), wrong = [];
const RATE = "pension_contribution_rate", LEVEL = "pension_level_before_tax", SPEND = "pension_spending", FEDERAL = "federal_money";
let compared = 0;
/** Compares one line of a table with the rows of a page. `places` moves the decimal point of the printed number. */
function line(doc, page, key, outcome, column, years, printed, places = -2) {
  const values = printed.trim().split(/\s+/).map(Number);
  if (values.length !== years.length) return wrong.push(`${doc} page ${page} ${key}: ${values.length} numbers for ${years.length} years`);
  years.forEach((y, i) => {
    const found = rows.filter((r) => r.doc === doc && +r.page === page && r.id.startsWith(`${doc}-${key}-`) && r.outcome === outcome && r.year === String(y));
    if (found.length !== 1) return wrong.push(`${doc} page ${page} ${key} ${outcome} ${y}: ${found.length} rows`);
    compared += 1;
    if (Math.abs(+found[0][column] - values[i] * 10 ** places) > 1e-7 || found[0][column] === "") wrong.push(
      `${found[0].id}: ${column} ${found[0][column]}, second reading ${values[i]}`);
  });
}
const A = [2010, 2015, 2020, 2030], B = [2014, 2015, 2016, 2017, 2018, 2019, 2020, 2025, 2030], C = [2019, 2020, 2021, 2022, 2023, 2024, 2025], D = [2026, 2027,
  2028, 2029, 2030];
line("btd-16-3794", 57, "age-67", RATE, "change", A, "0.0 -0.1 -0.2 -0.5");
line("btd-16-3794", 57, "cuts-made-up", RATE, "change", A, "0.0 -0.5 -0.5 -0.6");
line("btd-16-3794", 57, "whole", "federal_subsidy", "change", A, "0.0 -1.5 -1.4 -3.2", 0);
line("btd-16-3794", 57, "whole", "federal_contributions_for_children", "change", A, "0.0 -0.4 -0.5 -0.9", 0);
line("btd-16-3794", 56, "whole", RATE, "without", A, "19.9 19.9 20.7 22.9");
line("btd-16-3794", 56, "whole", RATE, "with", A, "19.9 19.2 20.0 21.9");
line("btd-18-909", 16, "child-year-2", SPEND, "change", B, "3.3 6.7 6.7 6.6 6.6 6.6 6.6 6.5 6.1", 0);
line("btd-18-909", 16, "full-pension-63", SPEND, "change", B, "0.9 1.9 2.2 2.0 1.9 1.8 1.8 2.1 3.1", 0);
line("btd-18-909", 16, "whole", SPEND, "change", B, "4.4 9.0 9.3 9.3 9.3 9.3 9.4 10.0 11.0", 0);
line("btd-18-909", 17, "whole", RATE, "with", B, "18.9 18.9 18.9 18.9 18.9 19.7 19.7 20.8 22.0");
line("btd-18-909", 17, "whole", LEVEL, "with", B, "47.9 47.8 47.7 47.5 47.4 47.4 46.9 45.4 43.7");
line("btd-18-909", 17, "whole", RATE, "without", B, "18.3 18.3 18.3 18.3 18.8 19.1 19.2 20.3 21.6");
line("btd-18-909", 17, "whole", LEVEL, "without", B, "47.8 48.0 48.3 48.2 48.3 48.0 47.5 46.0 44.4");
line("btd-18-909", 18, "whole", FEDERAL, "change", B.slice(0, 4), "1454 1434 1405 1429", -3);
line("btd-19-4668", 26, "child-half-year", SPEND, "change", C, "3.8 3.8 3.8 3.8 3.8 3.8 3.8", 0);
line("btd-19-4668", 26, "whole", RATE, "with", C, "18.6 18.6 18.6 18.6 19.3 19.9 20.0");
line("btd-19-4668", 26, "whole", RATE, "without", C, "18.3 18.3 18.3 18.3 19.4 19.6 19.8");
line("btd-19-4668", 26, "whole", LEVEL, "without", C, "48.2 48.4 48.5 48.3 48.5 48.0 47.4");
line("btd-19-4668", 26, "floor-48-alone", LEVEL, "without", C, "48.4 48.2 48.1 47.9 47.9 47.5 47.0");
for (const key of ["whole", "floor-48-alone"]) line("btd-19-4668", 26, key, LEVEL, "with", C, "48.4 48.2 48.1 48.0 48.1 48.0 48.0");
line("btd-19-4668", 27, "whole", FEDERAL, "change", C, "0.85 0.85 0.85 1.38 0.10 1.58 6.25", 0);
line("btd-19-4668", 27, "cap-20", FEDERAL, "change", C, "0 0 0 0 0 0 4.90", 0);
line("btd-19-4668", 28, "whole", RATE, "without", D, "20.1 20.6 20.8 21.2 21.5");
line("btd-19-4668", 28, "whole", RATE, "with", D, "20.9 21.2 21.5 21.7 22.2");
line("btd-19-4668", 28, "whole", LEVEL, "without", D, "47.0 46.7 46.2 45.7 45.3");
line("btd-19-4668", 28, "whole", LEVEL, "with", D, "47.9 47.1 46.6 46.2 45.9");
line("btd-19-4668", 29, "whole", FEDERAL, "change", D, "3.06 2.34 2.77 2.03 2.91", 0);
const E24 = [2024, 2025, 2026, 2027, 2028, 2030, 2035, 2040, 2045], E25 = [2025, 2026, 2027, 2028, 2029, 2030, 2031, 2035, 2040];
line("btd-20-11898", 30, "floor-48", RATE, "without", E24, "18.6 18.6 18.6 18.6 19.7 20.2 21.2 21.3 21.3");
line("btd-20-11898", 30, "floor-48", LEVEL, "without", E24, "48.0 48.0 48.0 47.8 48.0 46.9 45.3 44.9 44.9");
line("btd-20-11898", 30, "floor-48", SPEND, "without", E24, "372.4 392.9 412.3 433.8 453.6 482.0 566.9 653.6 754.7", 0);
line("btd-20-11898", 30, "floor-48", RATE, "with", E24, "18.6 18.6 18.6 18.6 20.0 20.6 22.3 22.6 22.7");
line("btd-20-11898", 30, "floor-48", LEVEL, "with", E24, "48 48 48 48 48 48 48 48 48");
line("btd-20-11898", 30, "floor-48", SPEND, "with", E24, "372.4 392.9 412.3 434.6 453.9 491.1 595.1 693.2 799.7", 0);
line("btd-20-11898", 30, "floor-48", FEDERAL, "change", E24, "-0.1 -0.2 -0.2 -0.3 0.5 2.3 7.2 7.7 8.7", 0);
line("btd-20-11898", 30, "fund-10-billion", RATE, "with", E24.slice(6), "22.3 22.3 22.3");
line("btd-20-11898", 30, "fund-10-billion", SPEND, "with", E24.slice(6), "595.1 694.5 802.0", 0);
line("btd-21-1929", 22, "whole", RATE, "without", E25, "18.6 18.6 18.7 19.9 20.0 20.0 20.4 21.2 21.4");
line("btd-21-1929", 22, "whole", LEVEL, "without", E25, "48.0 48.1 48.0 48.1 47.3 47.0 47.0 45.7 45.0");
line("btd-21-1929", 22, "whole", SPEND, "without", E25, "394.4 413.1 433.6 454.1 468.5 483.3 502.7 572.7 659.1", 0);
line("btd-21-1929", 22, "whole", RATE, "with", E25, "18.6 18.6 18.8 20.0 20.0 20.0 20.3 21.2 21.4");
line("btd-21-1929", 22, "whole", LEVEL, "with", E25, "48.0 48.0 48.0 48.0 48.0 48.0 48.0 46.7 46.0");
line("btd-21-1929", 22, "whole", SPEND, "with", E25, "394.4 412.9 433.5 463.0 476.3 496.9 518.3 589.9 677.5", 0);
line("btd-21-1929", 22, "whole", FEDERAL, "change", E25, "0.0 -0.3 -0.4 10.4 8.7 14.5 15.9 18.5 19.9", 0);
line("btd-21-1929", 22, "floor-48", FEDERAL, "change", E25, "0 0 0 0 3.6 9.3 11.0 13.2 15.1", 0);
line("btd-21-1929", 22, "child-year-3", FEDERAL, "change", E25, "0 0 0 9.9 5.0 5.0 5.0 4.6 4.0", 0);
// ministry draft of November 2026, read from the pictures of pages 2, 3, 4, 122 and 123
const S = [2027, 2028, 2029, 2030, 2031], L = [2032, 2033, 2035, 2040, 2045, 2050], X = "refe-2026-11-27";
const today = { [RATE]: ["18.6 19.8 19.8 19.9 20.1", "20.4 20.5 20.8 21.0 21.0 21.2"], [LEVEL]: ["48 48 48 48 48", "47.8 47.5 46.9 46.4 46.3 46.1"],
  [SPEND]: ["436.2 465.3 479.4 499.9 520.6", "540.2 557.9 592.3 678.0 777.6 892.5"] };
for (const [key, first, then, parts] of [
  ["draft-all", 2, 3, { [RATE]: ["18.6 19.7 19.8 19.8 19.9", "20.0 20.2 20.5 20.6 20.6 20.6"], [LEVEL]: ["48 48 48 48 48", "47.8 47.7 47.3 46.8 46.9 46.8"],
    [SPEND]: ["436.2 465.2 478.6 498.7 519.7", "537.3 554.5 590.9 678.1 777.0 891.1"] }],
  ["draft-ages", 122, 122, { [RATE]: ["18.6 19.7 19.9 19.9 20.0", "20.1 20.3 20.7 20.8 20.8 20.8"], [LEVEL]: ["48 48 48 48 48",
    "47.8 47.7 47.2 46.7 46.7 46.6"],
    [SPEND]: ["436.2 465.2 478.5 498.4 519.3", "536.8 553.8 589.8 675.4 772.1 883.9"] }],
  ["draft-self-employed", 122, 123, { [RATE]: ["18.6 19.8 19.8 19.8 20.0", "20.3 20.4 20.7 20.8 20.8 21.0"], [LEVEL]: ["48 48 48 48 48",
    "47.8 47.5 47.1 46.6 46.6 46.4"],
    [SPEND]: ["436.2 465.3 479.4 500.1 521.1", "540.8 558.6 593.9 681.0 782.8 901.2"] }],
  ["draft-small-jobs", 123, 123, { [RATE]: ["18.6 19.7 19.8 19.9 20.1", "20.3 20.5 20.8 21.0 21.0 21.0"], [LEVEL]: ["48 48 48 48 48",
    "47.8 47.5 47.0 46.4 46.4 46.2"],
    [SPEND]: ["436.2 465.4 479.5 499.9 520.6", "540.2 558.3 592.7 677.7 778.0 894.2"] }],
]) for (const o of [RATE, LEVEL, SPEND]) [[first, S], [then, L]].forEach(([page, years], i) => {
  line(X, page, key, o, "without", years, today[o][i], o === SPEND ? 0 : -2);
  line(X, page, key, o, "with", years, parts[o][i], o === SPEND ? 0 : -2);
});
line(X, 4, "draft-all", FEDERAL, "change", S, "0.0 -0.3 -0.5 -1.4 -2.1", 0);
line(X, 4, "draft-all", FEDERAL, "change", L, "-3.7 -3.2 -3.0 -3.7 -3.9 -6.3", 0);
console.log(`${compared} numbers from pictures typed a second time`);

// ---------------------------------------------------------------- the council's Excel files, by the names in their head lines
const RAW = process.env.MEASURES_RAW ?? join(tmpdir(), "de-measures"), before = compared;
const NAMES = { "Integration der Beamtinnen und Beamten": "civil-servants", "Integration der Selbständigen": "self-employed",
  "Renteneintrittsalter nach 2:1-Regel": "age-2to1",
  "Anpassung Nachhaltigkeitsfaktor": "alpha-50", Inflationsanpassung: "prices", "Sicherungsniveau 48 %": "floor-48",
    "Höhere Erwerbsbeteiligung von Frauen": "women",
  "Höhere Nettozuwanderung": "migration", "Höhere Erwerbsbeteiligung von Älteren": "older" };
const HEADS = { Sicherungsniveau: LEVEL, Beitragssatz: RATE, Bundeszuschüsse: "federal_money_share", Rentenausgaben: "pension_spending_share" };
for (const figure of [113, 119, 120, 124, 126]) {
  const file = join(RAW, `Abb${figure}.xlsx`);
  if (!existsSync(file)) { wrong.push(`${file} is missing: run estimates.mjs first`); continue; }
  const part = (p) => execFileSync("unzip", ["-p", file, p], { encoding: "utf8", maxBuffer: 1 << 26 });
  const strings = part("xl/sharedStrings.xml").split("<si>").slice(1).map((s) => [...s.matchAll(/<t(?: [^>]*)?>([^<]*)/g)].map((m) => m[1]).join(""));
  const cells = [...part("xl/worksheets/sheet2.xml").matchAll(/<c r="([A-Z]+)(\d+)"([^>]*?)>(?:(?!<\/c>|<c ).)*?<v>([^<]*)<\/v>/gs)].map(([, col, row, kind,
    v]) => ({ col, row: +row, v: /t="s"/.test(kind) ? strings[+v] : v }));
  let outcome = null, names = new Map();
  const sides = new Map(); // column of the years -> outcome, for files with two tables side by side
  for (const row of [...new Set(cells.map((c) => c.row))]) {
    const here = cells.filter((c) => c.row === row), heads = here.filter((c) => c.v === "Basisszenario" || NAMES[c.v]);
    for (const c of here) { const head = Object.keys(HEADS).find((h) => c.v.startsWith(h) && !NAMES[c.v]); if (head && figure < 120) outcome = HEADS[head]; }
    if (heads.length) { names = new Map(heads.map((c) => [c.col, c.v])); continue; }
    const years = here.filter((c) => /^20\d\d$/.test(c.v));
    for (const [i, y] of years.entries()) {
      if (+y.v < 2024) continue;
      const end = years[i + 1]?.col ?? "ZZ", mine = here.filter((c) => c.col > y.col && c.col < end),
        base = mine.find((c) => names.get(c.col) === "Basisszenario");
      const what = figure < 120 ? outcome : i === 0 ? LEVEL : RATE; // left table: level, right table: rate
      for (const c of mine.filter((c) => c !== base)) {
        const found = rows.filter((r) => r.doc === "svr-2023-24-ch5" && r.id.startsWith(
          `svr-2023-24-ch5-${NAMES[names.get(c.col)]}-`) && r.outcome === what && r.year === y.v);
        compared += 1;
        if (found.length !== 1 || Math.abs(+found[0].without - +base.v / 100) > 1e-7 || Math.abs(
          +found[0].with - +c.v / 100) > 1e-7) wrong.push(`figure ${figure} ${names.get(c.col)} ${what} ${y.v}: ${found.length} rows, ${found[0]?.without} ${found[0]?.with}, file ${base.v} ${c.v}`);
      }
    }
  }
}
console.log(`${compared - before} pairs from the council's Excel files compared by name`);

// ---------------------------------------------------------------- table 24 from the printed page 69
const sheet = (await pages(DOCUMENTS["svr-2023-24-ch5"].url)).find((p) => p.page === 69).text.replace(/\s+/g, " ").replace(/– (?=\d)/g, "-");
const printed = [...sheet.matchAll(/(2035|2060|2080)((?: -?\d,\d){4})(?!,)/g)].map((m) => [m[1], m[2].trim().split(" ").map((n) => Number(n.replace(",",
  ".")))]);
["migration", "women", "older", "civil-servants", "self-employed", "age-2to1", "alpha-50", "prices", "floor-48"].forEach((key, i) => [2035, 2060,
  2080].forEach((y, k) => {
  const [year, four] = printed[i * 3 + k] ?? [];
  if (year !== String(y)) return wrong.push(`table 24: ${key} ${y} not found on the page`);
  four.forEach((n, j) => {
    const found = rows.filter((r) => r.id.startsWith(`svr-2023-24-ch5-${key}-`) && r.year === year && r.outcome === [LEVEL, RATE, "federal_money_share",
      "pension_spending_share"][j]);
    compared += 1;
    if (found.length !== 1 || Math.abs(+found[0].change - n / 100) > 1e-7) wrong.push(`table 24 ${key} ${y}: ${found[0]?.change}, printed ${n}`);
  });
}));
if (wrong.length) { console.error(`${wrong.length} differ:\n${wrong.slice(0, 30).join("\n")}`); process.exit(1); }
console.log(`${compared} numbers in all, no difference`);
