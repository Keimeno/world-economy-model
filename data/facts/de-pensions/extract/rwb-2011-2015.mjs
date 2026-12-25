// Reads the official reasons for the German pension value of 1 July, 2011 to 2015, and writes the figures of the calculation.
//   node data/facts/de-pensions/extract/rwb-2011-2015.mjs
// A figure is found by the words around it. Some results stand only in typeset formulas, which the page text scrambles. Those are typed from the picture of
// the page (TYPED), refused unless the page text holds their digits, and marked in the note. rwb-2011-2015.check.mjs checks the calculation.
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pages } from "../../../../tools/source.mjs";

const HOME = join(import.meta.dirname, ".."), GROUP = "rwb-2011-2015", ENTERED = "2026-12-25";
const READER = "Claude Opus 5.6 (script, formulas from pictures)";
const DOCS = [
  { y: 2011, paper: "203/11", gazette: "BJNR103900011" },
  { y: 2012, paper: "221/12", gazette: "BJNR138900012" },
  { y: 2013, paper: "287/13", gazette: "BJNR157400013" },
  { y: 2014, paper: "187/14", gazette: "BJNR074600014" },
  { y: 2015, paper: "206/15", gazette: "BJNR096500015" },
];
const paperUrl = ({ y, paper }) => `https://dserver.bundestag.de/brd/${y}/0${paper.replace("/", "-")}.pdf`;
const gazetteUrl = ({ y, gazette }) => `https://www.gesetze-im-internet.de/rwbestv_${y}/${gazette}.html`;

const W = "DE-W", E = "DE-E", DE = "DE", NOW = "1 July of the regulation";
/** Typed from the pictures: figure, place, about, page, number as printed. */
const TYPED = {
  2011: [
    ["pensioners_per_contributor", DE, 2009, 15, "0,5438"], ["pensioners_per_contributor", DE, 2010, 15, "0,5537"],
    ["saving_share", DE, 2009, 16, "2,5"], ["saving_share", DE, 2010, 16, "3,0"], ["rate_factor", DE, NOW, 16, "0,9936"],
    ["pay_before_last_adjusted", W, 2009, 16, "28.414"], ["pay_factor", W, NOW, 16, "1,0310"], ["adjustment_factor", W, NOW, 17, "1,0199"],
    ["pay_before_last_adjusted", E, 2009, 17, "23.017"], ["pay_factor", E, NOW, 18, "1,0255"], ["adjustment_factor", E, NOW, 18, "1,0141"],
    ["catch_up_step", E, NOW, 21, "1,0041"],
  ],
  2012: [
    ["pensioners_per_contributor", DE, 2010, 15, "0,5537"], ["pensioners_per_contributor", DE, 2011, 15, "0,5075"],
    ["saving_share", DE, 2010, 16, "3,0"], ["saving_share", DE, 2011, 16, "3,5"], ["rate_factor", DE, NOW, 17, "0,9935"],
    ["pay_before_last_adjusted", W, 2010, 16, "29.498"], ["pay_factor", W, NOW, 17, "1,0295"],
    ["pay_before_last_adjusted", E, 2010, 18, "23.533"], ["pay_factor", E, NOW, 18, "1,0228"], ["catch_up_factor_unlimited", E, NOW, 19, "1,0041"],
  ],
  2013: [
    ["pensioners_per_contributor", DE, 2011, 19, "0,5075"], ["pensioners_per_contributor", DE, 2012, 19, "0,5221"],
    ["saving_share", DE, 2011, 20, "3,5"], ["saving_share", DE, 2012, 20, "4,0"],
    ["pay_before_last_adjusted", W, 2011, 20, "30.868"], ["pay_factor", W, NOW, 21, "1,0150"],
    ["pay_before_last_adjusted", E, 2011, 22, "23.809"], ["pay_factor", E, NOW, 22, "1,0432"],
  ],
  2014: [
    ["pensioners_per_contributor", DE, 2012, 18, "0,5221"], ["pensioners_per_contributor", DE, 2013, 19, "0,5261"],
    ["pay_before_last_adjusted", W, 2012, 19, "31.578"], ["pay_factor", W, NOW, 20, "1,0138"],
    ["pay_before_last_adjusted", E, 2012, 22, "24.980"], ["pay_factor", E, NOW, 22, "1,0178"],
  ],
  2015: [
    ["pensioners_per_contributor", DE, 2013, 17, "0,5261"], ["pensioners_per_contributor", DE, 2014, 17, "0,5258"],
    ["pay_before_last_adjusted", W, 2013, 18, "31.898"], ["pay_factor", W, NOW, 18, "1,0208"],
    ["pay_before_last_adjusted", E, 2013, 19, "25.297"], ["pay_factor", E, NOW, 19, "1,0250"],
  ],
};

