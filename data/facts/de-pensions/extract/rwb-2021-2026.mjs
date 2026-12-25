// Reads the official reasons for the German pension value of 1 July, 2021 to 2026, and writes the figures of the calculation.
//   node data/facts/de-pensions/extract/rwb-2021-2026.mjs
// A figure is found by the words around it, never typed. Where a paper prints it more than once, all places must agree.
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pages } from "../../../../tools/source.mjs";

const HOME = join(import.meta.dirname, ".."), GROUP = "rwb-2021-2026", ENTERED = "2026-12-25", READER = "Claude Opus 5.6 (script)";
const PAPERS = "https://dserver.bundestag.de/", GAZETTE = "https://www.gesetze-im-internet.de/";

const regulation = (y, published, number, final) => ({
  y, published, url: `${PAPERS}brd/${y}/0${number}-${y - 2000}.pdf`, final: `${GAZETTE}rwbestv_${y}/${final}.html`,
  title: `Rentenwertbestimmungsverordnung ${y} with reasons, Bundesrat paper ${number}/${y - 2000}`,
});
const DOCS = [
  regulation(2021, "2021-04-29", 339, "BJNR125400021"),
  {
    y: 2022, published: "2022-05-06", url: `${PAPERS}btd/20/016/2001680.pdf`, final: `${GAZETTE}rwbestg_2022/BJNR097800022.html`,
    title: "Rentenwertbestimmungsgesetz 2022 (article 3 of the bill, Bundestag paper 20/1680) with reasons; also Bundesrat paper 170/22 of 14 April 2022",
    second: `${PAPERS}brd/2022/0170-22.pdf`,
    misprints: ["rwb-2022 pension_value DE-E 2022-07-01: 33.52 on page 54"], // the rise next to it, 6.12% on 33.47, only fits 35.52
  },
  regulation(2023, "2023-04-26", 181, "BJNR0A40A0023"),
  regulation(2024, "2024-04-24", 188, "BJNR0C20A0024"),
  regulation(2025, "2025-04-30", 190, "BJNR0940A0025"),
  regulation(2026, "2026-04-30", 243, "BJNR0B20A0026"),
];

