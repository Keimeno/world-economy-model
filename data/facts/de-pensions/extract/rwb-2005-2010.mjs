// Reads the official reasons for the German pension value of 1 July, 2005 to 2010, and writes the figures of the calculation.
//   node data/facts/de-pensions/extract/rwb-2005-2010.mjs      then: python3 -I data/facts/de-pensions/extract/rwb-2005-2010.check.py
// A figure is found by the words around it. Only formulas that the text gives in scrambled order are typed from the picture of the page
// (TYPED); their note says so. Where a paper prints a figure more than once, all places must agree.
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pages } from "../../../../tools/source.mjs";

const HOME = join(import.meta.dirname, ".."), GROUP = "rwb-2005-2010", ENTERED = "2026-12-25", READER = "Claude Opus 5.6 (script)";
const BUNDESRAT = "https://dserver.bundestag.de/brd/", BUNDESTAG = "https://dserver.bundestag.de/btd/", GAZETTE = "https://www.gesetze-im-internet.de/";
const DOCS = [
  { doc: "rwb-2005", year: 2005, published: "2005-04-14", url: `${BUNDESRAT}2005/0242-05.pdf`, final: ["rwbestv_2005/BJNR157800005.html"],
    title: "Rentenwertbestimmungsverordnung 2005 with reasons, Bundesrat paper 242/05" },
  { doc: "rwb-2006", published: "2006-03-03", url: `${BUNDESTAG}16/007/1600794.pdf`,
    title: "Law that keeps the pension values of 2005 from 1 July 2006 (bill with reasons, Bundestag paper 16/794); prints no inputs of the formula" },
  { doc: "rwb-2006-council", published: "2006-11-13", url: `${BUNDESTAG}16/034/1603450.pdf`,
    title: "Council of Economic Experts, report 2006/07 (Bundestag paper 16/3450), paragraphs 321 and 323: the formula with the data of spring 2006" },
  { doc: "rwb-2006-report", published: "2006-12-05", url: `${BUNDESTAG}16/037/1603700.pdf`,
    title: "Pension insurance report 2006 (Bundestag paper 16/3700), page 35: what the formula would have done in 2005 and 2006" },
  { doc: "rwb-2006-catch-up", published: "2006-12-12", url: `${BUNDESTAG}16/037/1603794.pdf`,
    title: "RV-Altersgrenzenanpassungsgesetz (bill, Bundestag paper 16/3794), section 255d: catch-up factor for the cuts skipped in 2005 and 2006" },
  { doc: "rwb-2007", year: 2007, published: "2007-04-27", url: `${BUNDESRAT}2007/0280-07.pdf`, final: ["rwbestv_2007/BJNR111300007.html"],
    title: "Rentenwertbestimmungsverordnung 2007 with reasons, Bundesrat paper 280/07" },
  { doc: "rwb-2008", year: 2008, published: "2008-04-08", url: `${BUNDESTAG}16/087/1608744.pdf`, final: ["rwbestg_2008/__1.html", "rwbestg_2008/__3.html"],
    title: "Gesetz zur Rentenanpassung 2008 (bill with reasons, Bundestag paper 16/8744, passed unchanged), with the Rentenwertbestimmungsgesetz 2008" },
  { doc: "rwb-2009", year: 2009, published: "2009-04-22", url: `${BUNDESRAT}2009/0380-09.pdf`, final: ["rwbestv_2009/BJNR133500009.html"],
    title: "Rentenwertbestimmungsverordnung 2009 with reasons, Bundesrat paper 380/09" },
  { doc: "rwb-2010", year: 2010, published: "2010-04-23", url: `${BUNDESRAT}2010/0236-10.pdf`, final: ["rwbestv_2010/BJNR081600010.html"],
    title: "Rentenwertbestimmungsverordnung 2010 with reasons, Bundesrat paper 236/10" },
];