// What a reader has to know about single figures.
const HALF = "half of the rise by formula, the other half makes up skipped cuts, section 68a (3)";
const REST = "all cuts still open made up at once, section 68a (3) sentence 4", UNUSED = "not the new value: skipped cuts are made up first";
const FIXED = "the formula takes the share of 2012 (AVA2012) for both years";
const NOTES = {
  "rwb-2011 pension_value DE-W 2011-07-01": HALF,
  "rwb-2011 pension_value DE-E 2011-07-01": "gets the western rise of 0.99%, section 255a (2), because half of its own rise is less",
  "rwb-2011 pension_value_half_rise DE-E 2011-07-01": "section 68a (3); not used, the western rise is higher",
  "rwb-2011 catch_up_step DE-E 2011-07-01": "24.47 / 24.37",
  "rwb-2012 pension_value DE-W 2012-07-01": HALF,
  "rwb-2012 pension_value DE-E 2012-07-01": REST,
  "rwb-2013 pension_value DE-W 2013-07-01": HALF,
  "rwb-2014 pension_value DE-W 2014-07-01": REST,
  ...Object.fromEntries([[2011, W], [2011, E], [2012, W], [2012, E], [2013, W], [2014, W]]
    .map(([y, place]) => [`rwb-${y} pension_value_formula ${place} ${y}-07-01`, UNUSED])),
  ...Object.fromEntries([[2014, 2012], [2014, 2013], [2015, 2013], [2015, 2014]].map(([y, t]) => [`rwb-${y} saving_share DE ${t}`, FIXED])),
};

const N = "(\\d{1,3}(?:[. ]\\d{3})*(?:,\\d+)?)"; // 1.234,5 or 1 234,5
// How to convert: 18,6 percent is 0.186, thousand euros become millions, growth of 3,10 percent is a factor of 1.0310.
const PERCENT = 2, THOUSANDS = 3, GROWTH = "growth";

/** A German number as a plain one with the digits as printed. */
function plain(text, how = 0) {
  if (how === GROWTH) return plain(text, PERCENT).replace(/^0\./, "1.");
  const [whole, part = ""] = text.replace(/[. ]/g, "").split(","), after = part.length + how;
  const digits = (whole + part).padStart(after + 1, "0"), cut = digits.length - after;
  return after ? `${digits.slice(0, cut)}.${digits.slice(cut)}` : digits;
}

/** All pages as one text without headers, because sentences and tables run over page breaks. */
async function open(url, y) {
  const header = /^(?:\s|[-–] ?\d+ ?[-–]|Drucksache \d+\/\d+)+$/, starts = [], raw = await pages(url);
  let text = "";
  for (const { page, text: lines } of raw) {
    const next = lines.normalize("NFKC").split("\n").filter((line) => !header.test(line)).join(" ").replace(/\s+/g, " ").trim();
    text = /[a-zäöüß]-$/.test(text) && /^[a-zäöüß]/.test(next) ? text.slice(0, -1) : `${text} `;
    starts.push({ page, at: text.length });
    text += next;
  }
  const scrambled = (page) => raw.find((p) => p.page === page).text.replace(/\s/g, "");
  return { y, text, scrambled, pageAt: (i) => starts.findLast((s) => s.at <= i).page };
}