// What a reader has to know about a figure: by name, or by document, name, place and about.
const REVISED = "insured pay after the revision of the statistics, the year before still unrevised: lowers pay growth by about 2 points";
const COMPARE = "comparison value with eastern pay, section 255a (2)", STEP = "of the western value, section 255a (1)";
const WHOLE = "whole country as known at the start of 2024, section 255d (4); rwb-2024 used western pay";
const NOTES = {
  "saving_share": "share of 2012, kept by law for every later year",
  "rwb-2021 pension_value DE-W 2021-07-01": "formula gives less, but the value must not fall, section 68a (1)",
  "rwb-2021 pension_value DE-E 2021-07-01": `fixed step: 97.9% ${STEP}`,
  "rwb-2021 pension_value_formula DE-W 2021-07-01": "below the old value, so not used",
  "rwb-2021 pension_value_formula DE-E 2020-07-01": COMPARE,
  "rwb-2021 pension_value_formula DE-E 2021-07-01": `${COMPARE}; below the step of 97.9%, so not used`,
  "rwb-2021 pension_increase DE-W 2021-07-01": "printed in words: the value does not change",
  "rwb-2021 insured_pay_before_last DE-W 2019": REVISED,
  "rwb-2021 insured_pay_before_last DE-E 2019": REVISED,
  "rwb-2021 average_contribution DE 2019": "old method: on the average pay of the same year (Anlage 1)",
  "rwb-2021 average_contribution DE 2020": "old method: on the average pay of the same year (Anlage 1)",
  "rwb-2021 level_before_tax DE 2021": "raised by the revision of the insurance statistics; 48.4% without it",
  "rwb-2022 pension_value DE-W 2022-07-01": "value by formula times 0.9883: all skipped cuts made up at once, section 255h (3) no. 3",
  "rwb-2022 pension_value DE-E 2022-07-01": `fixed step: 98.6% ${STEP}`,
  "rwb-2022 catch_up_factor DE 2021-07-01": "set by law afterwards, section 255g: 33.79 / 34.19",
  "rwb-2022 pension_value_formula DE-W 2021-07-01": "33.08 of rwb-2021 times 33421 / 32723",
  "rwb-2022 pension_value_formula DE-E 2021-07-01": "comparison value, set by law, section 255a (3): 32.78 of rwb-2021 times 28478 / 27944",
  "rwb-2022 pension_value_formula DE-E 2022-07-01": `${COMPARE}; below the step of 98.6%, so not used`,
  "rwb-2022 net_average_pay DE 2021": "set by law, section 154 (3a) sentence 7: 33282.23 of rwb-2021 times 33421 / 32723",
  "rwb-2022 equivalent_contributors DE 2020": "number of rwb-2021, old method, section 255j",
  "rwb-2022 average_contribution DE 2021": "new method, section 68 (4): final average pay of the year before times pay growth",
  "rwb-2023 pension_value DE-E 2023-07-01": "comparison value capped at the western value, section 255a (2) sentence 7",
  "rwb-2023 pension_value_formula DE-E 2022-07-01": COMPARE,
  "rwb-2023 pension_value_formula DE-E 2023-07-01": `${COMPARE}; above the western value, so capped`,
  "rwb-2024 pension_value DE 2024-07-01": "follows the floor, section 255e; one value for East and West from now on",
  "rwb-2024 pension_value_formula DE 2024-07-01": "below the floor, so not used",
  "rwb-2024 pay_factor DE-W 2024-07-01": "western pay, used for the first value for the whole country",
  "rwb-2025 pension_value DE 2025-07-01": "follows the floor, section 255i; no value by formula printed",
  "rwb-2025 pay_before_last_then DE 2023": WHOLE,
  "rwb-2025 pay_third_last_then DE 2022": WHOLE,
  "rwb-2025 insured_pay_third_last DE 2022": WHOLE,
  "rwb-2026 pension_value DE 2026-07-01": "follows the floor, section 255i; no value by formula and no level printed",
};

// A reading is a pattern and, for every number in brackets, where it goes: [figure, place, about, decimals to move], or null to skip it.
// A pair of phrases in front limits it to the part of the paper between them.
const N = "(\\d{1,3}(?:[. ]\\d{3})*(?:,\\d+)?)"; // 1.234,5 or 1 234,5
const IS = "[^=]{0,8}= ?"; // years may stand before the sign, but the text of 2022 lost its small letters
const PERCENT = 2, THOUSANDS = 3; // 18,6 percent is 0.186, thousand euros become millions
const july = (y) => `${y}-07-01`, one = (y) => (y >= 2024 ? "DE" : "DE-W"); // one value for East and West since 2024

/** What the law itself sets; also read from the final text in the gazette. */
const decided = (y) => [
  [`Der aktuelle Rentenwert beträgt ab dem 1\\. Juli ${y} ${N} Euro`, ["pension_value", one(y), july(y)]],
  ...(y <= 2023 ? [[`Der aktuelle Rentenwert \\(Ost\\) beträgt ab dem 1\\. Juli ${y} ${N} Euro`, ["pension_value", "DE-E", july(y)]]] : []),
  ...(y >= 2022 ? [[`Der Ausgleichsbedarf beträgt ab dem 1\\. Juli ${y} ${N}\\.`, ["catch_up_factor", "DE", july(y)]]] : []),
  ...(y <= 2025 ? [[`Das Sicherungsniveau vor Steuern beträgt für das Jahr ${y} ${N} Prozent`, ["level_before_tax", "DE", y, PERCENT]]] : []),
];