/** Formulas typed from the pictures of these pages: page, figure, place, about, value. */
const TYPED = {
  "rwb-2007": [
    [19, "pay_before_last_adjusted", "DE-W", 2005, "27460"], [20, "pay_before_last_adjusted", "DE-E", 2005, "21662"],
    [19, "saving_share", "DE", 2006, "0.020"], [19, "saving_share", "DE", 2005, "0.015"], [19, "rate_factor", "DE", "2007-07-01", "0.9937"],
    [19, "pay_factor", "DE-W", "2007-07-01", "1.0098"], [21, "pay_factor", "DE-E", "2007-07-01", "1.0049"],
    [19, "pension_value_formula", "DE-W", "2007-07-01", "26.27"],
  ],
  "rwb-2008": [
    [10, "pensioners_per_contributor", "DE", 2006, "0.5446"], [10, "pensioners_per_contributor", "DE", 2007, "0.5397"],
    [11, "pay_before_last_adjusted", "DE-W", 2006, "27776"], [11, "pay_before_last_adjusted", "DE-E", 2006, "21986"],
    [11, "pay_factor", "DE-W", "2008-07-01", "1.0140"], [11, "pay_factor", "DE-E", "2008-07-01", "1.0054"],
    [11, "pension_value_formula", "DE-W", "2008-07-01", "26.56"],
  ],
  "rwb-2009": [
    [14, "pensioners_per_contributor", "DE", 2007, "0.5397"], [14, "pensioners_per_contributor", "DE", 2008, "0.5329"],
    [15, "pay_before_last_adjusted", "DE-W", 2007, "28234"], [16, "pay_before_last_adjusted", "DE-E", 2007, "22125"],
    [16, "pay_factor", "DE-W", "2009-07-01", "1.0208"], [17, "pay_factor", "DE-E", "2009-07-01", "1.0305"],
    [16, "rate_factor", "DE", "2009-07-01", "1.0000"], [16, "pension_value_formula", "DE-W", "2009-07-01", "27.20"],
  ],
  "rwb-2010": [
    [13, "pay_before_last_adjusted", "DE-W", 2008, "28918"], [14, "pay_before_last_adjusted", "DE-E", 2008, "22929"],
    [13, "saving_share", "DE", 2009, "0.025"], [13, "saving_share", "DE", 2008, "0.020"], [13, "rate_factor", "DE", "2010-07-01", "0.9936"],
    [13, "pay_factor", "DE-W", "2010-07-01", "0.9904"], [14, "pay_factor", "DE-E", "2010-07-01", "1.0061"],
    [16, "adjustment_factor", "DE-W", "2010-07-01", "0.9790"], [16, "adjustment_factor", "DE-E", "2010-07-01", "0.9946"],
  ],
};
const FROM_PICTURE = "typed from the picture, the formula is scrambled in the text";

// What a reader has to know about single figures. Key: document, figure, place, about. A key without a place means West and East.
const UNCHANGED = "printed in words: the value does not change", NOT_YET = "unchanged, skipped cuts are made up only from 2011";
const LIKE_WEST = "not used: the East rises at least like the West, section 255a (2)", WITHOUT = "without this law, with a saving share of 2.5% for 2007";
const BASE = "also the base of the comparison: the law took the figure of the last regulation, there is no BE** t-2, section 68 (7)";
const TIMES = "already multiplied by 0.9375, section 255g: contributions of 2006 were due earlier than before, which brought extra receipts";
const SPRING = (share, minister) => `printed as ${share}, data of spring 2006, people in one-euro jobs still counted; `
  + `the minister named ${minister} on 6 April 2006, Bundestag protocol 16/32, page 12`;