const row = ({ y }, [figure, place, about, how], printed, page, typed = false) => {
  const day = about === NOW ? `${y}-07-01` : String(about);
  return { key: `rwb-${y} ${figure} ${place} ${day}`, doc: `rwb-${y}`, figure, place, about: day, value: plain(printed, how), page, typed };
};

/** One row for every number in brackets of the pattern: [figure, place, about, how to convert], or null to skip it. */
function read(doc, pattern, ...targets) {
  const hits = [...doc.text.matchAll(new RegExp(pattern, "dg"))];
  if (!hits.length) throw new Error(`rwb-${doc.y}: not found: ${pattern}`);
  return hits.flatMap((hit) => targets.flatMap((target, i) => (target ? [row(doc, target, hit[i + 1], doc.pageAt(hit.indices[i + 1][0]))] : [])));
}

/** A typed number, if its digits are on the page in one of the orders in which the text layer leaves them: 1,0310 or ,03101 or 0310,1. */
function typed(doc, [figure, place, about, page, printed]) {
  const [, whole, sign, part] = /^(\d+)([.,])(\d+)$/.exec(printed), text = doc.scrambled(page), orders = [printed, sign + part + whole, part + sign + whole];
  if (!orders.some((digits) => text.includes(digits))) throw new Error(`rwb-${doc.y}: ${printed} is not on page ${page}`);
  return row(doc, [figure, place, about, figure === "saving_share" ? PERCENT : 0], printed, page, true);
}

/** What the regulation itself sets; also read from the final text in the gazette. */
const decided = (doc, y = doc.y) => [
  ...read(doc, `Der aktuelle Rentenwert beträgt ab dem 1\\. Juli ${y} ${N} Euro`, ["pension_value", W, NOW]),
  ...read(doc, `Der aktuelle Rentenwert \\(Ost\\) beträgt ab dem 1\\. Juli ${y} ${N} Euro`, ["pension_value", E, NOW]),
  ...read(doc, `Der Ausgleichsbedarf beträgt ab dem 1\\. Juli ${y} ${N}`, ["catch_up_factor", W, NOW]),
  ...read(doc, `Der Ausgleichsbedarf \\(Ost\\) beträgt ab dem 1\\. Juli ${y} ${N}`, ["catch_up_factor", E, NOW]),
];

/** Old value, value by formula and rise. */
const result = (doc, y = doc.y) => [[W, ""], [E, " \\(Ost\\)"]].flatMap(([place, east]) => [
  ...read(doc, `der bis zum 30\\. Juni ${y} maßgebende (?:bisherige )?aktuelle Rentenwert${east} ab dem 1\\. Juli ${y} von ${N} Euro auf ${N} Euro`,
    ["pension_value", place, `${y - 1}-07-01`], ["pension_value_formula", place, NOW]),
  ...read(doc, `gegenüber dem bisherigen aktuellen Rentenwert${east} um ${N} Prozent erhöht`, ["pension_increase", place, NOW, PERCENT]),
]);

/** Section 68 (2): pay per employee and insured pay. The growth that counts is printed in words as well. */
const pay = (doc, y = doc.y) => [[W, "alten"], [E, "neuen"]].flatMap(([place, land]) => {
  const start = `je Arbeitnehmer betrugen in den ${land} Ländern im Jahr`;
  const two = (a, b) => `${start} ${y - 2} \\(${a}\\) ${N} Euro und im Jahr ${y - 3} \\(${b}\\) ${N} Euro`;
  return [
    ...read(doc, `${start} ${y - 1} \\(BEt-1\\) ${N} Euro`, ["pay_last", place, y - 1]),
    ...read(doc, two("BE\\* ?t-2", "BE\\* ?t-3"), ["pay_before_last_then", place, y - 2], ["pay_third_last_then", place, y - 3]),
    ...read(doc, two("bBEt-2", "bBEt-3"), ["insured_pay_before_last", place, y - 2], ["insured_pay_third_last", place, y - 3]),
    ...read(doc, place === W ? `Gesamtrechnungen in den alten Ländern im Jahr ${y - 1} gegenüber dem Jahr ${y - 2} um ${N} Prozent`
      : `maßgebenden aktuellen Rentenwerts \\(Ost\\) zugrunde gelegt wird, beträgt ${N} Prozent`, ["pay_factor", place, NOW, GROWTH]),
  ];
});

