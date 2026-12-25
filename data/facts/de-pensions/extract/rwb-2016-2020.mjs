// Reads the official reasons for the German pension value of 1 July, 2016 to 2020, and writes the figures of the calculation.
//   node data/facts/de-pensions/extract/rwb-2016-2020.mjs          then: node data/facts/de-pensions/extract/rwb-2016-2020.check.mjs
// A figure is found by the words around it. Where a paper prints it more than once, all places must agree. Only numbers that stand in drawn
// formulas alone are typed from the picture of the page (TYPED), and the script looks for them in the scrambled text of that page.
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pages } from "../../../../tools/source.mjs";

const HOME = join(import.meta.dirname, ".."), GROUP = "rwb-2016-2020", ENTERED = "2026-12-25", READER = "Claude Opus 5.6 (script)";
const PAPERS = [
  { y: 2016, number: "199/16", final: "rwbestv_2016/BJNR136000016" },
  { y: 2017, number: "349/17", final: "rwbestv_2017/BJNR152200017" },
  { y: 2018, number: "140/18", final: "rwbestv_2018/BJNR083800018" },
  { y: 2019, number: "202/19", final: "rwbestv_2019/BJNR079100019" },
  { y: 2020, number: "191/20", final: "rwbestv_2020/BJNR122000020" },
];
const paperUrl = ({ y, number }) => `https://dserver.bundestag.de/brd/${y}/${number.replace("/", "-").padStart(7, "0")}.pdf`;
const finalUrl = ({ final }) => `https://www.gesetze-im-internet.de/${final}.html`;
/** The first six pages are the cover and the letter. They repeat the results. */
const FIRST_PAGE = 7;

const WEST = "DE-W", EAST = "DE-E", ALL = "DE", LANDS = [["alten", WEST], ["neuen", EAST]];
const PERCENT = 2, THOUSANDS = 3; // decimals to move: 18,7 percent is 0.187, thousand euros become millions
const N = "(\\d{1,3}(?:[. ]\\d{3})*(?:,\\d+)?)"; // 1.234,5 or 1 234,5

/** Read from the pictures: page, number as printed, figure, place, about. */
const TYPED = {
  2016: [
    [17, "0,5258", "pensioners_per_contributor", ALL, 2014], [17, "0,5220", "pensioners_per_contributor", ALL, 2015],
    [18, "32.254", "pay_before_last_adjusted", WEST, 2014], [18, "1,0378", "pay_factor", WEST, "2016-07-01"],
    [19, "25.581", "pay_before_last_adjusted", EAST, 2014], [19, "1,0548", "pay_factor", EAST, "2016-07-01"],
  ],
  2017: [
    [17, "0,5220", "pensioners_per_contributor", ALL, 2015], [17, "0,5250", "pensioners_per_contributor", ALL, 2016],
    [18, "33.515", "pay_before_last_adjusted", WEST, 2015], [18, "1,0206", "pay_factor", WEST, "2017-07-01"],
    [19, "26.864", "pay_before_last_adjusted", EAST, 2015], [19, "1,0374", "pay_factor", EAST, "2017-07-01"],
  ],
  2018: [[20, "0,5250", "pensioners_per_contributor", ALL, 2016], [21, "0,5189", "pensioners_per_contributor", ALL, 2017]],
};
const FROM_PICTURE = "typed from the picture of the page, the formula is scrambled in the text";