const POSTPONED = (share) => `postponed by this law; before it ${share}, BGBl. I 2004 p. 1798`;
const NOTES = {
  "rwb-2005 pay_last 2004": "rwb-2007 gives 27348 (East 21291) for 2004: later data and a new definition of pay, Bundestag paper 16/3007",
  "rwb-2005 pay_before_last_now 2003": "not corrected by insured pay: section 255f (1) switched that off for 2005",
  "rwb-2005 pension_value_formula 2005-07-01": "below the old value, so not used: the damping factors may not lower the value, section 255e (5)",
  "rwb-2005 pension_increase 2005-07-01": UNCHANGED,
  "rwb-2006 pension_increase 2006-07-01": "set by law: no adjustment in 2006",
  "rwb-2006-council pay_factor DE-W 2006-07-01": SPRING("+0.20%", "0.2"),
  "rwb-2006-council pay_factor DE-E 2006-07-01": SPRING("-0.41%", "-0.4"),
  "rwb-2006-council pension_increase_formula DE-W 2006-07-01": "follows from 1.0020 x 0.9937 x 0.9952; "
    + "the catch-up factor set by law rests on 0.65% instead, see rwb-2006-report",
  "rwb-2006-report pension_increase_formula 2005-07-01": "cut skipped in 2005",
  "rwb-2006-report pension_increase_formula 2006-07-01": "cut skipped in 2006; less than in rwb-2006-council, probably because one-euro jobs "
    + "were taken out of the pay data in December 2006 (Bundestag paper 16/3007); inputs not printed",
  "rwb-2006-report ageing_factor DE 2006-07-01": "first row of table B 15; the factor that would have applied in 2006",
  "rwb-2006-catch-up catch_up_factor 2006-07-01": "printed as the state of 30 June 2007: cuts skipped in 2005 and 2006",
  "rwb-2007 pay_before_last_now 2005": "same number as BE* t-2: for 2007 the data of early 2007 counted for all years, section 255f",
  "rwb-2007 contribution_volume 2006": TIMES,
  "rwb-2007 pension_value DE-E 2007-07-01": "at least the western rise: 22.97 x 1.0054, section 255a (2)",
  "rwb-2007 pension_increase DE-E 2007-07-01": "the western rise, handed on",
  "rwb-2007 pension_value_formula DE-E 2007-07-01": LIKE_WEST,
  "rwb-2007 catch_up_factor 2007-07-01": `printed as the state of 30 June 2008; ${NOT_YET}`,
  "rwb-2008 contribution_volume 2006": `taken from rwb-2007, ${TIMES}`,
  "rwb-2008 pay_before_last_then 2006": BASE,
  "rwb-2008 pension_value DE-E 2008-07-01": "at least the western rise: 23.09 x 1.0110, section 255a (2)",
  "rwb-2008 pension_increase DE-E 2008-07-01": "the western rise, handed on",
  "rwb-2008 pension_value_formula DE-E 2008-07-01": LIKE_WEST,
  "rwb-2008 pension_value DE-W 2008-07-01 old-law": WITHOUT,
  "rwb-2008 pension_increase DE-W 2008-07-01 old-law": WITHOUT,
  "rwb-2008 catch_up_factor 2008-07-01": `printed as the state of 30 June 2009; ${NOT_YET}`,
  "rwb-2008 saving_share DE 2007": POSTPONED("2.5%"),
  "rwb-2008 saving_share DE 2008": POSTPONED("3.0%"),
  "rwb-2008 saving_share DE 2009": POSTPONED("3.5%"),
  "rwb-2008 saving_share DE 2010": POSTPONED("4.0%"),
  "rwb-2008 saving_share DE 2011": POSTPONED("4.0%"),
  "rwb-2009 pay_before_last_then 2007": BASE,
  "rwb-2009 catch_up_factor 2009-07-01": `printed as the state of 30 June 2010; ${NOT_YET}`,
  "rwb-2010 pay_before_last_then 2008": BASE,
  "rwb-2010 pension_value_formula 2010-07-01": "below the old value, so not used: no cut at all, not even from falling pay, section 68a (1) since 2009",
  "rwb-2010 pension_increase 2010-07-01": UNCHANGED,
  "rwb-2010 catch_up_factor 2010-07-01": "old factor times the adjustment factor",
  "rwb-2010 adjustment_factor 2010-07-01": "printed as Ausgleichsfaktor",
};

const N = "(\\d{1,3}(?:[. ]\\d{3})*(?:,\\d+)?)"; // 1.234,5 or 1 234,5
const LANDS = [{ land: "alten", place: "DE-W", ost: "" }, { land: "neuen", place: "DE-E", ost: " \\(Ost\\)" }];
const PERCENT = 2, THOUSANDS = 3; // decimals to move: 19,5 percent is 0.195, thousand euros become millions
const july = (y) => `${y}-07-01`;

/** A German number as a plain one with the digits as printed. */
function plain(text, move = 0) {
  const [whole, part = ""] = text.replace(/[. ]/g, "").split(","), after = part.length + move;
  const digits = (whole + part).padStart(after + 1, "0"), cut = digits.length - after;
  return after ? `${digits.slice(0, cut)}.${digits.slice(cut)}` : digits;
}
/** A change such as -0,96 percent as a factor, 0.9904. */
const factor = (percent) => (1 + Number(percent.replace(",", ".")) / 100).toFixed(4);
const fall = (percent) => factor(`-${percent}`), cut = (percent) => `-${plain(percent, PERCENT)}`, zero = () => "0";
const millions = (billions) => String(Math.round(Number(plain(billions)) * 1000));

