// The old population forecasts of the Federal Statistical Office (Destatis), 9th edition (2000) to 15th (2022): office-old.csv and its two companions.
//   node data/facts/people/extract-office-old.mjs [folder with the raw Excel files]     fetches what is missing, writes the three files, checks them
// People stand at 31 December of the year, births, deaths and net migration are those of the year. from_age and to_age are the first and the last
// full year of age in the group ("20 bis unter 65" is 20,64); to_age is empty for open groups. Tables are read by the code below. What was read from
// running text, an overview or a chart stands in the list at the end; it is looked up again on the named page wherever that page has text.
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";
import { pages } from "../../../tools/source.mjs";

const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = join(HERE, "../../.."), RAW = process.argv[2] ?? mkdtempSync(join(tmpdir(), "office-old-"));
const LIB = "https://www.statistischebibliothek.de/mir/servlets/MCRFileNodeServlet/", OFFICE = "https://www.destatis.de/DE/";
const THEME = `${OFFICE}Themen/Gesellschaft-Umwelt/Bevoelkerung/Bevoelkerungsvorausberechnung/`;
const PRINTED = "as published then", BY = "Claude Opus 5.6";
const DOCS = {
  "kbv9-article-2001": ["Sommer, Entwicklung der Bevölkerung bis 2050. Ergebnisse der 9. Vorausberechnung, Wirtschaft und Statistik 1/2001",
    "2001-01",
    `${LIB}DEAusgabe_derivate_00000238/WistaJanuar01.pdf`],
  "kbv9-saarland-2000": ["Statistisches Landesamt Saarland, Die Entwicklung der saarländischen Bevölkerung 2000 bis 2050 (9. koordinierte Vorausberechnung)",
    "2000-05",
    `${LIB}SLHeft_derivate_00002083/SL_Bericht_AI8_2000-unr_2000-2050_9BV_vF.pdf`],
  "bt-14-8800": ["Schlussbericht der Enquête-Kommission Demographischer Wandel, Drucksache 14/8800", "2002-03-28",
    "https://dserver.bundestag.de/btd/14/088/1408800.pdf"],
  "kbv10-tables-2003": ["Bevölkerungsentwicklung Deutschlands von 2002 bis 2050. Ergebnisse der 10. koordinierten Bevölkerungsvorausberechnung (Variante 5)",
    "2003-06",
    `${LIB}DEMonografie_derivate_00002723/5124202039004.pdf`],
  "kbv10-press-2003": ["Bevölkerung Deutschlands bis 2050. 10. koordinierte Bevölkerungsvorausberechnung, Presseexemplar", "2003-06-06",
    `${LIB}DEMonografie_derivate_00000606/5124201039004.pdf`],
  "kbv10-article-2003": ["Sommer, Bevölkerungsentwicklung bis 2050. Annahmen und Ergebnisse der 10. Vorausberechnung, Wirtschaft und Statistik 8/2003",
    "2003-08",
    `${OFFICE}Methoden/WISTA-Wirtschaft-und-Statistik/2003/08/bevoelkentwicklung-2050-082003.pdf?__blob=publicationFile`],
  "kbv11-tables-2006": ["Bevölkerung Deutschlands bis 2050. Ergebnisse der 11. koordinierten Bevölkerungsvorausberechnung (Excel)", "2006-11-07",
    `${LIB}DEMonografie_derivate_00000597/5124202069005.xls`],
  "kbv11-report-2006": ["11. koordinierte Bevölkerungsvorausberechnung. Annahmen und Ergebnisse", "2006-11",
    `${LIB}DEMonografie_derivate_00000603/5124203069004.pdf`],
  "kbv12-tables-2009": ["Bevölkerung Deutschlands bis 2060. Ergebnisse der 12. koordinierten Bevölkerungsvorausberechnung (Excel)", "2009-11-18",
    `${LIB}DEMonografie_derivate_00000598/5124202099005.xls`],
  "kbv12-report-2009": ["Bevölkerung Deutschlands bis 2060. 12. koordinierte Bevölkerungsvorausberechnung, Begleitmaterial zur Pressekonferenz", "2009-11-18",
    "https://www.bpb.de/system/files/dokument_pdf/12.%20koordinierte%20Bev%C3%B6lkerungsvorausberechnung.pdf"],
  "kbv13-tables-2015": ["Bevölkerung Deutschlands bis 2060. Ergebnisse der 13. koordinierten Bevölkerungsvorausberechnung (Excel)", "2015-04-28",
    `${LIB}DEMonografie_derivate_00001535/5124202159005.xls`],
  "kbv13-report-2015": ["Bevölkerung Deutschlands bis 2060. 13. koordinierte Bevölkerungsvorausberechnung, Presseexemplar", "2015-04-28",
    `${LIB}DEMonografie_derivate_00001975/5124204159004.pdf`],
  "kbv13-update-2017": ["Bevölkerungsentwicklung bis 2060. 13. koordinierte Vorausberechnung, aktualisiert auf Basis 2015 (Excel, corrected 2019-08-02)",
    "2017-03-27",
    `${LIB}DEMonografie_derivate_00002248/5124207179005_Korr02082019.xlsx`],
  "kbv14-tables-2019": ["Bevölkerung Deutschlands bis 2060. Ergebnisse der 14. koordinierten Vorausberechnung, Hauptvarianten 1 bis 9 (Excel)", "2019-06-27",
    `${LIB}DEMonografie_derivate_00002250/5124202199015.xlsx`],
  "kbv14-report-2019": ["Bevölkerung im Wandel. Annahmen und Ergebnisse der 14. koordinierten Bevölkerungsvorausberechnung", "2019-06-27",
    `${LIB}DEMonografie_derivate_00002963/5124204199004.pdf`],
  "kbv15-tables-2022": ["Statistischer Bericht, 15. koordinierte Bevölkerungsvorausberechnung, Deutschland, 2021 bis 2070 (Excel)", "2022-12-02",
    `${THEME}Publikationen/Downloads-Vorausberechnung/statistischer-bericht-bvb-deutschland-2070-5124202219005.xlsx?__blob=publicationFile&v=4`],
  "kbv15-report-2022": ["15. koordinierte Bevölkerungsvorausberechnung, Annahmen und Ergebnisse (web page)", "2022-12-02", `${THEME}begleitheft.html`],
  "kbv-review-2016": ["Pötzsch, (Un-)Sicherheiten der Bevölkerungsvorausberechnungen. Rückblick 1998 bis 2015, WISTA 4/2016", "2016",
    `${LIB}DEMonografie_derivate_00001425/Bevoelkerung.pdf`],
};
// middle: only a variant that the office itself calls "mittlere" or "moderat" as a whole. Its words are the note of the total.
const NO9 = "no variant is called middle; 1 and 2 are the two regular ones: \"zwei Wanderungsvarianten\"";
const EDITIONS = {
  9: { published: "2000-07", base: "1997-12-31", variants: { 1: ["no", NO9], 2: ["no", NO9], 0: ["no", "extra variant: \"Nullvariante\""], "2a": ["no",
    "extra variant: \"Zusatzvariante\", longer lives"] } },
  10: { published: "2003-06-06", base: "2001-12-31", variants: { 1: ["no", "\"niedrigste Bevölkerungszahl\""], 2: ["no", ""], 3: ["no",
    "\"relativ junge Bevölkerung\""], 4: ["no", ""],
    5: ["yes", "\"mittlere Bevölkerung\", \"mittlere Variante (Variante 5)\""], 6: ["no", ""], 7: ["no", "\"relativ alte Bevölkerung\""], 8: ["no", ""],
      9: ["no", "\"höchste Bevölkerungszahl\""] } },
  11: { published: "2006-11-07", base: "2005-12-31", variants: { "1-W1": ["yes", "\"Untergrenze der 'mittleren' Bevölkerung\""], "1-W2": ["yes",
    "\"Obergrenze der 'mittleren' Bevölkerung\""] } },
  12: { published: "2009-11-18", base: "2008-12-31", variants: { "1-W1": ["yes", "\"Untergrenze der 'mittleren' Bevölkerung\""], "1-W2": ["yes",
    "\"Obergrenze der 'mittleren' Bevölkerung\""] } },
  13: { published: "2015-04-28", base: "2013-12-31", variants: { 1: ["no",
    `no variant is called middle; "Kontinuität bei schwächerer Zuwanderung", with 2 "die Grenzen eines Korridors"`],
    2: ["no", `no variant is called middle; "Kontinuität bei stärkerer Zuwanderung", with 1 "die Grenzen eines Korridors"`] } },
  "13-2017": { published: "2017-03-27", base: "2015-12-31", variants: { "2-A": ["no",
    "the only variant; not called middle: \"Kontinuität bei stärkerer Zuwanderung\""] } },
  14: { published: "2019-06-27", base: "2018-12-31", variants: { 1: ["no", "\"Moderate Entwicklung ... bei niedrigem Wanderungssaldo\""],
    2: ["yes", "\"Moderate Entwicklung der Fertilität, Lebenserwartung und Wanderung\""], 3: ["no",
      "\"Moderate Entwicklung ... bei hohem Wanderungssaldo\""] } },
  15: { published: "2022-12-02", base: "2021-12-31", variants: { 1: ["no", "\"Moderate Entwicklung ... bei niedrigem Wanderungssaldo\""],
    2: ["yes", "\"Moderate Entwicklung der Geburtenhäufigkeit, der Lebenserwartung und des Wanderungssaldos\""], 3: ["no",
      "\"Moderate Entwicklung ... bei hohem Wanderungssaldo\""] } },
};