/** Old value, rise and old catch-up factor. */
const rise = (y) => [
  ...(y >= 2025 ? [[`von ${N} Euro auf ${N} Euro\\. Dies entspricht einem Anpassungssatz`,
    ["pension_value", "DE", july(y - 1)], ["pension_value", "DE", july(y)]]] : []), // before 2025 the formula shows the old value
  y === 2021 ? ["Die Höhe des aktuellen Rentenwerts verändert sich damit nicht()", ["pension_increase", "DE-W", july(y)]] // no digit there: 0
    : [`Dies entspricht einem Anpassungssatz von ${N} Prozent`, ["pension_increase", one(y), july(y), PERCENT]],
  ...(y >= 2023 ? [[`${y === 2023 ? "beträgt seitdem" : "bestehende Ausgleichsbedarf beträgt"} ${N}`, ["catch_up_factor", "DE", july(y - 1)]]] : []),
];

/** Section 68 (1): the formula. For the East it is the comparison value. */
const formula = (y, sign, place, start, result) => {
  const factors = [["pay_factor", place, july(y)], ["rate_factor", "DE", july(y)], ["ageing_factor", "DE", july(y)]];
  return [`${sign}${IS}${N} Euro × ${N} × ${N} × ${N} = ${N} Euro`, [start, place, july(y - 1)], ...factors, ["pension_value_formula", result, july(y)]];
};

/** Section 68 (2): pay per employee, and its correction by insured pay. */
const pay = (y, land, place) => {
  const last = y - 1, before = y - 2, third = y - 3, factor = ["pay_factor", place, july(y)];
  return [
    [`je Arbeitnehmer betrugen${land} im Jahr ${last} \\(BEt-1\\) ${N} Euro`, ["pay_last", place, last]],
    [`je Arbeitnehmer${land} betrugen im Jahr ${before} nach VGR-Datenstand zu Beginn des Kalenderjahres ${y} \\(BE\\*\\* ?t-2\\) ${N} Euro`,
      ["pay_before_last_now", place, before]],
    [`je Arbeitnehmer${land} nach dem Datenstand [\\w ]+ betrugen für das Jahr ${before} \\(BE\\* ?t-2\\) ${N} Euro und für das Jahr ${third} `
      + `\\(BE\\* ?t-3\\) ${N} Euro`, ["pay_before_last_then", place, before], ["pay_third_last_then", place, third]],
    [`beitragspflichtigen Bruttolöhne und -gehälter je Arbeitnehmer betrugen${land} im Jahr ${before} \\(bBEt-2\\) ${N} Euro und im Jahr ${third} `
      + `\\(bBEt-3\\) ${N} Euro`, ["insured_pay_before_last", place, before], ["insured_pay_third_last", place, third]],
    [`je Arbeitnehmer${land} im Jahr ${before} unter Berücksichtigung der beitragspflichtigen Bruttolöhne und -gehälter betrugen ${N} Euro`,
      ["pay_before_last_adjusted", place, before]],
    [`${N} Euro ${N} Euro ?= ${N} (?:BEt−2 BE\\d+ )?Bei der .{0,99} beträgt der Faktor für die Veränderung der Bruttolöhne und -gehälter je Arbeitnehmer`
      + `${land} ${N}\\.`, ["pay_last", place, last], ["pay_before_last_adjusted", place, before], factor, factor],
  ];
};