/** All pages as one text without the header lines, because sentences and tables run over page breaks. */
async function open(name, ...urls) {
  const starts = [];
  let text = "";
  for (const url of urls) for (const { page, text: raw } of await pages(url)) {
    const lines = raw.replace(/[\0\ufffc]/g, "").normalize("NFKC").split("\n");
    if (/Drucksache \d/.test(lines[0])) lines.shift();
    starts.push({ page, at: text.length });
    text += `${lines.join(" ").replace(/\s+/g, " ").trim()} `;
  }
  const start = (n) => starts.find((s) => s.page === n)?.at;
  const only = (n) => ({ name, text: text.slice(start(n), start(n + 1)), pageAt: () => n });
  return { name, text, only, pageAt: (i) => starts.findLast((s) => s.at <= i).page };
}

/** One row for every number in brackets of the pattern: [figure, place, about, decimals to move or a conversion, variant], or null to skip it. */
function read(doc, pattern, ...targets) {
  const hits = [...doc.text.matchAll(new RegExp(pattern, "dg"))];
  if (!hits.length) throw new Error(`${doc.name}: not found: ${pattern}`);
  return hits.flatMap((hit) => rowsOf(doc, hit, targets));
}
/** The same for a pattern that stands in the paper exactly twice, first for the West, then for the East; the targets name no place. */
function westEast(doc, pattern, ...targets) {
  const hits = [...doc.text.matchAll(new RegExp(pattern, "dg"))];
  if (hits.length !== 2) throw new Error(`${doc.name}: ${hits.length} places instead of 2: ${pattern}`);
  return hits.flatMap((hit, k) => rowsOf(doc, hit, targets.map(([figure, ...rest]) => [figure, LANDS[k].place, ...rest])));
}
const rowsOf = (doc, hit, targets) => targets.flatMap((target, i) => {
  if (!target) return [];
  const [figure, place, about, how, variant = "actual"] = target, printed = hit[i + 1];
  const value = typeof how === "function" ? how(printed) : plain(printed, how);
  return [{ doc: doc.name, figure, place, variant, about: String(about), value, page: doc.pageAt(hit.indices[i + 1][0]) }];
});

/** What the law itself sets; read in the same way from the gazette. */
const decided = (doc, y) => LANDS.flatMap(({ place, ost }) => [
  ...read(doc, `Der aktuelle Rentenwert${ost} beträgt (?:vom|ab dem) 1\\. Juli ${y}(?: an)? ${N} Euro`, ["pension_value", place, july(y)]),
  ...(y < 2007 ? [] : read(doc, `Der Ausgleichsbedarf${ost} beträgt (?:zum 30\\. Juni ${y + 1}|ab dem 1\\. Juli ${y}) ${N}`,
    ["catch_up_factor", place, july(y)])),
]);

/** Section 68 (4): pensioners and contributors of the last two years, West and East, then together. The same tables in all papers. */
function ratio(doc, y) {
  const a = y - 2, b = y - 1;
  const table = (figure, heading, unit, move) => {
    const year = `alte Länder: ${N} ${unit} neue Länder: ${N} ${unit}`;
    return read(doc, `${heading}: ${a} ${year} ${b} ${year}`, ...[a, b].flatMap((t) => LANDS.map(({ place }) => [figure, place, t, move])));
  };
  const both = (figure, word) => read(doc, `${word} zugrunde zu legen: ${a}:? ${N} Tsd\\. ${b}:? ${N} Tsd\\.`, [figure, "DE", a], [figure, "DE", b]);
  // 2005 prints the ratio as text, 2007 and 2010 after the last number of the fraction, 2008 and 2009 scrambled (TYPED).
  const quotient = (t) => (y === 2005 ? `RQ ${t} = -+ = -+ = ${N}` : `Rentnerquotient ${t} \\(RQ t-\\d\\): .{0,150}? Tsd\\. (?:${t} )?(0,\\d{4}) `);
  return [
    ...table("pension_volume", "Gesamtvolumen der Renten abzüglich erstatteter Aufwendungen für Renten und Rententeile", "Tsd\\. Euro", THOUSANDS),
    ...table("standard_pension_year", "Regelaltersrenten auf der Grundlage von 45 Entgeltpunkten", "Euro"),
    ...table("equivalent_pensioners", "folgende Anzahlen an Äquivalenzrentnern", "Tsd\\."),
    ...both("equivalent_pensioners", "Äquivalenzrentnern"),
    ...table("contribution_volume", "geringfügig Beschäftigten und der Bezieher von Arbeitslosengeld", "Tsd\\. Euro", THOUSANDS),
    ...table("average_contribution", "Beiträge auf Durchschnittsentgelte", "Euro"),
    ...table("equivalent_contributors", "folgende Anzahlen an Äquivalenzbeitragszahlern", "Tsd\\."),
    ...both("equivalent_contributors", "Äquivalenzbeitragzahlern"),
    ...(y === 2008 || y === 2009 ? [] : [a, b].flatMap((t) => read(doc, quotient(t), ["pensioners_per_contributor", "DE", t]))),
    ...read(doc, `α = ${N}`, ["ageing_weight", "DE", july(y)]),
    ...read(doc, `Nachhaltigkeitsfaktor mit ${N}`, ["ageing_factor", "DE", july(y)]),
  ];
}