/** Section 68 (3): contribution rates and saving shares. The factor stands in words from 2013 on, the saving share from 2014 on. */
function rates(doc, y = doc.y) {
  const last = ["contribution_rate", DE, y - 1, PERCENT], before = ["contribution_rate", DE, y - 2, PERCENT];
  const unchanged = `des Jahres ${y - 1} von ${N} Prozent hat sich gegenüber dem durchschnittlichen Beitragssatz des Jahres ${y - 2} von ebenfalls ${N}`;
  const changed = `des Jahres ${y - 1} \\(${N} Prozent\\) gegenüber dem Jahr ${y - 2} \\(${N} Prozent\\)`;
  const both = `unveränderten durchschnittlichen Beitragssatz .{0,120} in Höhe von ${N} Prozent`;
  const saving = `Altersvorsorgeanteil für das Jahr 2012 in Höhe von ${N} vom Hundert`;
  return [
    ...(y === 2015 ? [...read(doc, both, last), ...read(doc, both, before)] : read(doc, y <= 2012 ? unchanged : changed, last, before)),
    ...(y >= 2013 ? read(doc, `im Ergebnis einen Faktor von ${N} ergeben`, ["rate_factor", DE, NOW]) : []),
    ...(y >= 2014 ? [y - 1, y - 2].flatMap((t) => read(doc, saving, ["saving_share", DE, t, PERCENT])) : []),
  ];
}

/** Section 68 (4): pensioners and contributors, two years each, West and East. */
function ratio(doc, y = doc.y) {
  const years = [y - 2, y - 1], lands = (unit) => years.map((t) => `${t} alte Länder: ${N} ${unit}\\.? neue Länder: ${N} ${unit}`).join("\\.? ");
  const table = (head, unit, figure, how) => read(doc, `${head}: ${lands(unit)}`, ...years.flatMap((t) => [[figure, W, t, how], [figure, E, t, how]]));
  const sum = (who, figure) => read(doc, `${who} zugrunde zu legen: ${y - 2} ${N} Tsd\\. ${y - 1} ${N} Tsd`, ...years.map((t) => [figure, DE, t]));
  return [
    ...table("erstatteter Aufwendungen für Renten und Rententeile", "Tsd\\. Euro", "pension_volume", THOUSANDS),
    ...table("auf der Grundlage von 45 Entgeltpunkten", "Euro", "standard_pension_year"),
    ...table("Anzahlen an Äquivalenzrentnern", "Tsd", "equivalent_pensioners"), ...sum("Äquivalenzrentnern", "equivalent_pensioners"),
    ...table("der Bezieher von Arbeitslosengeld", "Tsd\\. Euro", "contribution_volume", THOUSANDS),
    ...table("Beiträge auf Durchschnittsentgelte", "Euro", "average_contribution"),
    ...table("Anzahlen an Äquivalenzbeitragszahlern", "Tsd", "equivalent_contributors"), ...sum("Äquivalenzbeitrags?zahlern", "equivalent_contributors"),
    ...read(doc, `den Nachhaltigkeitsfaktor(?:, der [^,]+ abbildet,)? mit ${N}`, ["ageing_factor", DE, NOW]),
    ...read(doc, `α = ${N}`, ["ageing_weight", DE, NOW]),
  ];
}