// ---------- reading ----------
/** An old Excel file (BIFF8 in an OLE container): { sheet: [row, row, ...] }, a row is an array of cells. */
function readXls(b) {
  const size = 1 << b.readUInt16LE(30), at = (s) => (s + 1) * size, u32 = (o) => b.readUInt32LE(o), END = 0xfffffffa, table = [];
  for (let i = 0; i < 109; i++) table.push(u32(76 + 4 * i));
  for (let s = u32(68); s < END; s = u32(at(s) + size - 4)) for (let i = 0; i < size / 4 - 1; i++) table.push(u32(at(s) + 4 * i));
  const after = (s) => u32(at(table[Math.floor(s / (size / 4))]) + 4 * (s % (size / 4)));
  const chain = (s) => { const out = []; for (; s < END; s = after(s)) out.push(b.subarray(at(s), at(s) + size)); return Buffer.concat(out); };
  const folder = chain(u32(48)), records = [], sheets = [], words = [];
  let book;
  for (let o = 0; o + 128 <= folder.length; o += 128) {
    if (folder.toString("utf16le", o, o + Math.max(0, folder.readUInt16LE(o + 64) - 2)) === "Workbook") book = chain(folder.readUInt32LE(o + 116)).subarray(0,
      folder.readUInt32LE(o + 120));
  }
  for (let o = 0; o + 4 <= book.length;) { const n = book.readUInt16LE(o + 2); records.push({ o, t: book.readUInt16LE(o), d: book.subarray(o + 4,
    o + 4 + n) }); o += 4 + n; }
  for (let i = 0; i < records.length; i++) {
    const { t, d } = records[i];
    if (t === 0x85) sheets.push({ start: d.readUInt32LE(0), name: d[7] & 1 ? d.toString("utf16le", 8, 8 + 2 * d[6]) : d.toString("latin1", 8, 8 + d[6]) });
    if (t !== 0xfc) continue;
    const parts = [d];
    while (records[i + 1].t === 0x3c) parts.push(records[++i].d);
    let p = 0, o = 8;
    const take = (n) => { let v = 0; for (let k = 0; k < n; k++) { while (o >= parts[p].length) o -= parts[p++].length; v += parts[p][o++] * 2 ** (8 * k);
      } return v; };
    for (let k = d.readUInt32LE(4); k > 0; k--) {
      let n = take(2), f = take(1), extra = (f & 8 ? 4 * take(2) : 0) + (f & 4 ? take(4) : 0), s = "";
      for (; n > 0; n--) {
        if (o >= parts[p].length) { f = parts[++p][0]; o = 1; }
        s += String.fromCharCode(f & 1 ? parts[p].readUInt16LE(o) : parts[p][o]); o += f & 1 ? 2 : 1;
      }
      take(extra); words.push(s);
    }
  }
  const short = (v) => { const q = Buffer.alloc(8); q.writeInt32LE(v & ~3, 4); const x = v & 2 ? v >> 2 : q.readDoubleLE(0); return v & 1 ? x / 100 : x; };
  return Object.fromEntries(sheets.map(({ start, name }) => {
    const rows = [];
    let depth = 0;
    for (let i = records.findIndex((r) => r.o === start); i < records.length; i++) {
      const { t, d } = records[i], set = (c, v) => { (rows[d.readUInt16LE(0)] ??= [])[c] = v; };
      if (t === 0x809) depth += 1;
      if (t === 0x0a && --depth === 0) break;
      if (depth > 1) continue;
      if (t === 0xfd) set(d.readUInt16LE(2), words[d.readUInt32LE(6)]);
      if (t === 0x203 || (t === 6 && d.readUInt16LE(12) !== 0xffff)) set(d.readUInt16LE(2), d.readDoubleLE(6));
      if (t === 0x27e) set(d.readUInt16LE(2), short(d.readInt32LE(6)));
      if (t === 0xbd) for (let c = d.readUInt16LE(2), o = 4; o + 6 <= d.length - 2; o += 6) set(c++, short(d.readInt32LE(o + 2)));
    }
    return [name, Array.from(rows, (r) => Array.from(r ?? [], (c) => (typeof c === "string" ? c.trim() : c ?? "")))];
  }));
}
/** A new Excel file, read by the project's own reader: columns by letter become an array. */
function readXlsx(file) {
  const code = "import sys, json; sys.path.insert(0, sys.argv[1]); from xlsx import book; print(json.dumps(book(sys.argv[2])))";
  const sheets = JSON.parse(execFileSync("python3", ["-c", code, join(ROOT, "tools/places"), file], { encoding: "utf8", maxBuffer: 1 << 28 }));
  const column = (l) => [...l].reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0) - 1;
  return Object.fromEntries(Object.entries(sheets).map(([name, rows]) => [name.trim(), rows.map((r) => {
    const out = [];
    for (const [l, v] of Object.entries(r)) out[column(l)] = /^-?[\d.]+(E-?\d+)?$/.test(v) ? +v : v;
    return Array.from(out, (c) => c ?? "");
  })]));
}
const BOOKS = {};
async function workbook(doc) {
  if (BOOKS[doc]) return BOOKS[doc];
  const url = DOCS[doc][2], file = join(RAW, `${doc}${/\.xlsx/.test(url) ? ".xlsx" : ".xls"}`);
  if (!existsSync(file)) {
    const answer = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (research, source check)" } });
    if (!answer.ok) throw new Error(`${url}: status ${answer.status}`);
    mkdirSync(RAW, { recursive: true }); writeFileSync(file, Buffer.from(await answer.arrayBuffer()));
  }
  return (BOOKS[doc] = file.endsWith("x") ? readXlsx(file) : readXls(readFileSync(file)));
}
const textOf = async (doc, page) => (await pages(DOCS[doc][2])).find((p) => p.page === page).text;
const german = (s) => [...s.matchAll(/(?<![\d,])\d{1,3}(?: \d{3})*,\d/g)].map((m) => +m[0].replace(/ /g, "").replace(",", "."));