// What a reader has to know about single figures: document, figure, place, about.
const OLD_STATE = "also the base of pay_before_last_adjusted: until 2019 the law used no newer state of the data (pay_before_last_now)";
const NEW_STATE = "base of pay_before_last_adjusted; 2020 is the first year with this newer state of the data, section 68 (7)";
const COMPARE = "comparison value with eastern pay, section 255a (2)", WHOLE = "whole country at one average pay, section 255d (2)";
const SAVING = "share of 2012, kept by law for every later year";
const forBoth = (y, figure, note) => [WEST, EAST].map((place) => [`rwb-${y} ${figure} ${place} ${y - 2}`, note]);
const NOTES = {
  ...Object.fromEntries([2016, 2017, 2018, 2019].flatMap((y) => forBoth(y, "pay_before_last_then", OLD_STATE))),
  ...Object.fromEntries(forBoth(2020, "pay_before_last_now", NEW_STATE)),
  ...Object.fromEntries(PAPERS.flatMap(({ y }) => [y - 1, y - 2].map((t) => [`rwb-${y} saving_share DE ${t}`, SAVING]))),
  "rwb-2018 catch_up_factor DE 2018-07-01": "one value for the western pension value; none is set for the East any more",
  "rwb-2018 pension_value DE-E 2018-07-01": "the comparison value, because it is above the fixed step of 30.68",
  "rwb-2018 pension_value_formula DE-E 2017-07-01": "start of the comparison value: the eastern value until 30 June 2018",
  "rwb-2018 pension_value_formula DE-E 2018-07-01": `${COMPARE}; above the step of 95.8%, so it became the value`,
  "rwb-2019 pension_value DE-E 2019-07-01": "fixed step: 96.5% of the western value, section 255a (1)",
  "rwb-2019 pension_value_formula DE-E 2018-07-01": COMPARE,
  "rwb-2019 pension_value_formula DE-E 2019-07-01": `${COMPARE}; below the step of 96.5%, so not used`,
  "rwb-2019 net_average_pay DE 2018": "set by law, section 154 (3a) sentence 7",
  "rwb-2019 net_average_pay DE 2019": "follows western pay",
  "rwb-2020 pension_value DE-E 2020-07-01": "fixed step: 97.2% of the western value, section 255a (1)",
  "rwb-2020 pension_value_formula DE-E 2019-07-01": COMPARE,
  "rwb-2020 pension_value_formula DE-E 2020-07-01": `${COMPARE}; below the step of 97.2%, so not used`,
  "rwb-2020 net_average_pay DE 2020": "follows western pay",
  "rwb-2020 equivalent_contributors DE 2018": `counted anew, ${WHOLE}; 30837 in rwb-2019`,
  "rwb-2020 pensioners_per_contributor DE 2018": `counted anew, ${WHOLE}; 0.5057 in rwb-2019`,
  "rwb-2020 average_contribution DE 2018": WHOLE,
  "rwb-2020 average_contribution DE 2019": WHOLE,
};

/** A German number as a plain one with the digits as printed. */
function plain(text, move = 0) {
  const [whole, part = ""] = text.replace(/[. ]/g, "").split(","), after = part.length + move;
  const digits = (whole + part).padStart(after + 1, "0"), cut = digits.length - after;
  return after ? `${digits.slice(0, cut)}.${digits.slice(cut)}` : digits;
}

