// Reads two editions of the OECD's "Pensions at a Glance" and writes figures/oecd.csv. macOS only (it uses the system's PDF reader).
//   node data/facts/oecd-pensions/extract/oecd.mjs [folder for the raw answer of the data service]
// Every word of a page comes with its place, so a number belongs to a column by where it stands. The plain text of the PDF mixes up neighbouring rows.
// Checks, and stops at the first that fails: the mean of all 38 countries equals the printed one; the 2025 edition equals the OECD's data service; the parts
// add up.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { pages } from "../../../../tools/source.mjs";
import { readCsv } from "../../../../tools/notes.mjs";

const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = join(HERE, "../../../.."), RAW = process.argv[2] ?? join(tmpdir(), "oecd-pensions");
const WORDS = join(HERE, "../../de-pensions/extract/rvb-2017-2019.words.js");
const PLACES = {
  Germany: "DE", Austria: "AT", Netherlands: "NL", France: "FR", Sweden: "SE", Denmark: "DK", "United States": "US", Japan: "JP", Italy: "IT",
    "United Kingdom": "UK", OECD: "OECD",
};
const CODES = { DEU: "DE", AUT: "AT", NLD: "NL", FRA: "FR", SWE: "SE", DNK: "DK", USA: "US", JPN: "JP", ITA: "IT", GBR: "UK" };
const OTHERS = ["Australia", "Belgium", "Canada", "Chile", "Colombia", "Costa Rica", "Czechia", "Estonia", "Finland", "Greece", "Hungary", "Iceland",
  "Ireland", "Israel", "Korea", "Latvia",
  "Lithuania", "Luxembourg", "Mexico", "New Zealand", "Norway", "Poland", "Portugal", "Slovak Republic", "Slovenia", "Spain", "Switzerland", "Türkiye"];
const MEMBERS = [...Object.keys(PLACES).filter((n) => n !== "OECD"), ...OTHERS];
const LABELS = [...MEMBERS, "OECD", "Argentina", "Brazil", "China", "India", "Indonesia", "Saudi Arabia", "South Africa", "EU27"];
const PAY = ["0.5", "1", "2"];

// Right edges of the columns, in points. Left and right half of a page hold different countries where `right` is given.
const EDITIONS = [
  { doc: "pag-2025", year: 2024, assumptions: 162, accrual: { page: 155, nominal: [170, 233], account: [410, 440], ceiling: [441, 485], effective: [490, 530] },
    gross: { page: 165, left: [162, 211, 261], right: [403, 453, 502] }, net: { page: 171, left: [164, 213, 262], right: [402, 450, 499] },
    age: { page: 165, left: [119], right: [353] },
    parts: { page: 167, full: [151, 178, 205, 232, 258, 285, 312, 338, 365, 392, 418, 445, 472, 498, 525] },
    voluntary: { page: 173, full: [167, 196, 224, 260, 304, 344, 380, 411, 438, 467, 496, 523] },
    wealthGross: { page: 175, left: [154, 181, 209, 236, 263, 290], right: [387, 414, 442, 469, 496, 525] },
    wealthNet: { page: 177, left: [154, 181, 209, 236, 263, 290], right: [387, 414, 442, 469, 496, 525] },
    scenario: { page: 189, full: [238, 342], names: ["", "/low-growth"] }, pay: { page: 219, until: 213 },
    firstTier: { page: 151, left: [124, 152, 173, 199], right: [365, 393, 416, 438] },
    now: { page: 157, middle: 294, left: { scheme: 177, early: 223, normal: 257 }, right: { scheme: 415, early: 464, normal: 499 } },
    future: { page: 160, middle: 297, left: { scheme: 150, early: 192, penalty: 231, normal: 256, bonus: 296 },
      right: { scheme: 398, early: 426, penalty: 462, normal: 483, bonus: 530 } } },
  { doc: "pag-2023", year: 2022, assumptions: 150, accrual: { page: 143, nominal: [170, 232], account: [400, 440], ceiling: [441, 485], effective: [490, 530] },
    gross: { page: 153, left: [162, 211, 261], right: [403, 452, 502] }, net: { page: 159, left: [161, 210, 260], right: [401, 450, 499] },
    age: { page: 153, left: [119], right: [353] },
    parts: { page: 155, full: [151, 178, 205, 232, 258, 285, 312, 338, 365, 392, 418, 445, 472, 498, 525] },
    voluntary: { page: 161, full: [167, 196, 224, 260, 304, 348, 384, 411, 438, 466, 494, 523] },
    wealthGross: { page: 163, left: [153, 180, 207, 234, 261, 288], right: [384, 412, 438, 465, 492, 511] },
    wealthNet: { page: 165, left: [142, 171, 200, 229, 258, 287], right: [381, 410, 438, 467, 496, 525] },
    scenario: { page: 177, full: [188, 250, 369], names: ["", "/low-growth", "/assumptions-2021"] }, pay: { page: 207, until: 213 },
    firstTier: { page: 139, left: [124, 152, 173, 199], right: [365, 393, 416, 438] },
    now: { page: 145, middle: 300, left: { scheme: 176, early: 219, normal: 257 }, right: { scheme: 423, early: 461, normal: 494 } },
    future: { page: 148, middle: 299, left: { scheme: 164, early: 198, penalty: 231, normal: 264, bonus: 297 },
      right: { scheme: 397, early: 430, penalty: 463, normal: 497, bonus: 530 } } },
];
// The schemes behind a cell with several values, as the OECD's text and notes name them.
const SCHEMES = { FR: ["basic", "points"], SE: ["notional", "premium", "occupational"], DK: ["occupational"], NL: ["occupational"], UK: ["occupational"] };