/** Section 68 (3) and (4): contribution rates, pensioners per contributor. Printed only while the formula counted, up to 2024. */
const ratio = (y) => {
  const now = july(y), last = y - 1, before = y - 2, lands = (figure, t, move) => [[figure, "DE-W", t, move], [figure, "DE-E", t, move]];
  const volume = [/Gesamtvolumen der Renten abzüglich erstatteter Aufwendungen für Renten und Rententeile[^.]{0,40}:/, /Regelaltersrenten aus/];
  const standard = [/Regelaltersrenten aus der allgemeinen Rentenversicherung auf der Grundlage/, /Daraus ergeben sich/];
  const heads = [/Daraus ergeben sich folgende Anzahlen an Äquivalenzrentnern/, /Berechnung der Anzahl der Äquivalenzbeitragszahler/];
  return [
    [`100 − ${N} − ${N} 100 − ${N} − ${N} ?= ?${N} ${N} ?= ?${N}`, ["saving_share", "DE", last, PERCENT], ["contribution_rate", "DE", last, PERCENT],
      ["saving_share", "DE", before, PERCENT], ["contribution_rate", "DE", before, PERCENT], null, null, ["rate_factor", "DE", now]],
    ...(y <= 2022 ? [before, last] : [last]).flatMap((t) => [
      [volume, `${t}:? alte Länder: ${N} Tsd\\. Euro neue Länder: ${N} Tsd\\. Euro`, ...lands("pension_volume", t, THOUSANDS)],
      [standard, `${t}:? alte Länder: ${N} Euro neue Länder: ${N} Euro`, ...lands("standard_pension_year", t)],
      [heads, `${t}:? alte Länder: ${N} Tsd\\. neue Länder: ${N} Tsd\\.`, ...lands("equivalent_pensioners", t)],
    ]),
    [`Äquivalenzrentnern zugrunde zu legen: ${before} ${N} Tsd\\. ${last} ${N} Tsd\\.`,
      ["equivalent_pensioners", "DE", before], ["equivalent_pensioners", "DE", last]],
    ...(y === 2021 ? contributorsUntil2021(before, last) : contributors(y)),
    ...[before, last].map((t) => [`Rentnerquotient ${t} \\(RQ t-[12]\\): .{0,130}?${N} Tsd\\. ${N} Tsd\\. ?= ${N}`,
      ["equivalent_pensioners", "DE", t], ["equivalent_contributors", "DE", t], ["pensioners_per_contributor", "DE", t]]),
    [`× ${N} \\+ 1\\)? ?= ${N}`, ["ageing_weight", "DE", now], ["ageing_factor", "DE", now]],
    [`beträgt der Nachhaltigkeitsfaktor ${N}\\.`, ["ageing_factor", "DE", now]],
  ];
};
const contributorsUntil2021 = (before, last) => [
  [`Arbeitslosengeld: ${before} ${N} Tsd\\. Euro ${last} ${N} Tsd\\. Euro`,
    ["contribution_volume", "DE", before, THOUSANDS], ["contribution_volume", "DE", last, THOUSANDS]],
  [`Beiträge auf Durchschnittsentgelt: ${before} ${N} Euro ${last} ${N} Euro`, ["average_contribution", "DE", before], ["average_contribution", "DE", last]],
];
const contributors = (y) => [
  [`Arbeitslosengeld(?: für das Kalenderjahr ${y - 1})?: ${y - 1} ${N} Tsd\\. Euro`, ["contribution_volume", "DE", y - 1, THOUSANDS]],
  [`DBRV${IS}${N} ?% × ${N} Euro × ${N} DBRV${IS}${N} Euro`, ["contribution_rate", "DE", y - 1, PERCENT], ["average_pay", "DE", y - 2],
    ["pay_factor_unadjusted", "DE-W", july(y)], ["average_contribution", "DE", y - 1]],
];