/** All pages as one line without headers, because sentences and tables run over page breaks. */
async function open(name, url, firstPage = 1) {
  const header = /^(?:\s|#|-\s?\d+\s?-|Drucksache \d+\/\d\d)*$/, starts = [];
  let text = "";
  for (const { page, text: raw } of (await pages(url)).filter((p) => p.page >= firstPage)) {
    const next = raw.split("\n").filter((line) => !header.test(line)).join(" ").replace(/\s+/g, " ").trim();
    text = /[a-zäöüß]-$/.test(text) && /^[a-zäöüß]/.test(next) ? text.slice(0, -1) : `${text} `;
    starts.push({ page, at: text.length });
    text += next;
  }
  return { name, text, pageAt: (i) => starts.findLast((s) => s.at <= i).page };
}

/** One row for every number in brackets of the pattern. A target is [figure, place, about, decimals to move], a list of them, or null to skip the number. */
function read(doc, [pattern, ...targets]) {
  const hits = [...doc.text.matchAll(new RegExp(pattern, "dg"))];
  if (!hits.length) throw new Error(`${doc.name}: not found: ${pattern}`);
  const row = (hit, i) => ([figure, place, about, move]) =>
    ({ doc: doc.name, figure, place, about: String(about), value: plain(hit[i + 1], move), page: doc.pageAt(hit.indices[i + 1][0]) });
  const list = (target) => (target === null ? [] : Array.isArray(target[0]) ? target : [target]);
  return hits.flatMap((hit) => targets.flatMap((target, i) => list(target).map(row(hit, i))));
}

/** What the regulation itself sets; also read from the final text in the gazette. */
const decided = (y) => [
  [`Der aktuelle Rentenwert beträgt ab dem 1\\. Juli ${y} ${N} Euro`, ["pension_value", WEST, `${y}-07-01`]],
  [`Der aktuelle Rentenwert \\(Ost\\) beträgt ab dem 1\\. Juli ${y} ${N} Euro`, ["pension_value", EAST, `${y}-07-01`]],
  y <= 2018 && [`Der Ausgleichsbedarf beträgt ab dem 1\\. Juli ${y} ${N}\\.`, ["catch_up_factor", y <= 2017 ? WEST : ALL, `${y}-07-01`]],
  y <= 2017 && [`Der Ausgleichsbedarf \\(Ost\\) beträgt ab dem 1\\. Juli ${y} ${N}\\.`, ["catch_up_factor", EAST, `${y}-07-01`]],
  y >= 2019 && [`Das Sicherungsniveau vor Steuern beträgt für das Jahr ${y} ${N} Prozent`, ["level_before_tax", ALL, y, PERCENT]],
].filter(Boolean);

/** The western value: the old one, the rise and the value by formula. Until 2018 also the catch-up factors of the year before. */
function west(y) {
  const now = `${y}-07-01`, before = `${y - 1}-07-01`;
  const old = `Rentenwertbestimmungsverordnung ${y - 1} (?:wurde )?der Wert des Ausgleichsbedarfs`, until = `bis zum 30\\. Juni ${y} auf ${N} festgesetzt`;
  return [
    [`von ${N} Euro auf ${N} Euro\\. Dies entspricht einem Anpassungssatz von (?:rund )?${N} Prozent`,
      ["pension_value", WEST, before], ["pension_value", WEST, now], ["pension_increase", WEST, now, PERCENT]],
    [y <= 2018 ? `Der aktuelle Rentenwert beträgt damit zum 1\\. Juli ${y} ${N} Euro` : `ermittelte aktuelle Rentenwert beträgt damit rechnerisch ${N} Euro`,
      ["pension_value_formula", WEST, now]],
    y <= 2018 && [`${old} ${until}`, ["catch_up_factor", WEST, before]],
    y <= 2018 && [`${old} \\(Ost\\) ${until}`, ["catch_up_factor", EAST, before]],
  ].filter(Boolean);
}

/** The eastern value: until 2017 by the same formula with eastern pay, since 2018 a fixed step of the western value or the comparison value, section 255a. */
function east(y) {
  const now = `${y}-07-01`, before = `${y - 1}-07-01`, rise = "Dies entspricht einem Anpassungssatz \\(Ost\\) von (?:rund )?";
  const increase = [`${rise}${N} Prozent`, ["pension_increase", EAST, now, PERCENT]];
  if (y <= 2017) return [
    increase,
    [`von ${N} Euro auf ${N} Euro\\. ${rise}`, ["pension_value", EAST, before], ["pension_value", EAST, now]],
    [`Der aktuelle Rentenwert \\(Ost\\) beträgt damit zum 1\\. Juli ${y} ${N} Euro`, ["pension_value_formula", EAST, now]],
  ];
  return [
    increase,
    [`Rentenwert \\(Ost\\) beträgt zum 1\\. Juli ${y} ${N} Prozent \\(Faktor ${N}\\) des aktuellen Rentenwerts`,
      ["east_share", EAST, now, PERCENT], ["east_share", EAST, now]],
    [`berechnete aktuelle Rentenwert \\(Ost\\) beträgt somit ab 1\\. Juli ${y} ${N} Euro`, ["pension_value_step", EAST, now]],
    [`Der Vergleichswert nach § 255a Absatz 2 SGB VI beträgt damit zum 1\\. Juli ${y} ${N} Euro`, ["pension_value_formula", EAST, now]],
    y === 2018 ? [`geltende aktuelle Rentenwert \\(Ost\\) in Höhe von ${N} Euro als Vorjahreswert`,
      [["pension_value", EAST, before], ["pension_value_formula", EAST, before]]] // one number, two meanings
      : [`der zum 1\\. Juli ${y - 1} berechnete Vergleichswert in Höhe von ${N} Euro`, ["pension_value_formula", EAST, before]],
  ];
}

/** Section 68 (2): pay per employee, and its correction by insured pay. */
function pay(y, land, place) {
  const each = "Bruttolöhne und -gehälter je Arbeitnehmer", there = `in den ${land} Ländern`, [last, two, three] = [y - 1, y - 2, y - 3];
  const then = [["pay_before_last_then", place, two], ["pay_third_last_then", place, three]];
  return [
    [`${each} betrugen ${there} im Jahr ${last} \\(BEt-1\\) ${N} Euro`, ["pay_last", place, last]],
    y <= 2019 && [`${each} betrugen ${there} im Jahr ${two} \\(BE\\* ?t-2\\) ${N} Euro und im Jahr ${three} \\(BE\\* ?t-3\\) ${N} Euro`, ...then],
    y >= 2020 && [`${each} ${there} betrugen im Jahr ${two} nach VGR-Datenstand zu Beginn des Kalenderjahres ${y} \\(BE\\*\\* ?t-2\\) ${N} Euro`,
      ["pay_before_last_now", place, two]],
    y >= 2020 && [`${each} ${there} nach dem Datenstand aus der Rentenwertbestimmungsverordnung ${last} betrugen `
      + `für das Jahr ${two} \\(BE\\* ?t- ?2\\) ${N} Euro und für das Jahr ${three} \\(BE\\* ?t-3\\) ${N} Euro`, ...then],
    [`beitragspflichtigen ${each} betrugen ${there} im Jahr ${two} \\(bBEt-2\\) ${N} Euro und im Jahr ${three} \\(bBEt-3\\) ${N} Euro`,
      ["insured_pay_before_last", place, two], ["insured_pay_third_last", place, three]],
    y >= 2018 && [`${each} ${there} im Jahr ${two} unter Berücksichtigung der beitragspflichtigen Bruttolöhne und -gehälter betrugen ${N} Euro`,
      ["pay_before_last_adjusted", place, two]],
    y >= 2018 && [`beträgt der Faktor für die Veränderung der ${each} ${there} ${N}\\.`, ["pay_factor", place, `${y}-07-01`]],
  ].filter(Boolean);
}

/** A table with the last two years, for West and East or for the whole country. */
function table(y, heading, unit, figure, { move = 0, whole = false } = {}) {
  const row = (t) => (whole ? `${t} ${N}${unit}` : `${t} alte Länder: ${N}${unit} neue Länder: ${N}${unit}`), places = whole ? [ALL] : [WEST, EAST];
  return [`${heading} ${row(y - 2)} ${row(y - 1)}`, ...[y - 2, y - 1].flatMap((t) => places.map((place) => [figure, place, t, move]))];
}

/** Section 68 (3): contribution rate and saving share. A paper names both rates only if they differ. */
function rate(y) {
  const years = [y - 1, y - 2], start = `Rentenversicherung des Jahres ${y - 1}`, rates = years.map((t) => ["contribution_rate", ALL, t, PERCENT]);
  return [
    y === 2016 || y === 2019 ? [`${start} \\(${N} Prozent\\) gegenüber dem Jahr ${y - 2} \\(${N} Prozent\\)`, ...rates]
      : [`${start} gegenüber dem Jahr ${y - 2} in Höhe von ${N} Prozent`, rates],
    [`\\(Altersvorsorgeanteil\\) in Höhe von ${N} (?:vom Hundert|Prozent)`, years.map((t) => ["saving_share", ALL, t, PERCENT])],
    [`einen Faktor von ${N} ergeben`, ["rate_factor", ALL, `${y}-07-01`]],
  ];
}

/** Section 68 (4): pensioners and contributors. From 2020 on contributors are counted for the whole country at once. */
function ageing(y) {
  const now = `${y}-07-01`, whole = y >= 2020, thousand = " Tsd\\.", euros = " Euro", volume = { move: THOUSANDS };
  const count = "Daraus ergeben sich folgende Anzahlen an", sum = "zugrunde zu legen:";
  return [
    table(y, "Aufwendungen für Renten und Rententeile:", thousand + euros, "pension_volume", volume),
    table(y, "Grundlage von 45 Entgeltpunkten:", euros, "standard_pension_year"),
    table(y, `${count} Äquivalenzrentnern:`, thousand, "equivalent_pensioners"),
    table(y, `Äquivalenzrentnern ${sum}`, thousand, "equivalent_pensioners", { whole: true }),
    table(y, "und der Bezieher von Arbeitslosengeld:", thousand + euros, "contribution_volume", { ...volume, whole }),
    table(y, "Beiträge auf Durchschnittsentgelte?:", euros, "average_contribution", { whole }),
    table(y, `${count} Äquivalenzbeitragszahlern:`, thousand, "equivalent_contributors", { whole }),
    !whole && table(y, `Äquivalenzbeitragszahlern ${sum}`, thousand, "equivalent_contributors", { whole: true }),
    ...(y >= 2019 ? [y - 2, y - 1].map((t) => [`Rentnerquotient ${t} \\(RQ t-[12]\\): [^,]*= (0,\\d{4})`, ["pensioners_per_contributor", ALL, t]]) : []),
    [`Rentnerquotient im vorvergangenen Kalenderjahr,[^,]{0,50}? ${N}\\. `, ["ageing_weight", ALL, now]],
    [`zu Beitragszahlenden abbildet, mit ${N}\\.`, ["ageing_factor", ALL, now]],
  ].filter(Boolean);
}

/** Sections 154 (3a) and 255e, first used in 2019: net standard pension, net average pay and the level. */
function level(y) {
  const is = "[^=]{0,8}= ?", now = `${y}-07-01`, standard = ["standard_pension_level", ALL, y];
  const parts = ["social_contribution_total", "contribution_rate", "care_rate", "unemployment_insurance_rate", "health_rate", "health_extra_rate"];
  const all = (t) => `Der Gesamtsozialversicherungsbeitragssatz für das Jahr ${t} beträgt ${N} Prozent\\. Er ergibt sich aus der Summe der `
    + `für das Jahr ${t} geltenden Beitragssätze in der allgemeinen Rentenversicherung \\(${N} Prozent\\), in der gesetzlichen Pflegeversicherung `
    + `\\(${N} Prozent\\) und zur Arbeitsförderung \\(${N} Prozent\\) sowie des allgemeinen Beitragssatzes in der gesetzlichen Krankenversicherung `
    + `\\(${N} Prozent\\), zuzüglich des durchschnittlichen Zusatzbeitragssatzes in Höhe von ${N} Prozent`;
  return [
    [`nach § 154 Absatz 3 SGB VI mindestens ${N} Prozent`, ["level_floor", ALL, y, PERCENT]],
    [`vSR${is}\\(${N} Euro\\) ?− .{0,3}\\(${N} ?Euro\\) × \\(${N} %\\).{0,3} vSR${is}\\(${N} Euro\\) ?− \\(${N} Euro\\) vSR${is}${N} Euro`,
      standard, standard, ["social_contribution_pensioner", ALL, y, PERCENT],
      standard, ["standard_pension_contributions", ALL, y], ["net_standard_pension", ALL, y]],
    [`vDE${is}${N} Euro × ${N} × ${N} vDE${is}${N} Euro`,
      ["net_average_pay", ALL, y - 1], ["pay_factor", WEST, now], ["net_share_pay_factor", ALL, now], ["net_average_pay", ALL, y]],
    ...[y - 1, y].flatMap((t) => [
      [`Die Nettoquote für das Jahr ${t} beträgt ${N} Prozent`, ["net_share_pay", ALL, t, PERCENT]],
      [`Wert der Nettoquote für das Jahr ${t}: .{0,400}?\\(100 % − ${N} %\\)`, ["social_contribution_employee", ALL, t, PERCENT]],
      [all(t), ...parts.map((figure) => [figure, ALL, t, PERCENT])],
    ]),
  ];
}

/** What the rise costs the general pension insurance. Until 2019 the text gives the table column by column. */
function cost(y) {
  const first = ["rise_cost_first_year", ALL, y], full = ["rise_cost_full_year", ALL, y + 1], euros = (n) => Array(n).fill(`${N} Mio\\. Euro`).join(" ");
  if (y <= 2017) return [`knappschaftliche Rentenversicherung ${euros(4)}`, first, null, full, null];
  if (y <= 2019) return [`${y} ab ${y + 1} p\\.a\\. ${euros(6)}`, null, first, null, null, full, null];
  return [`allgemeine Rentenversicherung ${euros(2)}`, first, full];
}

/** Drawn formulas come out of the PDF with their parts in another order (33.515 as 515.33, 1,0378 as ,03781) or, in 2018, with every character replaced. */
function disguises(printed) {
  const [, a, mark, b] = /^(\d+)([.,])(\d+)$/.exec(printed), code = Object.fromEntries([..."0123456789,."].map((c, i) => [c, "3456789;<=/1"[i]]));
  return [printed, b + mark + a, mark + b + a, [...printed].map((c) => code[c]).join("")];
}

/** The typed numbers of a year. Stops if one is not on its page in any form. */
async function typed(paper) {
  const all = await pages(paperUrl(paper));
  return (TYPED[paper.y] ?? []).map(([page, printed, figure, place, about]) => {
    const { text } = all.find((p) => p.page === page);
    if (!disguises(printed).some((form) => text.includes(form))) throw new Error(`rwb-${paper.y}: ${printed} is not on page ${page}`);
    return { doc: `rwb-${paper.y}`, figure, place, about: String(about), value: plain(printed), page, note: FROM_PICTURE };
  });
}

/** One row per figure; stops if two places in a paper disagree. */
function merge(rows) {
  const kept = new Map();
  for (const row of rows) {
    const key = `${row.doc} ${row.figure} ${row.place} ${row.about}`, first = kept.get(key);
    if (first && Number(first.value) !== Number(row.value)) throw new Error(`${key}: ${first.value} on page ${first.page}, ${row.value} on page ${row.page}`);
    if (!first) kept.set(key, { ...row, key });
  }
  return [...kept.values()];
}

/** All figures of one paper, after comparing what was set with the final text. */
async function figures(paper) {
  const { y } = paper, doc = await open(`rwb-${y}`, paperUrl(paper), FIRST_PAGE), final = await open(`rwb-${y}`, finalUrl(paper));
  const pays = LANDS.flatMap(([land, place]) => pay(y, land, place));
  const patterns = [...decided(y), ...west(y), ...east(y), ...pays, ...rate(y), ...ageing(y), ...(y >= 2019 ? level(y) : []), cost(y)];
  const rows = merge([...patterns.flatMap((p) => read(doc, p)), ...await typed(paper)]);
  const law = merge(decided(y).flatMap((p) => read(final, p))), other = law.filter((l) => rows.find((r) => r.key === l.key)?.value !== l.value);
  if (other.length) throw new Error(`the final text differs: ${other.map((o) => `${o.key}: ${o.value}`)}`);
  console.log(`rwb-${y}: ${rows.length} figures, ${rows.filter((r) => r.note).length} of them typed from pictures; ${law.length} values as in the final text`);
  return rows;
}

/** The date on the cover: 20.04.16. */
async function published(paper) {
  const [cover] = await pages(paperUrl(paper)), [, day, month] = /(\d\d)\.(\d\d)\.\d\d\s+AIS/.exec(cover.text);
  return `${paper.y}-${month}-${day}`;
}

/** Units stand in the shared list of names and in those of the groups. */
function readUnits() {
  const lines = readdirSync(HOME).filter((f) => /^names.*\.csv$/.test(f)).flatMap((f) => readFileSync(join(HOME, f), "utf8").split("\n").slice(1));
  return Object.fromEntries(lines.map((line) => line.split(",").slice(0, 2)));
}

function save(kind, head, rows) {
  const cell = (x) => (/[",\n]/.test(x) ? `"${String(x).replaceAll('"', '""')}"` : String(x));
  writeFileSync(join(HOME, kind, `${GROUP}.csv`), `${[head.split(","), ...rows].map((r) => r.map(cell).join(",")).join("\n")}\n`);
}

const rows = [], documents = [], units = readUnits();
for (const paper of PAPERS) {
  rows.push(...await figures(paper));
  documents.push([`rwb-${paper.y}`, `Rentenwertbestimmungsverordnung ${paper.y} with reasons, Bundesrat paper ${paper.number}`, await published(paper), ENTERED,
    paperUrl(paper), "as published then", READER, ""]);
}
const unused = Object.keys(NOTES).filter((key) => !rows.some((r) => r.key === key)), unnamed = rows.filter((r) => !units[r.figure]);
if (unused.length || unnamed.length) throw new Error(`notes without a figure: ${unused}; figures without a name: ${unnamed.map((r) => r.figure)}`);
save("figures", "doc,figure,place,variant,about,value,unit,page,note",
  rows.map((r) => [r.doc, r.figure, r.place, "actual", r.about, r.value, units[r.figure], r.page, [NOTES[r.key], r.note].filter(Boolean).join("; ")]));
save("documents", "doc,title,published,entered,url,mark,read_by,checked_by", documents);
console.log(`${rows.length} figures written`);