// ---------- rows ----------
const people = [], assumed = [], problems = [], SEX = { m: "men", w: "women", i: "all" };
const wanted = (y) => (y >= 1997 && y <= 2030) || (y <= 2070 && y % 10 === 0);
function add(edition, variant, year, figure, from, to, sex, thousands, doc, page, note = "") {
  if (!wanted(year)) return;
  if (typeof thousands !== "number"
    || !Number.isFinite(thousands)) throw new Error(`no number: ${edition} ${variant} ${year} ${figure} ${from}-${to} (${page})`);
  const { published, base, variants } = EDITIONS[edition], [middle, words] = variants[variant], persons = Math.round(thousands * 1000);
  const same = people.find((r) => r.edition === String(edition) && r.variant === String(variant) && r.year === year && r.figure === figure && r.from === from
    && r.to === to && r.sex === sex);
  if (same) { if (Math.abs(same.persons - persons) > 1000)
    problems.push(`${edition} ${variant} ${year} ${figure} ${from}-${to} ${sex}: ${same.persons} and ${persons}`); return; }
  const whole = figure === "people" && to === "" && from === 0 && sex === "all";
  people.push({ edition: String(edition), published, base, variant: String(variant), middle, year, figure, from, to, sex, persons, doc, page, note: [note,
    whole ? words : ""].filter(Boolean).join("; ") });
}
/** "20 bis unter 65 Jahre", "20 - 65", "unter 20", "65 und mehr", "95 u. älter": first and last full year of age. */
function ages(label) {
  const s = String(label).replace(/\s+/g, " ").trim(), n = (s.match(/\d+/g) ?? []).map(Number);
  if (/^(Insgesamt|Bevölkerungsstand)$/i.test(s)) return [0, ""];
  if (/^unter \d+( Jahre)?$/.test(s)) return [0, n[0] - 1];
  if (/^\d+ (-|bis unter) \d+( Jahre)?$/.test(s)) return [n[0], n[1] - 1];
  if (/^\d+ (Jahre )?(und|u\.) ?(mehr|älter|m\.)$/.test(s)) return [n[0], ""];
  return null;
}