/** Section 68a: skipped cuts of the years since 2005 are made up by halving rises. Every paper words it differently. */
function catchUp(doc, y = doc.y) {
  const before = (place) => ["catch_up_factor", place, `${y - 1}-07-01`], ost = " \\(Ost\\)";
  const old = (east, place) => read(doc, `den Ausgleichsbedarf${east} mit dem Wert ${N} bestimmt`, before(place));
  const half = (east, place) => read(doc, `mit dem hälftigen Anpassungsfaktor${east} von ${N} an`, ["adjustment_factor_half", place, NOW]);
  const rise = (east, next, place) => [["pension_increase_formula", place, NOW, PERCENT], ["adjustment_factor", place, NOW, GROWTH]]
    .flatMap((target) => read(doc, `einem Anpassungssatz${east} von ${N} Prozent${next}`, target));
  const factor = (east, of, place) => [...rise(east, " beziehungsweise", place),
    ...read(doc, `beziehungsweise einem Anpassungsfaktor${east} ${of} ${N}`, ["adjustment_factor", place, NOW])];
  return {
    2011: () => [
      ...old("", W), ...old(ost, E), ...half("", W), ...half(ost, E),
      ...rise("", "\\. Ab dem Jahr 2011", W), ...rise(ost, "\\. Ab dem Jahr 2011", E),
      ...read(doc, `zu berechnende neue aktuelle Rentenwert \\(Ost\\) ${N} Euro`, ["pension_value_half_rise", E, NOW]),
    ],
    2012: () => [
      ...old("", W), ...old(ost, E), ...half("", W), ...half(ost, E), ...factor("", "von", W), ...factor(ost, "in Höhe von", E),
      ...read(doc, `Der maßgebliche Anpassungsfaktor beträgt daher ${N}`, ["adjustment_factor_full_catch_up", E, NOW]),
    ],
    2013: () => [
      ...old("", W), ...half("", W), ...factor("", "von", W),
      ...read(doc, `bis zum 30\\. Juni 2013 bestimmt wurde und beträgt demnach ${N}`, before(E)),
    ],
    2014: () => [
      ...old("", W), ...half("", W), ...factor("", "von", W),
      ...read(doc, `Der so ermittelte Ausgleichsbedarf beträgt ${N}`, ["catch_up_factor_unlimited", W, NOW]),
      ...read(doc, `Dieser Faktor beträgt somit ${N}`, ["adjustment_factor_full_catch_up", W, NOW]),
      ...read(doc, `beträgt somit ab dem 1\\. Juli 2014 weiterhin ${N}`, before(E)),
    ],
    2015: () => [W, E].flatMap((place) => read(doc, `der Wert des Ausgleichsbedarfs \\(Ost\\) bis zum 30\\. Juni 2015 auf ${N} festgesetzt`, before(place))),
  }[y]();
}

/** What the rise costs the general pension insurance, this year and every full year. The text gives the table by rows until 2013 and then by columns. */
function cost(doc, y = doc.y) {
  const M = `${N} Mio\\. Euro`, miners = "knappschaftliche Rentenversicherung", parts = ["all", "general", "miners"], years = [y, y + 1];
  const byRows = `gesetzliche Rentenversicherung ${M} ${M} darunter allgemeine Rentenversicherung ${M} ${M} ${miners} ${M} ${M}`;
  const byColumns = `${miners} (?:${y} ab ${y + 1} p\\.a\\. )?${Array(6).fill(M).join(" ")}`;
  const order = y <= 2013 ? parts.flatMap((part) => years.map((t) => [part, DE, t])) : years.flatMap((t) => parts.map((part) => [part, DE, t]));
  const rows = read(doc, y <= 2013 ? byRows : byColumns, ...order);
  return ["rise_cost_first_year", "rise_cost_full_year"].map((figure, i) => {
    const [all, general, rest] = parts.map((part) => rows.find((r) => r.figure === part && r.about === String(years[i])));
    if (Math.abs(all.value - general.value - rest.value) > 1) throw new Error(`rwb-${y}: the costs of ${years[i]} do not add up`);
    return { ...general, figure, key: `rwb-${y} ${figure} ${DE} ${years[i]}` };
  });
}