/** Section 68 (2) from 2007 on: pay per employee and insured pay. The growth of pay in words is a second place for the pay factor. */
function pay(doc, y) {
  const sum = "Bruttolöhne und -gehälter je Arbeitnehmer betrugen in den", growth = `im Jahr ${y - 1} gegenüber dem Jahr ${y - 2} um (-?\\d+,\\d+) Prozent`;
  const two = (mark) => `im Jahr ${y - 2} \\(${mark} ?t[-–]2\\) ${N} Euro und im Jahr ${y - 3} \\(${mark} ?t[-–]3\\) ${N} Euro`;
  return [
    ...LANDS.flatMap(({ land, place }) => [
      ...read(doc, `${sum} ${land} Ländern im Jahr ${y - 1} \\(BEt[-–] ?1\\) ${N} Euro`, ["pay_last", place, y - 1]),
      ...read(doc, `Die ${sum} ${land} Ländern ${two("BE\\*?")}`, ["pay_before_last_then", place, y - 2], ["pay_third_last_then", place, y - 3]),
      ...(y === 2007 ? read(doc, `Die ${sum} ${land} Ländern ${two("BE\\*?")}`, ["pay_before_last_now", place, y - 2], null) : []),
      ...read(doc, `beitragspflichtigen ${sum} ${land} Ländern ${two("bBE")}`,
        ["insured_pay_before_last", place, y - 2], ["insured_pay_third_last", place, y - 3]),
    ]),
    ...(y !== 2010 ? westEast(doc, growth, ["pay_factor", july(y), factor]) : [
      ...read(doc, growth, ["pay_factor", "DE-W", july(y), factor]),
      ...read(doc, "zugrunde gelegt wird, beträgt (\\d+,\\d+) Prozent", ["pay_factor", "DE-E", july(y), factor]),
    ]),
  ];
}
/** The two contribution rates in words; only in 2008 they differ. */
function rates(doc, y) {
  const same = `des Jahres ${y - 1} von ${N} (?:v\\.H\\.|Prozent) hat sich gegenüber dem durchschnittlichen Beitragssatz des Jahres ${y - 2}`;
  return read(doc, y === 2008 ? `des Jahres 2007 \\(${N} Prozent\\) gegenüber dem Jahr 2006 \\(${N} Prozent\\)` : `${same} von ebenfalls ${N}`,
    ["contribution_rate", "DE", y - 1, PERCENT], ["contribution_rate", "DE", y - 2, PERCENT]);
}