/** Edition 9, table on page 27: rows of a variant in the order of the years, first the part for Germany. */
async function ninth() {
  const doc = "kbv9-article-2001", text = (await textOf(doc, 27)).split("Früheres Bundesgebiet")[0];
  const table = (variant, year, n) => { for (const [i, [from, to]] of [[0, [0, ""]], [1, [0, 19]], [3, [20, 59]], [5, [60, ""]]]) add(9, variant, year,
    "people", from, to, "all", n[i], doc, 27); };
  const start = german(text.split("Basisbevölkerung")[1].split("Variante")[0]);
  for (const part of text.split(/\nVariante /).slice(1)) {
    const variant = part.split("\n")[0].trim(), rows = part.split("\n").slice(1).map(german).filter((r) => r.length === 10);
    if (rows.length !== 5) throw new Error(`9th, variant ${variant}: ${rows.length} rows`);
    table(variant, 1997, start);
    rows.forEach((r, i) => table(variant, 2010 + 10 * i, r));
  }
}
/** Edition 10: all nine variants for every tenth year (pages 5 and 8 of the article), variant 5 for every year (tables of June 2003). */
async function tenth() {
  for (const [page, limit] of [[5, 60], [8, 65]]) {
    const doc = "kbv10-article-2003", text = await textOf(doc, page), start = german(text.split("Basisbevölkerung")[1].split("Variante")[0]);
    for (const part of text.split(/\nVariante /).slice(1)) {
      const variant = part[0], rows = part.split("\n").slice(1).map(german).filter((r) => r.length === 10);
      if (rows.length !== 5) throw new Error(`10th, variant ${variant}: ${rows.length} rows`);
      [start, ...rows].forEach((n, i) => {
        for (const [k, from, to] of [[0, 0, ""], [1, 0, 19], [3, 20, limit - 1], [5, limit, ""]]) add(10, variant, i ? 2000 + 10 * i : 2001, "people", from,
          to, "all", n[k], doc, page);
      });
    }
  }
  const doc = "kbv10-tables-2003", lines = [];
  for (const page of [3, 4, 5, 6, 7, 8]) for (const l of (await textOf(doc, page)).split("\n")) if (/^[iw] [\d ,]+$/.test(l)) lines.push([l[0], page,
    german(l)]);
  for (const sex of ["i", "w"]) {
    const own = lines.filter((l) => l[0] === sex);
    if (own.length !== 98 || own.some((l) => l[2].length !== 10)) throw new Error(`10th, variant 5: ${own.length} lines for ${sex}`);
    for (let k = 0; k < 49; k++) {
      const [, p1, a] = own[k], [, p2, b] = own[k + 49], year = 2002 + k;
      if (wanted(year)) sums(`10 variant 5 ${year} ${sex}`, a[0], [...a.slice(1), ...b], 1);
      add(10, 5, year, "people", 0, "", SEX[sex], a[0], doc, p1);
      for (let g = 0; g < 9; g++) { add(10, 5, year, "people", 5 * g, 5 * g + 4, SEX[sex], a[g + 1], doc, p1); add(10, 5, year, "people", 45 + 5 * g,
        49 + 5 * g, SEX[sex], b[g], doc, p2); }
      add(10, 5, year, "people", 90, "", SEX[sex], b[9], doc, p2);
    }
  }
}
function sums(name, total, parts, slack) {
  checked.sums += 1;
  const gap = Math.abs(total - parts.reduce((a, b) => a + b, 0));
  checked.worst = Math.max(checked.worst, gap);
  if (gap > slack) problems.push(`${name}: groups miss the total by ${gap.toFixed(1)} thousand`);
}
/** The first year of these editions does not follow from the printed starting people:
 * 14 prints an average of 2018; for 11 and 12 the office gives no reason. */
const known = { 11: true, 12: true, 14: true }, expected = [];
const checked = { sums: 0, worst: 0, balance: 0, worstBalance: 0, looked: 0 };