/** Sections 154 (3a) and 255e, in 2026 section 154a: net average pay, what is left of pay and pension, the value for the floor. */
const floor = (y) => [
  [`Mindestsicherungsniveaus? von ${N} Prozent`, ["level_floor", "DE", y, PERCENT]],
  [`vDE${IS}${N} Euro × ${N} × ${N} vDE${IS}${N} Euro`, ["net_average_pay", "DE", y - 1], ["pay_factor", y >= 2025 ? "DE" : "DE-W", july(y)],
    ["net_share_pay_factor", "DE", july(y)], ["net_average_pay", "DE", y]],
  ...[y - 1, y].map((t) => [`Nettoquote(?: des Durchschnittsentgelts)? für das Jahr ${t} beträgt(?: somit wie für das Jahr ${t - 1} ebenfalls)? ${N} Prozent`,
    ["net_share_pay", "DE", t, PERCENT]]),
  ...(y <= 2022 ? [y - 1, y] : [y]).flatMap(contributions), // later papers take last year's rates from the paper before
  ...(y >= 2022 ? [
    [`Wert der Nettoquote der Standardrente für das Jahr ${y} .{0,200}?= (\\d\\d,\\d\\d) %`, ["net_share_pension", "DE", y, PERCENT]],
    [`aufgerundet und beträgt damit ${N} Euro`, ["pension_value_floor", one(y), july(y)]],
  ] : []),
];
/** Social contributions as announced for a year, and the employee's half. */
const contributions = (t) => {
  const notice = [`Der Gesamtsozialversicherungsbeitragssatz für das Jahr ${t} beträgt`, /Bekanntmachung/];
  const rate = (pattern, figure) => [notice, pattern, [figure, "DE", t, PERCENT]];
  return [
    [`Wert der Nettoquote(?: des Durchschnittsentgelts)? für das Jahr ${t}: .{0,400}?\\(100 % − ${N} %\\)`, ["social_contribution_employee", "DE", t, PERCENT]],
    rate(`beträgt ${N} Prozent`, "social_contribution_total"),
    rate(`Rentenversicherung \\(${N} Prozent\\)`, "contribution_rate"),
    rate(`Krankenversicherung \\(${N} Prozent\\)`, "health_rate"),
    rate(`Zusatzbeitragssatz(?: \\(|es in Höhe von )${N} Prozent`, "health_extra_rate"),
    rate(`Pflegeversicherung \\(${N} Prozent\\)`, "care_rate"),
    rate(`Arbeitsförderung \\(${N} Prozent\\)`, "unemployment_insurance_rate"),
  ];
};

/** The net standard pension behind the level. The paper of 2026 prints no level, only the pensioner's contributions. */
const level = (y) => {
  const gross = ["standard_pension_level", "DE", y], share = ["social_contribution_pensioner", "DE", y, PERCENT];
  if (y === 2026) return [[`Wert der Nettoquote der Standardrente für das Jahr ${y} .{0,200}?− \\(${N} %\\)`, share]];
  return [[`vSR${IS}\\(${N} Euro\\) − \\(?\\(${N} ?Euro\\) × \\(${N} %\\)\\)? vSR${IS}\\(${N} Euro\\) − \\(${N} Euro\\) vSR${IS}${N} Euro`,
    gross, gross, share, gross, ["standard_pension_contributions", "DE", y], ["net_standard_pension", "DE", y]]];
};

/** Section 255a: the eastern value until 2023. */
const east = (y) => [
  [`von ${N} Euro auf ${N} Euro\\. Dies entspricht einem Anpassungssatz \\(Ost\\) von ${N} Prozent`,
    ["pension_value", "DE-E", july(y - 1)], ["pension_value", "DE-E", july(y)], ["pension_increase", "DE-E", july(y), PERCENT]],
  [`bARO${IS}${N} Euro × ${N} = ${N} Euro`, ["pension_value", "DE-W", july(y)], ["east_share", "DE-E", july(y)], ["pension_value_step", "DE-E", july(y)]],
  ...pay(y, " in den neuen Ländern", "DE-E"),
  formula(y, "VGW", "DE-E", "pension_value_formula", "DE-E"),
];