const rows = [], problems = [];
const share = (percent) => String(Number((percent / 100).toFixed(6)));
const near = (a, b, tolerance, what) => { if (!(Math.abs(a - b) <= tolerance)) problems.push(`${what}: ${a} instead of ${b}`); };
const add = (doc, figure, place, variant, about, value, unit, page, note = "") => rows.push([doc, figure, place, variant, about, value, unit, page, note]);

for (const edition of EDITIONS) {
  const { doc, year } = edition, url = readCsv(readFileSync(join(HERE, "../documents/oecd.csv"), "utf8")).find((d) => d.doc === doc).url;
  const text = await pages(url), file = join(ROOT, "data/raw/sources", `${createHash("sha256").update(url).digest("hex").slice(0, 16)}.pdf`);
  const wanted = [...new Set(Object.values(edition).flatMap((t) => t.page ?? []))].map(String);
  const words = execFileSync("osascript", ["-l", "JavaScript", WORDS, file, ...wanted], { encoding: "utf8", maxBuffer: 1 << 27 }).split("\n").map((l) =>
    l.split("\t")).filter((w) => w[4]?.trim());
  const lines = (page) => {
    const out = [];
    for (const [p, left, right, y, word] of words) {
      if (Number(p) !== page) continue;
      const line = out.find((l) => Math.abs(l.y - y) < 2.5) ?? (out.push({ y: Number(y), words: [] }), out.at(-1));
      line.words.push({ left: Number(left), right: Number(right), word });
    }
    for (const l of out) l.words.sort((a, b) => a.left - b.left);
    return out.sort((a, b) => b.y - a.y);
  };
  /** The country a line starts with, looking only between two edges. */
  const label = (line, from, to) => {
    const text = line.words.filter((w) => w.left >= from && w.right < to && /^[A-ZÜ]?[a-zü]+\*?$|^OECD|^EU27$/.test(w.word)).map((w) =>
      w.word.replace(/\*$|(?<=OECD)-?38$/g, "")).join(" ");
    return LABELS.find((n) => text === n);
  };
  /** Country -> numbers of a table; brackets hold the value for women and are looked at separately. */
  const table = ({ page, left, right, full }) => {
    const out = new Map();
    for (const line of lines(page)) for (const [edges, from, to] of full ? [[full, 60, 135]] : [[left, 60, 113], [right, 292, 343]]) {
      const country = label(line, from, to);
      if (!country || out.has(country)) continue;
      const cells = edges.map((edge) => line.words.filter((w) => Math.abs(w.right - edge) <= 6 && /^-?\d+(\.\d+)?$/.test(w.word)).map((w) =>
        Number(w.word))[0]);
      const women = line.words.some((w) => w.left > from && w.right < (full ? 600 : from === 60 ? 292 : 600) && /^\([\d.]+\)$/.test(w.word));
      if (cells.some((c) => c !== undefined)) out.set(country, Object.assign(cells, { women }));
    }
    return out;
  };
  /** The mean of all members has to be the printed one, so no row is lost and no column shifted. */
  const mean = (t, columns, name, tolerance = 0.06) => {
    for (const c of columns) near(MEMBERS.reduce((sum, n) => sum + (t.get(n)?.[c] ?? NaN), 0) / 38, t.get("OECD")?.[c], tolerance,
      `${doc} ${name}, column ${c + 1}, mean of 38 countries`);
  };
  const ours = (t) => Object.entries(PLACES).filter(([n]) => t.has(n)).map(([n, place]) => ({ place, cells: t.get(n) }));

  const gross = table(edition.gross), net = table(edition.net), ages = table(edition.age);
  if (year === 2024) {
    // Two misprints of countries we do not record. The numbers come from tables 4.2 and 4.5 of the same edition and serve the check of the means only.
    gross.get("Türkiye")[2] ??= 69.1; // left empty in table 4.1
    net.get("Czechia")[0] = 84.4; // printed over another number in table 4.4
  }
  mean(gross, [0, 1, 2], "table 4.1"), mean(net, [0, 1, 2], "table 4.4"), mean(ages, [0], "retirement age");
  for (const [figure, t, { page }, name] of [["replacement_gross", gross, edition.gross, "table 4.1"], ["replacement_net", net, edition.net, "table 4.4"]]) {
    for (const { place, cells } of ours(t)) for (const sex of cells.women ? ["men"] : ["men", "women"]) {
      cells.forEach((v, i) => add(doc, figure, place, `mandatory/pay-${PAY[i]}/${sex}`, year, share(v), "share", page, sex === "women" ?
        `${name}; printed once for men and women` : name));
    }
  }
  for (const { place, cells } of ours(ages)) for (const sex of cells.women ? ["men"] : ["men", "women"]) {
    add(doc, "retirement_age_normal", place, `starting-work/${sex}`, year, cells[0], "years", edition.age.page,
      `table 4.1; for people who start work at 22 in ${year}`);
  }

  const parts = table(edition.parts), groups = ["public", "private-mandatory", "mandatory", "voluntary", "with-voluntary"];
  mean(parts, [0, 1, 2, 6, 7, 8], "table 4.2");
  for (const [n, cells] of parts) if (PLACES[n]) {
    for (const i of [0, 1, 2]) near((cells[i] ?? 0) + (cells[3 + i] ?? 0), cells[6 + i], n === "OECD" ? 99 : 0.11, `${doc} table 4.2 ${n}: public and private`);
    for (const i of [0, 1, 2]) near(cells[6 + i], gross.get(n)[i], 0.01, `${doc} ${n}: tables 4.1 and 4.2`);
    // Germany 2025 at half pay: 46.3 and 11.2 are printed as 56.8, not 57.5. The OECD gives no reason.
    if (cells[9] !== undefined) for (const i of [0, 1, 2]) near(cells[6 + i] + cells[9 + i], cells[12 + i], n === "OECD" ? 99 :
      `${doc} ${n} ${i}` === "pag-2025 Germany 0" ? 0.75 : 0.11, `${doc} table 4.2 ${n}: with voluntary`);
    cells.forEach((v, i) => {
      const group = groups[Math.floor(i / 3)];
      if (v !== undefined && group !== "mandatory") add(doc, "replacement_gross", PLACES[n], `${group}/pay-${PAY[i % 3]}/men`, year, share(v), "share",
        edition.parts.page, "table 4.2");
    });
  }
  const voluntary = table(edition.voluntary);
  for (const [n, cells] of voluntary) if (PLACES[n]) for (const i of [0, 1, 2]) {
    near(cells[i], gross.get(n)[i], 0.01, `${doc} ${n}: tables 4.1 and 4.5`), near(cells[3 + i], net.get(n)[i], 0.01, `${doc} ${n}: tables 4.4 and 4.5`);
    if (cells[9 + i] !== undefined) add(doc, "replacement_net", PLACES[n], `with-voluntary/pay-${PAY[i]}/men`, year, share(cells[9 + i]), "share",
      edition.voluntary.page, "table 4.5");
  }
  for (const [figure, place, name] of [["pension_wealth_gross", edition.wealthGross, "table 4.6"], ["pension_wealth_net", edition.wealthNet, "table 4.7"]]) {
    const t = table(place);
    mean(t, [0, 1, 2, 3, 4, 5], name);
    for (const { place: at, cells } of ours(t)) cells.forEach((v, i) =>
      add(doc, figure, at, `mandatory/pay-${PAY[i % 3]}/${i < 3 ? "men" : "women"}`, year, v, "years of pay", place.page, name));
  }
  const scenario = table(edition.scenario);
  mean(scenario, edition.scenario.names.map((_, i) => i), "table 5.4");
  for (const [n, cells] of scenario) if (PLACES[n]) cells.forEach((v, i) => {
    if (i === 0) near(v, gross.get(n)[1], 0.01, `${doc} ${n}: tables 4.1 and 5.4`);
    else add(doc, "replacement_gross", PLACES[n], `mandatory/pay-1/men${edition.scenario.names[i]}`, year, share(v), "share", edition.scenario.page,
      "table 5.4, other assumptions");
  });

  // Average pay is printed with spaces between the thousands; the next columns are the same in dollars.
  for (const line of lines(edition.pay.page)) {
    const country = label(line, 60, 113), number = (from, to) =>
      Number(line.words.filter((w) => w.right > from && w.right <= to && /^[\d.]+$/.test(w.word)).map((w) => w.word).join(""));
    if (!PLACES[country] || country === "OECD" || line.y < 370) continue;
    const pay = number(150, 213), rate = number(430, 455);
    near(pay / number(255, 295) / rate, 1, 0.012, `${doc} average pay ${country} against dollars`);
    add(doc, "average_pay", PLACES[country], "average-worker", year, pay, "own currency a year", edition.pay.page, "table 7.5");
  }
  for (const { place, cells } of ours(table(edition.firstTier))) cells.forEach((v, i) => {
    const kind = ["basic-by-residence", "targeted", "basic-by-contributions", "minimum-in-scheme"][i];
    if (v !== undefined) add(doc, "first_tier_value", place, kind, year, share(v), "share", edition.firstTier.page,
      "table 3.2; rules of the year itself, not of the future");
  });

  // Rules of the schemes. A cell can go on in the next line, which then has no country in front.
  const all = lines(edition.accrual.page);
  for (const [k, line] of all.entries()) {
    const country = label(line, 60, 113), place = PLACES[country];
    if (!place || line.y < 240) continue;
    const more = all.slice(k + 1).filter((l) => line.y - l.y < 12 && !l.words.some((w) => w.left < 100)), under = [line, ...more].flatMap((l) => l.words);
    for (const [key, figure, unit] of [["nominal", "accrual_nominal", "share per year"], ["account", "contribution_rate_accounts", "share"],
      ["ceiling", "pay_ceiling", "times average pay"],
      ["effective", "accrual_effective", "share per year"]]) {
      const [from, to] = edition.accrual[key], cell = under.filter((w) => w.left >= from && w.right <= to).map((w) => w.word).join(" ");
      const values = cell.replace(/\[\w\]/g, "").split("/").map((v) => v.trim()).filter(Boolean), names = SCHEMES[place] ?? ["earnings-related"];
      if (values.length > names.length || (values.length === 0 && key === "effective")) problems.push(`${doc} table 3.4 ${country}, ${key}: "${cell}"`);
      // "[w]" belongs to the number in front of it: in Sweden only the works pension varies with pay.
      const varies = cell.split("/").map((v) => (v.includes("[w]") ? "; varies with pay" : ""));
      const atp = `${place} ${key}` === "DK effective" ? "; the report says it includes ATP, but 52 years of it give the works pension alone" : "";
      values.forEach((v, i) => /^[\d.]+$/.test(v) && add(doc, figure, place, names[i], year, unit === "times average pay" ? v : share(Number(v)), unit,
        edition.accrual.page, `table 3.4${varies[i]}${atp}`));
    }
  }

  // Sweden's works pensions take far more above the ceiling. The table only marks that with [w]; the text gives the rate.
  const above = /In Sweden the contribution rate for the private pension increases from 4\.5% below to ([\d.]+)% above the ceiling/
    .exec(text[edition.parts.page - 2].text.replace(/\s+/g, " "));
  if (!above) problems.push(`${doc}: no sentence on Sweden's works pensions`);
  else add(doc, "contribution_rate_accounts", "SE", "occupational/above-ceiling", year, share(Number(above[1])), "share", edition.parts.page - 1,
    "text; on pay above the ceiling of the public pension; that is 1.06 to 1.08 times average pay here, not 1.14, see README.md");

  // Ages, deductions and additions by scheme. A line without a country belongs to the one above.
  for (const [when, t, name] of [["retiring-now", edition.now, "table 3.5"], ["starting-work", edition.future, "table 3.6"]]) for (const half of ["left",
    "right"]) {
    const edges = t[half], start = half === "left" ? 60 : t.middle, end = half === "left" ? t.middle : 600;
    let country;
    for (const line of lines(t.page)) {
      if (line.words[0].word === "Note:") break;
      if (line.y > 685) continue;
      const mine = line.words.filter((w) => w.left >= start - 1 && w.left < end),
        named = mine.filter((w) => w.left < start + 14 || (/^[A-Z][a-z]+$/.test(w.word) && w.right < start + 50)).map((w) => w.word).join(" ");
      if (named) country = LABELS.find((n) => named.startsWith(n));
      const place = PLACES[country], cell = (from, to) => mine.filter((w) => w.right > from && w.right <= to + 1).map((w) => w.word).join(" ");
      if (!place) continue;
      const words = mine.map((w) => w.word), sex = words.some((w) => /^(W|\(W\)|women)$/.test(w)) ? "/women" : words.some((w) => /^(M|\(M\)|men)$/.test(w)) ?
        "/men" : "";
      const scheme = mine.filter((w) => w.right <= edges.scheme + 1 && w.left > start + 47 &&
        !/^(M|W|\(M\)|\(W\)|men|women|Kingdom|States)$/.test(w.word)).map((w) => w.word).join(" ");
      if (!scheme) continue;
      const variant = `${when}/${scheme.toLowerCase().replace(/[(),]/g, "").replace(/ [/+] | /g, "+")}${sex}`, penalty = edges.penalty ?? edges.early;
      const early = cell(edges.scheme + 1, edges.early), normal = cell(penalty + 1, edges.normal);
      if (/^\d+(\.\d)?$/.test(early)) add(doc, "scheme_age_early", place, variant, year, Number(early), "years", t.page, name);
      if (/^\d+(\.\d)?$/.test(normal)) add(doc, "scheme_age_normal", place, variant, year, Number(normal), "years", t.page, name);
      if (!edges.penalty) continue;
      for (const [figure, text] of [["penalty_early", cell(edges.early + 1, edges.penalty)], ["bonus_late", cell(edges.normal + 1, edges.bonus)]]) {
        const range = /^([\d.]+)%?[- ]([\d.]+)%/.exec(text), one = /^([\d.]+)%( |$)/.exec(text), depends = range || text.includes("[") ?
          `${name}; depends on years or length` : name;
        if (range && !(Number(range[1]) >= 0 && Number(range[2]) >= 0)) { console.log(`left out, misprint in ${doc} ${name} ${place}: "${text}"`); continue; }
        const values = range ? [range[1], range[2]].map(Number).sort((a, b) => a - b) : one ? [Number(one[1])] : [];
        values.forEach((v, i) => add(doc, figure, place, values.length > 1 ? `${variant}/${["low", "high"][i]}` : variant, year, share(v), "share per year",
          t.page, depends));
      }
    }
  }

  // The assumptions stand in sentences.
  const sentence = text.find((p) => p.page === edition.assumptions).text.replace(/\s+/g, " ");
  for (const [figure, pattern, unit, scale] of [["assumption_price_growth", /Price inflation is assumed to be ([\d.]+)% per year/, "share", 100],
    ["assumption_real_pay_growth", /Real earnings are assumed to grow by ([\d.]+)% per year/, "share", 100],
      ["assumption_pay_growth", /nominal wage growth of ([\d.]+)%/, "share", 100],
    ["assumption_real_discount", /real discount rate \(for actuarial calculations\) is assumed to be ([\d.]+)% per year/, "share", 100],
    ["assumption_real_return", /net real rate of return on funded, defined contribution pensions over the long term .*?assumed to be ([\d.]+)% per year/,
      "share", 100],
    ["assumption_annuity_factor", /conversion factor of ([\d.]+)%/, "share", 100], ["career_start_age", /enters the system that year at age (\d+)/, "years", 1],
    ["birth_year", /worker is thus born in (\d+)/, "year", 1]]) {
    const hit = pattern.exec(sentence);
    if (!hit) problems.push(`${doc}: no sentence for ${figure}`);
    else add(doc, figure, "OECD", "all-countries", year, scale === 100 ? share(Number(hit[1])) : hit[1], unit, edition.assumptions, "same in all countries");
  }
}