/** Editions 11 to 13: five-year groups by sex for every year (sheet AG), wide groups (AQ), births, deaths and net migration (NBB). */
async function byGroups(edition, doc, sheetsOf) {
  const book = await workbook(doc);
  for (const variant of Object.keys(EDITIONS[edition].variants)) {
    const [wide, five, moves] = sheetsOf(variant).map((n) => { const s = book[n]; if (!s) throw new Error(`${doc}: no sheet ${n}`); return [`sheet ${n}`, s];
      });
    const head = wide[1].findIndex((r) => r.filter((c) => c > 1990 && c < 2100 || /^20\d\d( 1)?$/.test(c)).length >= 5),
      years = wide[1][head].map((c) => parseInt(c, 10));
    for (const r of wide[1].slice(head + 1)) {
      const group = ages(r[0]);
      if (group && /^1 ?000/.test(r[1])) years.forEach((y, c) => { if (y) add(edition, variant, y, "people", ...group, "all", r[c], doc, wide[0]); });
    }
    const top = five[1].findIndex((r) => r.includes("0 - 5")), groups = five[1][top].map((c, i) => [i, ages(c)]).filter((g) => g[1]);
    if (groups.length !== (edition === "13-2017" ? 19 : 20)) throw new Error(`${doc} ${five[0]}: ${groups.length} groups`);
    const at = groups[0][0];
    each(five[1].slice(top + 1), at - 2, (year, sex, r) => {
      if (wanted(year)) sums(`${edition} ${variant} ${year} ${sex}`, r[at - 1], groups.map(([c]) => r[c]), edition === 11 ? 15 : 12);
        // the 11th added up rounded single ages
      add(edition, variant, year, "people", 0, "", sex, r[at - 1], doc, five[0]);
      for (const [c, [from, to]] of groups) add(edition, variant, year, "people", from, to, sex, r[c], doc, five[0]);
    });
    const title = moves[1].find((r) => r.includes("Lebendgeborene")), column = (w) => title.indexOf(w), first = column("Lebendgeborene");
    each(moves[1], first - 1, (year, sex, r) => {
      for (const [figure, c] of [["births", first], ["deaths", column("Gestorbene")], ["migration", column("Wanderungssaldo")]]) add(edition, variant, year,
        figure, "", "", sex, r[c], doc, moves[0]);
    });
  }
}
/** Rows in threes: men, women, all; the year stands only in the first. */
function each(rows, mark, use) {
  let year = 0;
  for (const r of rows) { if (/^20\d\d/.test(r[0])) year = parseInt(r[0], 10); if (year && SEX[r[mark]]) use(year, SEX[r[mark]], r); }
}
const AVERAGE = "estimated average of the year 2018, not 31 December (\"geschätzter Jahresdurchschnitt\")";
/** Edition 14: wide groups for every tenth year, single ages for every year (added up to five-year groups here). */
async function fourteenth() {
  const doc = "kbv14-tables-2019", book = await workbook(doc);
  for (const variant of Object.keys(EDITIONS[14].variants)) {
    const wide = book[`V${variant}_Quotienten`], years = wide.find((r) => r.filter((c) => /^20\d\d( 1)?$/.test(String(c))).length >= 5).map((c) => parseInt(c,
      10));
    let unit = "";
    for (const r of wide) {
      if (!r[0] && r[1]) unit = r[1];
      const group = ages(r[0]);
      if (group && unit === "in 1000") years.forEach((y, c) => { if (y) add(14, variant, y, "people", ...group, "all", r[c], doc,
        `sheet V${variant}_Quotienten`, y === 2018 ? AVERAGE : ""); });
    }
    const single = book[`V${variant}_Alter`], line = single.find((r) => r.filter((c) => c > 2000 && c < 2100).length > 30), parts = { Insgesamt: "all",
      Männlich: "men", Weiblich: "women" };
    let sex = "", total;
    const five = {};
    for (const r of single) {
      if (parts[r[1]]) { sex = parts[r[1]]; continue; }
      if (!sex) continue;
      if (/^(Insgesamt|Männlich|Weiblich|Zusammen)$/.test(r[0])) { total = r; continue; }
      const age = parseInt(r[0], 10);
      if (Number.isInteger(age) && r.length > 30) line.forEach((y, c) => { if (y) ((five[`${sex} ${c}`] ??= { y, sex, total: total[c],
        n: Array(20).fill(0) }).n[Math.min(19, Math.floor(age / 5))] += r[c]); });
    }
    for (const { y, sex: s, total: t, n } of Object.values(five)) {
      if (!wanted(y)) continue;
      sums(`14 ${variant} ${y} ${s}`, t, n, 60);
      add(14, variant, y, "people", 0, "", s, t, doc, `sheet V${variant}_Alter`);
      n.forEach((v, g) => add(14, variant, y, "people", 5 * g, g === 19 ? "" : 5 * g + 4, s, v, doc, `sheet V${variant}_Alter`, "sum of rounded single ages"));
    }
    flows(14, variant, doc, `V${variant}_NBB`, book[`V${variant}_NBB`], (r) => parts[r[1]]);
  }
}
/** Births, deaths and net migration in blocks: all, men, women. */
function flows(edition, variant, doc, name, rows, block) {
  const title = rows.find((r) => r.includes("Lebendgeborene"));
  let sex = "";
  for (const r of rows) {
    if (block(r)) sex = block(r);
    if (sex && r[0] > 2000 && r[0] < 2100) for (const [figure, w] of [["births", "Lebendgeborene"], ["deaths", "Gestorbene"], ["migration",
      "Wanderungssaldo"]]) {
      add(edition, variant, r[0], figure, "", "", sex, r[title.indexOf(w)], doc, `sheet ${name}`);
    }
  }
}
/** Edition 15: wide groups for every fifth year, births, deaths and net migration for every year. */
async function fifteenth() {
  const doc = "kbv15-tables-2022", book = await workbook(doc);
  for (const variant of Object.keys(EDITIONS[15].variants)) {
    const a = `csv-12421-${String(2 * variant).padStart(2, "0")}`, b = `12421-${String(2 * variant + 1).padStart(2, "0")}`;
    for (const [, v, year, age, value, unit] of book[a].slice(1)) {
      if (String(v) !== variant) throw new Error(`${a} holds variant ${v}`);
      if (/in 1000/.test(unit) && ages(age)) add(15, variant, year, "people", ...ages(age), "all", value, doc, `sheet ${a}`);
    }
    if (!book[b].some((r) => new RegExp(`Variante: ${variant}$`).test(r[0]))) throw new Error(`${b} is not variant ${variant}`);
    for (const r of book[b]) {
      if (!(r[0] > 2000 && r[0] < 2100) || r.length < 13) continue;
      [["births", 1], ["deaths", 4], ["migration", 10]].forEach(([figure, c]) => ["all", "men", "women"].forEach((sex, k) => add(15, variant, r[0], figure,
        "", "", sex, r[c + k], doc, `sheet ${b}`)));
    }
  }
}

// ---------- read by hand from text, overviews and charts ----------
const LIFE = "life expectancy at birth", LIFE65 = "life expectancy at 65", LIFE60 = "life expectancy at 60", BIRTHS = "births per woman",
  OLD = "people of 65 and older per person of 20 to 64";