/** In words: from the old value to the new one, and what the formula alone would have given. */
const inWords = { 2005: skipped2005, 2007: rise, 2008: rise, 2009: rise, 2010: skipped2010 };
function skipped2005(doc) {
  const from = (place) => [["pension_value", place, july(2004)], ["pension_value_formula", place, july(2005)]];
  return [
    ...read(doc, `maßgebenden aktuellen Rentenwert von ${N} Euro auf ${N} Euro verringern`, ...from("DE-W")),
    ...read(doc, `maßgebenden bisherigen aktuellen Rentenwert \\(Ost\\) von ${N} Euro auf ${N} Euro verringern`, ...from("DE-E")),
    ...westEast(doc, "beträgt der neue aktuelle Rentenwert ab 1\\. Juli 2005 (ebenfalls)", ["pension_increase", july(2005), zero]),
  ];
}
function skipped2010(doc) {
  return LANDS.flatMap(({ place, ost }) => [
    ...read(doc, `neuer aktueller Rentenwert${ost} von ${N} Euro ergeben, der geringer als der bis zum 30\\. Juni 2010 maßgebende .{0,30}${ost} von ${N} Euro`,
      ["pension_value_formula", place, july(2010)], ["pension_value", place, july(2009)]),
    ...read(doc, `Der neue aktuelle Rentenwert${ost} beträgt daher ab dem 1\\. Juli 2010, (wie schon)`, ["pension_increase", place, july(2010), zero]),
  ]);
}
function rise(doc, y) {
  const now = july(y), before = july(y - 1), east = `bisherige aktuelle Rentenwert \\(Ost\\) von ${N} Euro auf ${N} Euro`;
  return [
    ...read(doc, `aktuelle Rentenwert ab dem 1\\. Juli ${y} von ${N} Euro auf ${N} Euro\\. Dies entspricht einem Anpassungssatz von ${N} Prozent`,
      ["pension_value", "DE-W", before], ["pension_value", "DE-W", now], ["pension_increase", "DE-W", now, PERCENT]),
    ...(y === 2009 ? read(doc, `${east}\\. Dies entspricht einem Anpassungssatz von ${N} Prozent`,
      ["pension_value", "DE-E", before], ["pension_value", "DE-E", now], ["pension_increase", "DE-E", now, PERCENT]) : [
      ...read(doc, `${east} erhöhen\\. Dies entspräche einem Anpassungssatz von ${N} Prozent`,
        ["pension_value", "DE-E", before], ["pension_value_formula", "DE-E", now], ["pension_increase_formula", "DE-E", now, PERCENT]),
      ...read(doc, `Rentenwert \\(Ost\\) wird daher um ${N} Prozent angepasst\\. Der aktuelle Rentenwert \\(Ost\\) beträgt somit zum 1\\. Juli ${y} ${N} Euro`,
        ["pension_increase", "DE-E", now, PERCENT], ["pension_value", "DE-E", now]),
    ]),
    ...read(doc, `neuer rechnerischer aktueller Rentenwert \\(Ost\\) in Höhe von ${N} Euro`, ["pension_value_formula", "DE-E", now]),
  ];
}

/** What only one paper prints. */
const special = {
  2005: (doc) => [
    ...LANDS.flatMap(({ place }, k) => calculation2005(doc.only(15 + k), place)),
    ...westEast(doc, "im Jahr 2004 gegenüber dem Jahr 2003 um (\\d+,\\d+) v\\.H\\.", ["pay_factor", july(2005), factor]),
  ],
  2007: (doc) => [
    ...oldCatchUp(doc, 2007),
    ...westEast(doc, "allgemeine Rentenversicherung (\\d,\\d\\d) Mrd\\. Euro (\\d,\\d\\d) Mrd\\. Euro",
      ["rise_cost_first_year", 2007, millions], ["rise_cost_full_year", 2008, millions]),
  ],
  2008: (doc) => [
    ...oldCatchUp(doc, 2008), ...cost(doc, 2008), ...sameShare(doc, 2008),
    ...Array.from({ length: 11 }, (_, k) => 2002 + k).flatMap((t) => read(doc, `vom Hundert, ${t} ${N} vom Hundert`, ["saving_share", "DE", t, PERCENT])),
    ...read(doc, `im Ergebnis mit einem Faktor von ${N}`, ["rate_factor", "DE", july(2008)]),
    // Table 2, first line: contribution rate, reserve and pension value without the law, then with it.
    ...read(doc, `am 1\\.7\\. 2008 ${N} ${N} ${N} ${N} ${N} ${N} 2009`, null, null, ["pension_value", "DE-W", july(2008), 0, "old-law"],
      null, null, ["pension_value", "DE-W", july(2008)]),
    ...read(doc, `eine geringe Rentenerhöhung in Höhe von ${N} Prozent`, ["pension_increase", "DE-W", july(2008), PERCENT, "old-law"]),
  ],
  2009: (doc) => [...oldCatchUp(doc, 2009), ...cost(doc, 2009), ...sameShare(doc, 2009)],
  2010: (doc) => read(doc, `von ${N} auf ${N} \\(Ausgleichsbedarf\\) und von ${N} auf ${N} \\(Ausgleichsbedarf \\(Ost\\)\\)`,
    ...LANDS.flatMap(({ place }) => [["catch_up_factor", place, july(2009)], ["catch_up_factor", place, july(2010)]])),
};
/** 2005 is the only paper that prints the calculation as text: West on page 15, East on page 16. */
function calculation2005(page, place) {
  const now = july(2005), share = `100 v\\.H\\. − ${N} v\\.H\\. − ${N} v\\.H\\.`;
  const both = (t) => [["saving_share", "DE", t, PERCENT], ["contribution_rate", "DE", t, PERCENT]];
  return [
    ...read(page, `${N} Euro ${share} AR t = ${N} Euro x -+ x -+ x ${N} ${N} Euro ${share}`, ["pay_last", place, 2004], ...both(2004),
      ["pension_value", place, july(2004)], ["ageing_factor", "DE", now], ["pay_before_last_now", place, 2003], ...both(2003)),
    ...read(page, `= ${N} Euro x ${N} x ${N} x ${N} = ${N} Euro`, ["pension_value", place, july(2004)], ["pay_factor", place, now],
      ["rate_factor", "DE", now], ["ageing_factor", "DE", now], ["pension_value_formula", place, now]),
  ];
}
const oldCatchUp = (doc, y) => read(doc, `Der Ausgleichsbedarf beträgt bis zum 30\\. Juni ${y + 1} weiterhin ${N} und der Ausgleichsbedarf \\(Ost\\) ${N}`,
  ...LANDS.map(({ place }) => ["catch_up_factor", place, july(y - 1)]));