const only2021 = [
  [`von ${N} Prozent für das Jahr 2020 auf`, ["level_before_tax", "DE", 2020, PERCENT]],
  [`Ohne diese Revision hätte sich für das Jahr 2021 ein Sicherungsniveau vor Steuern von ${N} Prozent`, ["level_before_tax_adjusted", "DE", 2021, PERCENT]],
];
/** How the skipped cut of 2021 is made up (section 255h), and what the law corrects for the revised insurance statistics. */
const only2022 = [
  [`Der Ausgleichsbedarf beträgt ab dem 1\\. Juli 2021 ${N}\\.`, ["catch_up_factor", "DE", july(2021)]],
  [`${N} Der hälftige Anpassungsfaktor wird ermittelt`, ["adjustment_factor", "DE-W", july(2022)]],
  [`mit dem hälftigen Anpassungsfaktor ${N}\\.`, ["adjustment_factor_half", "DE-W", july(2022)]],
  [`Rentenwert nach § 255h Absatz 3 Nummer 2 SGB VI beträgt somit ${N} Euro`, ["pension_value_half_rise", "DE-W", july(2022)]],
  [`Rentenwert nach § 255h Absatz 3 Nummer 3 SGB VI beträgt somit ${N} Euro`, ["pension_value_full_catch_up", "DE-W", july(2022)]],
  ...[["alten", "DE-W"], ["neuen", "DE-E"]].map(([land, place]) => {
    const insured = `beitragspflichtige Entgelt in den ${land} Ländern für das Jahr 2018 beträgt ${N} Euro`;
    return [`Das unrevidierte ${insured} und das revidierte ${insured}`, ["insured_pay_unrevised", place, 2018], ["insured_pay_revised", place, 2018]];
  }),
  [`bereinigte verfügbare Durchschnittsentgelt für das Jahr 2021 beträgt damit ${N} Euro`, ["net_average_pay", "DE", 2021]],
  [`gerundet und beträgt damit zum 1\\. Juli 2021 ${N} Euro`, ["pension_value_formula", "DE-W", july(2021)]],
  [`gilt der Wert ${N} Euro als Vorjahreswert`, ["pension_value_formula", "DE-E", july(2021)]],
];

/** Extra spending of the general pension insurance; miners' insurance, farmers and accident insurance are left out. */
const costs = (y) => [[`allgemeine Rentenversicherung ${N} (?:Mio|Millionen)\\.? Euro ${N} (?:Mio|Millionen)\\.? Euro`,
  ["rise_cost_first_year", "DE", y], ["rise_cost_full_year", "DE", y + 1]]];

const readings = (y) => [
  ...decided(y), ...rise(y), ...(y === 2021 ? only2021 : y === 2022 ? only2022 : []),
  ...(y <= 2024 ? [formula(y, "AR", "DE-W", "pension_value", one(y))] : []),
  ...(y <= 2024 ? pay(y, " in den alten Ländern", "DE-W") : pay(y, "", "DE")),
  ...(y <= 2024 ? ratio(y) : []), ...floor(y), ...level(y), ...(y <= 2023 ? east(y) : []), ...costs(y),
];

/** A German number as a plain one with the digits as printed. */
function plain(text, move = 0) {
  const [whole, part = ""] = text.replace(/[. ]/g, "").split(","), after = part.length + move;
  const digits = (whole + part).padStart(after + 1, "0"), cut = digits.length - after;
  return after ? `${digits.slice(0, cut)}.${digits.slice(cut)}` : digits;
}

/** All pages as one text without headers, because sentences and tables run over page breaks. */
async function open(name, url) {
  const header = /^(?:\s|[-–] ?\d+ ?[-–]|Drucksache \d+\/\d+|Deutscher Bundestag|20\. Wahlperiode|[-–])+$/, starts = [];
  let text = "";
  for (const { page, text: raw } of await pages(url)) {
    const lines = raw.replace(/[\0\ufffc]/g, "").normalize("NFKC").split("\n").filter((line) => !header.test(line));
    const next = lines.join(" ").replace(/\s+/g, " ").replace(/(\w)- (?=[A-ZÄÖÜ])/g, "$1-").trim();
    text = /[a-zäöüß]-$/.test(text) && /^[a-zäöüß]/.test(next) ? text.slice(0, -1) : `${text} `;
    starts.push({ page, at: text.length });
    text += next;
  }
  return { name, text, pageAt: (i) => starts.findLast((s) => s.at <= i).page };
}