/** One row per figure; stops if two places in a paper disagree. A typed number stays first, with the page where the text confirms it. */
function merge(rows) {
  return [...Map.groupBy(rows, (r) => r.key).values()].map((same) => {
    const odd = same.find((r) => Number(r.value) !== Number(same[0].value)), pick = same.find((r) => r.typed) ?? same[0], words = same.find((r) => !r.typed);
    if (odd) throw new Error(`${odd.key}: ${same[0].value} on page ${same[0].page}, ${odd.value} on page ${odd.page}`);
    const how = !pick.typed ? "" : words ? `typed from the picture, the text gives it as a percentage on page ${words.page}` : "typed from the picture";
    return { ...pick, note: [NOTES[pick.key], how].filter(Boolean).join("; ") };
  });
}

const cell = (x) => (/[",\n]/.test(x) ? `"${String(x).replaceAll('"', '""')}"` : String(x));
const csv = (head, rows) => `${[head.split(","), ...rows].map((r) => r.map(cell).join(",")).join("\n")}\n`;
const units = Object.fromEntries(readdirSync(HOME).filter((f) => /^names.*\.csv$/.test(f))
  .flatMap((f) => readFileSync(join(HOME, f), "utf8").trim().split("\n").slice(1).map((line) => line.split(",").slice(0, 2))));

/** The day on the first page of the paper: 13.04.11. Stops if it is another paper than the one named. */
function published(doc, paper) {
  const day = new RegExp(`Bundesrat Drucksache ${paper} (\\d\\d)\\.(\\d\\d)\\.(\\d\\d) `).exec(doc.text);
  if (!day) throw new Error(`rwb-${doc.y}: this is not paper ${paper}`);
  return `20${day[3]}-${day[2]}-${day[1]}`;
}

const figures = [], documents = [];
for (const d of DOCS) {
  const doc = await open(paperUrl(d), d.y), byHand = TYPED[d.y].map((t) => typed(doc, t));
  const mine = merge([...decided(doc), ...result(doc), ...byHand, ...pay(doc), ...rates(doc), ...ratio(doc), ...catchUp(doc), ...cost(doc)]);
  const final = merge(decided(await open(gazetteUrl(d), d.y))), wrong = final.filter((f) => mine.find((m) => m.key === f.key)?.value !== f.value);
  if (wrong.length) throw new Error(`the gazette differs: ${wrong.map((w) => `${w.key} ${w.value}`)}`);
  console.log(`rwb-${d.y}: ${mine.length} figures, ${byHand.length} of them typed; ${final.length} values as in the gazette`);
  figures.push(...mine);
  const title = `Rentenwertbestimmungsverordnung ${d.y} with reasons, Bundesrat paper ${d.paper}`;
  documents.push([`rwb-${d.y}`, title, published(doc, d.paper), ENTERED, paperUrl(d), "as published then", READER, ""]);
}
const unused = Object.keys(NOTES).filter((key) => !figures.some((r) => r.key === key)), unnamed = figures.filter((r) => !units[r.figure]);
if (unused.length || unnamed.length) throw new Error(`notes without a figure: ${unused}; figures without a name: ${unnamed.map((r) => r.figure)}`);
writeFileSync(join(HOME, "figures", `${GROUP}.csv`), csv("doc,figure,place,variant,about,value,unit,page,note",
  figures.map((r) => [r.doc, r.figure, r.place, "actual", r.about, r.value, units[r.figure], r.page, r.note])));
writeFileSync(join(HOME, "documents", `${GROUP}.csv`), csv("doc,title,published,entered,url,mark,read_by,checked_by", documents));
console.log(`${figures.length} figures written`);