const DEFICIT = "births minus deaths", MOVES = "net migration";
/** note starting with "chart": read from a picture. note starting with "worked out": not printed as such. Only the others are looked up on the page. */
function assume(edition, variants, figure, sex, values, doc, page, note = "") {
  for (const variant of variants) for (const [year, value] of Object.entries(values)) assumed.push({ edition: String(edition), variant: String(variant),
    figure, sex, year, value, doc, page, note });
}
/** men and women as [birth, 65] or [birth, 65, 60] for one year */
function lives(edition, variants, year, men, women, doc, page, note = "") {
  for (const [sex, v] of [["men", men], ["women", women]]) [LIFE, LIFE65, LIFE60].forEach((f, i) => { if (v[i]) assume(edition, variants, f, sex, {
    [year]: v[i] }, doc, page, note); });
}
const span = (from, to, value) => Object.fromEntries(Array.from({ length: to - from + 1 }, (_, i) => [from + i, value]));
function byHand() {
  const n9 = "kbv9-article-2001", all9 = ["1", "2", "0", "2a"],
    west = "West Germany, life table 1996/98; at the start the East was 2 years (men) and 1 year (women) lower";
  assume(9, all9, BIRTHS, "women", { 1997: 1.37 }, "kbv-review-2016", 6, "starting value");
  assume(9, all9, BIRTHS, "women", { 2050: 1.4 }, n9, 24, "constant; the East reaches it in 2005, two states in 2010");
  lives(9, all9, "1996-1998", [74.4, 15.3, 18.9], [80.5, 19.0, 23.2], n9, 25, west);
  lives(9, ["1", "2", "0"], 2025, [76.2, 16.4, 20.2], [82.6, 20.8, 25.1], n9, 25);
  lives(9, ["1", "2", "0"], 2035, [77.0, 16.9, 20.8], [83.5, 21.5, 25.8], n9, 25);
  lives(9, ["1", "2", "0"], 2050, [78.1, 17.7, 21.6], [84.5, 22.3, 26.7], n9, 25);
  lives(9, ["2a"], 2050, [80.1, 0, 23.1], [86.4, 0, 28.4], n9, 26);
  assume(9, ["1"], OLD, "all", { 1997: 0.25, 2000: 0.27, 2010: 0.33, 2020: 0.37, 2030: 0.49, 2040: 0.56, 2050: 0.56 }, n9, 30,
    "chart, numbers printed on the bars");
  assume(9, ["2"], OLD, "all", { 1997: 0.25, 2000: 0.27, 2010: 0.33, 2020: 0.36, 2030: 0.46, 2040: 0.53, 2050: 0.52 }, n9, 30,
    "chart, numbers printed on the bars");
  assume(9, ["2a"], OLD, "all", { 2050: 0.56 }, n9, 30, "chart, numbers printed on the bars");
  assume(9, ["1", "2"], DEFICIT, "all", { 2003: -200000 }, n9, 28);
  assume(9, ["2"], DEFICIT, "all", { 2008: -285000, 2020: -400000, 2040: -590000, 2050: -640000 }, n9, 28, "\"etwa\"");
  // Net migration. The article prints 1998 (Germans 80,000, foreigners -50,000), 2003, 2008 and 2040; the Bundestag every tenth year; the steps between are
  // those of the Saarland, whose share is the same in every year (Germans 700 of 50,000, foreigners 1,835 of 100,000).
  const steps = "worked out from the Saarland's fixed share of German and foreign migration";
  assume(9, all9, MOVES, "all", { 1998: 30000 }, n9, 26, "worked out: Germans +80,000, foreigners -50,000");
  assume(9, ["1", "2", "2a"], MOVES, "all", { 2000: 90000, 2001: 110000, 2002: 130000 }, "kbv9-saarland-2000", 3, steps);
  assume(9, ["1"], MOVES, "all", { 2003: 150000 }, n9, 26);
  assume(9, ["2", "2a"], MOVES, "all", { 2003: 150000 }, "kbv9-saarland-2000", 3, steps);
  assume(9, ["1"], MOVES, "all", { ...span(2004, 2005, 150000), ...span(2006, 2009, 140000), ...span(2011, 2019, 130000), ...span(2021, 2029, 115000) },
    "kbv9-saarland-2000", 3, steps);
  assume(9, ["2", "2a"], MOVES, "all", { 2004: 170000, 2005: 190000, 2006: 200000, 2007: 220000, 2009: 240000, ...span(2011, 2019, 230000), ...span(2021,
    2029, 215000) }, "kbv9-saarland-2000", 3, steps);
  assume(9, ["2", "2a"], MOVES, "all", { 2008: 240000 }, n9, 26);
  assume(9, ["1"], MOVES, "all", { 2010: 130000, 2020: 115000, 2030: 105000, 2040: 100000, 2050: 100000 }, "bt-14-8800", 144,
    "column I of the government's model, \"entsprechen\" those of the 9th");
  assume(9, ["2", "2a"], MOVES, "all", { 2010: 230000, 2020: 215000, 2030: 205000, 2040: 200000, 2050: 200000 }, "bt-14-8800", 144,
    "column II of the government's model, \"entsprechen\" those of the 9th");

  const n10 = "kbv10-article-2003", w1 = ["1", "4", "7"], w2 = ["2", "5", "8"], w3 = ["3", "6", "9"], any = [...w1, ...w2, ...w3];
  assume(10, any, BIRTHS, "women", { 2001: 1.35, 2010: 1.4 }, n10, 2, "constant from 2010");
  lives(10, any, "1999-2001", [75.1, 15.8, 19.5], [81.1, 19.4, 23.7], n10, 2, "life table");
  lives(10, ["1", "2", "3"], 2050, [78.9, 18.0, 22.0], [85.7, 23.3, 27.7], n10, 2, "L1");
  lives(10, ["4", "5", "6"], 2050, [81.1, 19.6, 23.7], [86.6, 23.6, 28.2], n10, 2, "L2, \"mittlere Annahme\"");
  lives(10, ["7", "8", "9"], 2050, [82.6, 20.7, 24.9], [88.1, 24.8, 29.4], n10, 2, "L3");
  assume(10, ["5"], DEFICIT, "all", { 2010: -213000, 2020: -296000, 2030: -429000, 2040: -505000, 2050: -576000 }, "kbv10-press-2003", 29,
    "chart, numbers printed on the bars");
  const chart = "chart, height read by eye to 10,000; fits the printed sum of 860,000 Germans and the change of the population", start = { 2003: 80, 2004: 70,
    2005: 50, ...span(2006, 2009, 40) };
  const text = "worked out from the text: Germans 30,000 from 2010, 15,000 from 2020, 5,000 from 2030, none from 2040, plus the foreigners of the assumption";
  const late = { ...span(2010, 2019, 30), ...span(2020, 2029, 15), 2030: 5, 2040: 0, 2050: 0 };
  for (const [variants, foreign] of [[w1, () => 100], [w2, () => 200], [w3, (y) => (y > 2010 ? 300 : 200)]]) {
    const plus = (o) => Object.fromEntries(Object.entries(o).map(([y, v]) => [y, 1000 * (v + foreign(+y))]));
    assume(10, variants, MOVES, "all", plus(start), "kbv10-press-2003", 26, chart);
    assume(10, variants, MOVES, "all", plus(late), n10, 3, text);
  }

  const both = ["1-W1", "1-W2"];
  assume(11, both, BIRTHS, "women", { 2005: 1.34, 2025: 1.37 }, "kbv-review-2016", 6, "constant from 2025; the report says \"annähernd konstant bei 1,4\"");
  lives(11, both, "2002-2004", [75.9, 0, 20.0], [81.5, 0, 24.1], "kbv11-report-2006", 20, "life table; at 65 not printed");
  lives(11, both, 2050, [83.5, 0, 25.3], [88.0, 0, 29.1], "kbv11-report-2006", 20, "L1, \"Basisannahme\"; at 65 not printed");
  assume(12, both, BIRTHS, "women", { 2008: 1.37, 2020: 1.4 }, "kbv-review-2016", 6, "constant from 2020; \"annähernde Konstanz\"");
  lives(12, both, "2006-2008", [77.2, 17.1], [82.4, 20.4], "kbv12-report-2009", 32, "life table");
  lives(12, both, 2060, [85.0, 22.3], [89.2, 25.5], "kbv12-report-2009", 32, "L1, \"Basisannahme\"");
  assume(13, ["1", "2"], BIRTHS, "women", { 2013: 1.42, 2028: 1.43 }, "kbv-review-2016", 6, "the report says 1.4 for both; \"annähernde Konstanz\"");
  lives(13, ["1", "2"], "2010-2012", [77.7, 17.5], [82.8, 20.7], "kbv13-report-2015", 15, "life table");
  lives(13, ["1", "2"], 2060, [84.8, 22.0], [88.8, 25.0], "kbv13-report-2015", 15, "L1, \"moderater Anstieg\"");
  assume("13-2017", ["2-A"], BIRTHS, "women", { 2060: 1.5 }, "kbv13-update-2017", "sheet Annahmen", "\"annähernde Konstanz\"");
  lives("13-2017", ["2-A"], 2060, [84.7], [88.6], "kbv13-update-2017", "sheet Annahmen", "\"moderater Anstieg\"; at 65 not printed");
  const three = ["1", "2", "3"];
  assume(14, three, BIRTHS, "women", { 2017: 1.57, 2060: 1.55 }, "kbv14-report-2019", 15, "G2, \"moderate Entwicklung\"");
  lives(14, three, "2015-2017", [78.4, 17.8], [83.2, 21.0], "kbv14-report-2019", 15, "life table");
  lives(14, three, 2060, [84.4, 21.8], [88.1, 24.5], "kbv14-report-2019", 15, "L2, \"moderater Anstieg\"");
  assume(15, three, BIRTHS, "women", { 2021: 1.58, 2022: 1.48, 2032: 1.55 }, "kbv15-report-2022", 3, "G2, \"moderate Entwicklung\"; constant from 2032");
  lives(15, three, "2019-2021", [78.5, 17.8], [83.4, 21.1], "kbv15-report-2022", 7, "life table");
  lives(15, three, 2070, [84.6, 21.7], [88.2, 24.6], "kbv15-report-2022", 7, "L2, \"moderater Anstieg\"");
}
/** The yearly net migration of the tables is an assumption, that of editions 9 and 10 belongs into the main file as well. */
function shareMigration() {
  for (const r of people.filter((p) => p.figure === "migration" && p.sex === "all")) {
    assumed.push({ edition: r.edition, variant: r.variant, figure: MOVES, sex: "all", year: String(r.year), value: r.persons, doc: r.doc, page: r.page,
      note: r.year === +r.base.slice(0, 4) ? "result, not assumed" : "" });
  }
  for (const a of assumed.filter((r) => r.figure === MOVES && /^(9|10)$/.test(r.edition))) add(a.edition, a.variant, +a.year, "migration", "", "", "all",
    a.value / 1000, a.doc, a.page, a.note);
}