const cost = (doc, y) => read(doc, `allgemeine Rentenversicherung ${N} Mio\\. Euro ${N} Mio\\. Euro`,
  ["rise_cost_first_year", "DE", y], ["rise_cost_full_year", "DE", y + 1]);
const sameShare = (doc, y) => [y - 2, y - 1].flatMap((t) =>
  read(doc, `in den Jahren ${y - 2} und ${y - 1} einheitlich ${N} Prozent`, ["saving_share", "DE", t, PERCENT]));

/** 2006: a law kept the values, so the figures stand in four other papers. */
const year2006 = {
  "rwb-2006": (doc) => [
    ...[2005, 2006].flatMap((y) => read(doc, `zurzeit geltenden aktuellen Rentenwerts von ${N} Euro bzw\\. des aktuellen Rentenwerts \\(Ost\\) von ${N} Euro`,
      ...LANDS.map(({ place }) => ["pension_value", place, july(y)]))),
    ...LANDS.flatMap(({ place }) => read(doc, "Zum 1\\. Juli 2006 werden der aktuelle Rentenwert und der aktuelle Rentenwert \\(Ost\\) (nicht verändert)",
      ["pension_increase", place, july(2006), zero])),
  ],
  "rwb-2006-council": (doc) => [
    ...read(doc, "in Westdeutschland leicht um (0,\\d\\d) vH gestiegen und in Ostdeutschland um (0,\\d\\d) vH gesunken",
      ["pay_factor", "DE-W", july(2006), factor], ["pay_factor", "DE-E", july(2006), fall]),
    ...read(doc, "in Westdeutschland im Jahr 2005 eine Rentenkürzung um 1,1 vH und im Jahr 2006 um (0,\\d\\d) vH verhindert",
      ["pension_increase_formula", "DE-W", july(2006), cut]),
  ],
  "rwb-2006-report": (doc) => [
    ...read(doc, `im Jahr 2005 um ${N} Prozent \\(${N} Prozent\\) und im Jahr 2006 um weitere ${N} Prozent \\(${N} Prozent\\) gekürzt werden müssen`,
      ...[2005, 2006].flatMap((y) => LANDS.map(({ place }) => ["pension_increase_formula", place, july(y), cut]))),
    // Table B 15 comes column by column: 15 years, contributors, pensioners, ratios, then the factors from 2006 on.
    ...read(doc, "Rentnerquotient Nachhaltigkeitsfaktor (?:20\\d\\d ){15}(?:\\d\\d \\d{3} ){30}(?:0,\\d{4} ){15}(\\d,\\d{4})",
      ["ageing_factor", "DE", july(2006)]),
  ],
  "rwb-2006-catch-up": (doc) => LANDS.flatMap(({ place, ost }) =>
    read(doc, `Der Ausgleichsbedarf${ost} beträgt zum 30\\. Juni 2007 ${N}`, ["catch_up_factor", place, july(2006)])),
};