// The same edition in the OECD's data service: every cell has to agree.
mkdirSync(RAW, { recursive: true });
const answer = join(RAW, "pag-PAG.csv");
if (!existsSync(answer)) {
  const service = readCsv(readFileSync(join(HERE, "../documents/oecd.csv"), "utf8")).find((d) => d.doc === "pag-service").url;
  const res = await fetch(service, { headers: { Accept: "application/vnd.sdmx.data+csv; labels=both" } });
  if (!res.ok) throw new Error(`the data service answers ${res.status}`);
  writeFileSync(answer, await res.text());
}
const [head, ...body] = readFileSync(answer, "utf8").trim().split(/\r?\n/).map((l) =>
  [...l.matchAll(/(?:"((?:[^"]|"")*)"|([^",]*))(?:,|$)/g)].map((m) => (m[1] ?? m[2]).split(": ")[0]));
const at = (name) => head.indexOf(name), service = new Map();
for (const r of body) service.set([r[at("REF_AREA")], r[at("MEASURE")], r[at("SEX")], r[at("AGE")], r[at("OPTIONALITY")], r[at("TIME_PERIOD")],
  r[at("UNIT_MEASURE")]].join("|"), Number(r[at("OBS_VALUE")]));
const recorded = new Map(rows.filter((r) => r[0] === "pag-2025").map((r) => [r.slice(1, 4).join("|"), Number(r[5])]));
const LEVEL = { "0.5": "50", 1: "100", 2: "200" };
let same = 0;
for (const [code, place] of Object.entries(CODES)) for (const [S, sex] of [["M", "men"], ["F", "women"]]) {
  const compare = (key, mine, scale, tolerance = 0.051) => { near(recorded.get(mine) * scale, service.get(`${code}|${key}`), tolerance,
    `data service, ${code} ${key}`); same += 1; };
  for (const [level, l] of Object.entries(LEVEL)) {
    compare(`GPRR${l}|${S}|_Z|M|2024|PT_EARN_G_PRE_RET_INC`, `replacement_gross|${place}|mandatory/pay-${level}/${sex}`, 100);
    compare(`NPRR${l}|${S}|_Z|M|2024|PT_EARN_N_PRE_RET_INC`, `replacement_net|${place}|mandatory/pay-${level}/${sex}`, 100);
    compare(`GPW${l}|${S}|_Z|_Z|2024|FCTR_WG_SAL_G_I_INC`, `pension_wealth_gross|${place}|mandatory/pay-${level}/${sex}`, 1);
    compare(`NPW${l}|${S}|_Z|_Z|2024|FCTR_WG_SAL_N_I_INC`, `pension_wealth_net|${place}|mandatory/pay-${level}/${sex}`, 1);
  }
  compare(`FRPLF22|${S}|_Z|_Z|2024|Y`, `retirement_age_normal|${place}|starting-work/${sex}`, 1);
  if (S === "M") {
    // What the service calls the workers' rate is the light part of the bars in figure 4.3: workers minus pensioners. The sum explains every step to after tax.
    const pensioner = service.get(`${code}|ATRAEP|M|_Z|_Z|2024|PT_PENS`), worker = pensioner + service.get(`${code}|ATRW|M|_Z|_Z|2024|PT_EARN_A`);
    const before = recorded.get(`replacement_gross|${place}|mandatory/pay-1/men`), after = recorded.get(`replacement_net|${place}|mandatory/pay-1/men`);
    near((before * (100 - pensioner)) / (100 - worker), after, 0.002, `${code}: step to after tax`);
    add("pag-service", "tax_share_pensioner", place, "mandatory/pay-1/men", 2024, share(pensioner), "share", "-", "measure ATRAEP; tax and contributions");
    add("pag-service", "tax_share_worker", place, "average-worker", 2024, share(worker), "share", "-", "worked out: ATRAEP plus ATRW, see README.md");
  }
  if (S === "M") compare("AWGW|_Z|_Z|_Z|2024|XDC", `average_pay|${place}|average-worker`, 1, 1);
  add("pag-service", "retirement_age_normal", place, `retiring-now/${sex}`, 2024, service.get(`${code}|CRPLF22|${S}|_Z|_Z|2024|Y`), "years", "-",
    "measure CRPLF22; same as the highest normal age in table 3.5");
  for (const y of [2024, 2065]) add("pag-service", "life_expectancy_65", place, sex, y, service.get(`${code}|LE|${S}|Y65|_Z|${y}|Y`), "age reached", "-",
    "measure LE, age 65");
}
for (const r of rows.filter((r) => r[1] === "retirement_age_normal" && r[3].startsWith("retiring-now"))) {
  const mine = rows.filter((s) => s[0] === "pag-2025" && s[1] === "scheme_age_normal" && s[2] === r[2] && s[3].startsWith("retiring-now") &&
    !s[3].endsWith(r[3].endsWith("/men") ? "/women" : "/men"));
  near(Math.max(...mine.map((s) => s[5])), r[5], 0.01, `retirement age now, ${r[2]} ${r[3]}, table 3.5 against the data service`);
}
if (rows.some((r) => Number.isNaN(Number(r[5])))) problems.push(`no value: ${rows.filter((r) => Number.isNaN(Number(r[5]))).join(" ; ")}`);
if (problems.length > 0) throw new Error(`${problems.length} checks failed\n${problems.join("\n")}`);

const cell = (v) => (/[",]/.test(String(v)) ? `"${String(v).replaceAll('"', '""')}"` : v);
mkdirSync(join(HERE, "../figures"), { recursive: true });
writeFileSync(join(HERE, "../figures/oecd.csv"), `doc,figure,place,variant,about,value,unit,page,note\n${rows.map((r) => r.map(cell).join(",")).join("\n")}\n`);
console.log(`${rows.length} figures written; ${same} cells of the 2025 edition are the same in the data service`);