// ---------- checks ----------
async function check() {
  const get = (e, v, y, figure, from = "", to = "", sex = "all") => people.find((r) => r.edition === e && r.variant === v && r.year === y
    && r.figure === figure && r.from === from && r.to === to && r.sex === sex)?.persons;
  for (const [e, { base, variants }] of Object.entries(EDITIONS)) for (const v of Object.keys(variants)) for (let y = 1997; y <= 2070; y++) {
    const all = get(e, v, y, "people", 0, "");
    if (all === undefined) continue;
    for (const limit of [60, 65, 67]) {
      const young = get(e, v, y, "people", 0, 19), mid = get(e, v, y, "people", 20, limit - 1), old = get(e, v, y, "people", limit, "");
      if (mid !== undefined && old !== undefined) sums(`${e} ${v} ${y} limit ${limit}`, all / 1000, [young / 1000, mid / 1000, old / 1000], 2.1);
      const fives = Array.from({ length: 20 }, (_, g) => get(e, v, y, "people", 5 * g, 5 * g + 4)).slice(limit / 5);
      if (limit === 65 && old !== undefined && get(e, v, y, "people", 65, 69) !== undefined) {
        const open = get(e, v, y, "people", 95, "") ?? get(e, v, y, "people", 90, "");
        sums(`${e} ${v} ${y} five-year groups against 65 and older`, old / 1000, [...fives.filter((x) => x !== undefined), open].map((x) => x / 1000), 12);
      }
    }
    const before = get(e, v, y - 1, "people", 0, ""), [b, d, m] = ["births", "deaths", "migration"].map((f) => get(e, v, y, f));
    if (before !== undefined && b !== undefined && y > +base.slice(0, 4)) {
      const gap = Math.abs(all - before - b + d - m) / 1000;
      checked.balance += 1; checked.worstBalance = Math.max(checked.worstBalance, gap);
      if (gap > 3.1) (y === +base.slice(0, 4) + 1
        && known[e] ? expected : problems)
      .push(`${e} ${v} ${y}: births, deaths and migration miss the change of the population by ${gap.toFixed(1)} thousand`);
    }
  }
  const real = JSON.parse(readFileSync(join(HERE, "DE.json"), "utf8")).population, lines = [];
  for (const [e, { base, variants }] of Object.entries(EDITIONS)) {
    const y = +base.slice(0, 4), v = Object.keys(variants).at(-1), next = String(y + 1), total = (from, to) => ["men", "women"].reduce((s,
      x) => s + real[x][next].slice(from, to).reduce((a, n) => a + n, 0), 0);
    const parts = [[0, ""], [0, 19], [20, 64], [65, ""], [20, 59], [60, ""]].map(([f, t]) => [f, t, get(e, v, y, "people", f, t)]).filter((p) => p[2]);
    const gaps = parts.map(([f, t, n]) => [`${f}${t === "" ? "+" : `-${t}`}`, 100 * (n / total(f, t === "" ? undefined : t + 1) - 1)]);
    for (const [name, g] of gaps) if (Math.abs(g) > 0.5) (e === "14" ? expected : problems)
      .push(`edition ${e}: starting people ${name} differ by ${g.toFixed(2)}% from DE.json at 1 January ${next}`);
    lines.push(`  ${e.padEnd(8)} ${gaps.map(([name, g]) => `${name} ${g.toFixed(2)}%`).join(", ")}`);
  }
  console.log(`starting people against DE.json on the day after:\n${lines.join("\n")}`);
  for (const a of assumed) {
    if (typeof a.page !== "number" || a.doc === "kbv10-press-2003" || /^(chart|worked out)/.test(a.note)) continue;
    const text = (await textOf(a.doc, a.page)).replace(/\s+/g, " "), n = Math.abs(a.value), whole = String(n).replace(/\B(?=(\d{3})+$)/g, " ");
    const forms = n >= 1000 ? [whole, String(n / 1000)] : [1, 2].map((d) => n.toFixed(d).replace(".", ","));
    checked.looked += 1;
    if (!forms.some((f) => new RegExp(`(?<![\\d,])${f}(?!\\d|,\\d)`).test(text)))
      problems.push(`not on page ${a.page} of ${a.doc}: ${a.value} (${a.edition} ${a.variant} ${a.figure} ${a.year})`);
  }
}