/** The typed figures. Their digits have to be on the page, in whatever order the text has them. Shares of two digits prove nothing: left to the check. */
const typed = (doc) => (TYPED[doc.name] ?? []).map(([page, figure, place, about, value]) => {
  const digits = doc.only(page).text.replace(/\D/g, ""), [whole, part = ""] = value.split(".");
  const spellings = { saving_share: [""], pension_value_formula: [whole + part, part + whole] }[figure] ?? [part || whole];
  if (!spellings.some((d) => digits.includes(d))) throw new Error(`${doc.name}, page ${page}: ${value} for ${figure} ${place} is not on the page`);
  return { doc: doc.name, figure, place, variant: "actual", about: String(about), value, page, typed: true };
});

/** One row per figure, with the first place where it stands; stops if two places in a paper disagree. */
function merge(rows) {
  const kept = new Map();
  for (const row of rows) {
    const first = kept.get(key(row));
    if (!first) kept.set(key(row), row);
    else if (Number(first.value) !== Number(row.value)) throw new Error(`${key(row)}: ${first.value} on page ${first.page}, ${row.value} on page ${row.page}`);
  }
  return [...kept.values()];
}
const key = (r) => [r.doc, r.figure, r.place, r.about, r.variant].filter((part) => part && part !== "actual").join(" ");

const notesUsed = new Set();
function note(row) {
  const found = [key(row), key({ ...row, place: "" })].filter((k) => NOTES[k]);
  for (const k of found) notesUsed.add(k);
  return [...found.map((k) => NOTES[k]), ...(row.typed ? [FROM_PICTURE] : [])].join("; ");
}

const cell = (x) => (/[",\n]/.test(x) ? `"${String(x).replaceAll('"', '""')}"` : String(x));
const csv = (head, rows) => `${[head.split(","), ...rows].map((r) => r.map(cell).join(",")).join("\n")}\n`;
const names = readdirSync(HOME).filter((file) => /^names.*\.csv$/.test(file)).map((file) => readFileSync(join(HOME, file), "utf8"));
const units = Object.fromEntries(names.flatMap((text) => text.trim().split("\n").slice(1)).map((line) => line.split(",").slice(0, 2)));

const rows = [];
for (const { doc: name, year: y, url, final } of DOCS) {
  const doc = await open(name, url);
  // Typed rows come before the text, so that the page of the calculation is named; what the text says elsewhere must agree with them.
  const mine = merge(!y ? year2006[name](doc)
    : [...decided(doc, y), ...typed(doc), ...special[y](doc), ...inWords[y](doc, y), ...rates(doc, y), ...(y === 2005 ? [] : pay(doc, y)), ...ratio(doc, y)]);
  if (y) merge([...mine, ...decided(await open(name, ...final.map((f) => GAZETTE + f)), y)]);
  const pictures = mine.filter((r) => r.typed).length;
  console.log(`${name}: ${mine.length} figures, ${pictures} typed from pictures${y ? "; values and catch-up factors as in the gazette" : ""}`);
  rows.push(...mine);
}
const lines = rows.map((r) => [r.doc, r.figure, r.place, r.variant, r.about, r.value, units[r.figure], r.page, note(r)]);
const unnamed = rows.filter((r) => !units[r.figure]).map((r) => r.figure), unused = Object.keys(NOTES).filter((k) => !notesUsed.has(k));
if (unnamed.length || unused.length) throw new Error(`figures without a name: ${unnamed}; notes without a figure: ${unused}`);
writeFileSync(join(HOME, "figures", `${GROUP}.csv`), csv("doc,figure,place,variant,about,value,unit,page,note", lines));
writeFileSync(join(HOME, "documents", `${GROUP}.csv`), csv("doc,title,published,entered,url,mark,read_by,checked_by",
  DOCS.map((d) => [d.doc, d.title, d.published, ENTERED, d.url, "as published then", READER, ""])));
console.log(`${rows.length} figures written`);