function part(doc, [from, to]) {
  const start = doc.text.search(from), length = doc.text.slice(start).search(to);
  if (start < 0 || length < 0) throw new Error(`${doc.name}: no part from ${from} to ${to}`);
  return { name: doc.name, text: doc.text.slice(start, start + length), pageAt: (i) => doc.pageAt(start + i) };
}

/** A row for every number the reading finds, at every place where it is printed. */
function read(doc, [first, ...rest]) {
  if (Array.isArray(first)) return read(part(doc, first), rest);
  const hits = [...doc.text.matchAll(new RegExp(first, "dg"))];
  if (!hits.length) throw new Error(`${doc.name}: not found: ${first}`);
  return hits.flatMap((hit) => rest.flatMap((target, i) => {
    if (!target) return [];
    const [figure, place, about, move] = target, value = plain(hit[i + 1], move), page = doc.pageAt(hit.indices[i + 1][0]);
    return { key: `${doc.name} ${figure} ${place} ${about}`, doc: doc.name, figure, place, about, value, page };
  }));
}
const figures = async (y, url, list) => {
  const doc = await open(`rwb-${y}`, url);
  return list.flatMap((reading) => read(doc, reading));
};

/** One row per figure; stops if two places in a paper disagree. */
function merge(rows) {
  const kept = new Map();
  for (const row of rows) {
    const first = kept.get(row.key) ?? row;
    if (Number(first.value) !== Number(row.value)) throw new Error(`${row.key}: ${first.value} on page ${first.page}, ${row.value} on page ${row.page}`);
    kept.set(row.key, first);
  }
  return [...kept.values()];
}

/** Every place in a second text where a value differs from ours. */
const differences = (rows, other) => other.filter((o) => Number(rows.find((r) => r.key === o.key)?.value) !== Number(o.value))
  .map((o) => `${o.key}: ${o.value} on page ${o.page}`);

const rows = [];
for (const { y, url, final, second, misprints = [] } of DOCS) {
  const mine = merge(await figures(y, url, readings(y))), law = await figures(y, final, decided(y));
  const wrong = [...differences(mine, law), ...(second ? differences(mine, await figures(y, second, readings(y))) : [])];
  if (wrong.join() !== misprints.join()) throw new Error(`second text differs: ${wrong.join("; ")}`);
  console.log(`rwb-${y}: ${mine.length} figures; ${law.length} set by law, as in the gazette${second ? `; second print: ${wrong.length} misprint` : ""}`);
  rows.push(...mine);
}

const cell = (x) => (/[",]/.test(x) ? `"${x}"` : x), csv = (lines) => `${lines.map((line) => line.map(cell).join(",")).join("\n")}\n`;
const names = readdirSync(HOME).filter((file) => /^names.*\.csv$/.test(file)); // the groups share their names
const units = Object.fromEntries(names.flatMap((file) => readFileSync(join(HOME, file), "utf8").split("\n").map((line) => line.split(",").slice(0, 2))));
const unused = Object.keys(NOTES).filter((note) => !rows.some((r) => r.key === note || r.figure === note)), unnamed = rows.filter((r) => !units[r.figure]);
if (unused.length || unnamed.length) throw new Error(`notes without a figure: ${unused}; figures without a name: ${unnamed.map((r) => r.figure)}`);
writeFileSync(join(HOME, "figures", `${GROUP}.csv`), csv([["doc", "figure", "place", "variant", "about", "value", "unit", "page", "note"],
  ...rows.map((r) => [r.doc, r.figure, r.place, "actual", r.about, r.value, units[r.figure], r.page, NOTES[r.key] ?? NOTES[r.figure] ?? ""])]));
writeFileSync(join(HOME, "documents", `${GROUP}.csv`), csv([["doc", "title", "published", "entered", "url", "mark", "read_by", "checked_by"],
  ...DOCS.map((d) => [`rwb-${d.y}`, d.title, d.published, ENTERED, d.url, "as published then", READER, ""])]));
console.log(`${rows.length} figures written`);