// ---------- writing ----------
const cell = (v) => (/[",\n]/.test(String(v)) ? `"${String(v).replaceAll('"', '""')}"` : v),
  csv = (rows) => `${rows.map((r) => r.map(cell).join(",")).join("\n")}\n`;
const rank = (r) => Object.keys(EDITIONS).sort((a, b) => parseFloat(a) - parseFloat(b) || a.length - b.length).indexOf(r.edition);
byHand();
await ninth();
await tenth();
await byGroups(11, "kbv11-tables-2006", (v) => [`Variante ${v} AQ`, `Variante ${v} AG`, `Variante ${v} NBB`]);
await byGroups(12, "kbv12-tables-2009", (v) => [`Variante ${v} AQ`, `Variante ${v} AG`, `Variante ${v} NBB`]);
await byGroups(13, "kbv13-tables-2015", (v) => [`Variante ${v}_AQ`, `Variante ${v} AG`, `Variante ${v} NBB`]);
await byGroups("13-2017", "kbv13-update-2017", (v) => [`Variante ${v}_D_AQ`, `Variante ${v} D AG`, `Variante ${v} D NBB`]);
await fourteenth();
await fifteenth();
shareMigration();
people.sort((a, b) => rank(a) - rank(b)); // stable: keeps the order of the tables within an edition
assumed.sort((a, b) => rank(a) - rank(b) || (a.figure < b.figure ? -1 : a.figure > b.figure ? 1 : 0)
  || (a.variant < b.variant ? -1 : a.variant > b.variant ? 1 : 0)
  || (a.sex < b.sex ? -1 : a.sex > b.sex ? 1 : 0) || parseInt(a.year, 10) - parseInt(b.year, 10));
writeFileSync(join(HERE, "office-old.csv"), csv([["edition", "published", "base", "variant", "middle", "year", "figure", "from_age", "to_age", "sex",
  "persons", "doc", "page", "note"],
  ...people.map((r) => [r.edition, r.published, r.base, r.variant, r.middle, r.year, r.figure, r.from, r.to, r.sex, r.persons, r.doc, r.page, r.note])]));
writeFileSync(join(HERE, "office-old.assumptions.csv"), csv([["edition", "variant", "middle", "figure", "sex", "year", "value", "doc", "page", "note"],
  ...assumed.map((r) => [r.edition, r.variant, EDITIONS[r.edition].variants[r.variant][0], r.figure, r.sex, r.year, r.value, r.doc, r.page, r.note])]));
writeFileSync(join(HERE, "office-old.documents.csv"), csv([["doc", "title", "published", "entered", "url", "mark", "read_by", "checked_by"],
  ...Object.entries(DOCS).map(([doc, [title, published, url]]) => [doc, title, published, "2026-12-26", url, PRINTED,
    `${BY} (${/tables|update/.test(doc) ? "script" : "script and by hand"})`, ""])]));
await check();
console.log(`${people.length} figures, ${assumed.length} assumptions, ${Object.keys(DOCS).length} documents`);
console.log(`${checked.sums} sums of age groups, largest gap ${checked.worst.toFixed(1)} thousand; `
  + `${checked.balance} yearly balances, largest gap ${checked.worstBalance.toFixed(1)} thousand; `
  + `${checked.looked} hand-read values looked up on their page`);
console.log(`known and left as printed:\n  ${expected.join("\n  ")}`);
console.log(problems.length ? `${problems.length} problems:\n  ${problems.join("\n  ")}` : "no problems");
