// Writes households.csv, results.csv and others.csv and checks what can be checked.
//   node data/facts/zew-2025/extract/read.mjs            check only
//   node data/facts/zew-2025/extract/read.mjs write      check, then write
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { readCsv } from "../../../../tools/notes.mjs";
import { pages } from "../../../../tools/source.mjs";
import { measured, URL_OF_PAPER } from "./pictures.mjs";

const HERE = dirname(fileURLToPath(import.meta.url)), FOLDER = join(HERE, "..");
const IW = // one address, cannot be broken
  "https://www.iwkoeln.de/fileadmin/user_upload/Studien/policy_papers/PDF/2025/IW-Policy-Paper_2025-Einkommensteuer-Wahlprogramme.pdf";
const PARTIES = ["die-linke", "bsw", "spd", "gruene", "fdp", "cdu-csu", "afd"]; // order of the bars
const problems = [];
const need = (ok, text) => { if (!ok) problems.push(text); };
const cell = (v) => (/[",\n]/.test(String(v)) ? `"${String(v).replaceAll('"', '""')}"` : String(v));
const csv = (rows) => `${[Object.keys(rows[0]), ...rows.map(Object.values)].map((row) => row.map(cell).join(",")).join("\n")}\n`;

// Page 14 of the PDF: rents, ages and deductions. Rent and heating are printed without "a month", see README.
const TYPES = {
  33: { type: "single", caption: "Single", adults: 1, ages: "", rent: 430, heating: 80 },
  34: { type: "lone-parent-1", caption: "Alleinerziehende(r) mit einem Kind", adults: 1, ages: "9", rent: 530, heating: 100 },
  35: { type: "lone-parent-2", caption: "Alleinerziehende(r) mit zwei Kindern", adults: 1, ages: "7 9", rent: "", heating: "",
    note: "rent and heating not printed for this type" },
  36: { type: "couple", caption: "Alleinverdiener-Paar ohne Kinder", adults: 2, ages: "", rent: 530, heating: 100 },
  37: { type: "couple-2", caption: "Alleinverdiener-Paar mit zwei Kindern", adults: 2, ages: "7 9", rent: 730, heating: 140 },
};

const readings = [1, 2, 3].map((n) => new Map(readFileSync(join(HERE, `labels-reading-${n}.txt`), "utf8").trim()
  .split("\n").filter((l) => !l.startsWith("#"))
  .map((line) => { const [figure, pay, ...values] = line.split(" "); return [`${figure} ${pay}`, values]; })));
need(new Set(readings.map((r) => [...r.keys()].join())).size === 1, "the readings do not hold the same households");

const paper = await pages(URL_OF_PAPER), bars = await measured(), households = [], results = [];
const flat = (page) => paper[page - 1].text.replace(/\s+/g, " ");
for (const text of ["Kaltmiete von 430 Euro und Heizkosten von 80 Euro",
  "Kaltmiete von 530 Euro und Heizkosten von 100 Euro", "Kaltmiete von 730 Euro und Heizkosten von 140 Euro",
  "das Kind neun Jahre alt", "sieben und neun Jahre alt", "Mietstufe III"]) need(flat(14).includes(text), `not on page 14: ${text}`);

let farthest = 0;
for (const [key, first] of readings[0]) {
  const [figure, pay] = key.split(" ").map(Number), type = TYPES[figure], page = figure + 14, others = readings.slice(1).map((r) => r.get(key));
  need(flat(page).includes(`Abbildung ${figure}: ${type.caption}:`), `figure ${figure} is not on page ${page}`);
  const id = `${type.type}-${pay}`, group = [...readings[0].keys()].filter((k) => k.startsWith(`${figure} `)).indexOf(key);
  households.push({
    household: id, type: type.type, caption: type.caption, adults: type.adults, earners: 1, pay_first: pay, pay_second: type.adults === 2 ? 0 : "",
    children: type.ages ? type.ages.split(" ").length : 0,
    ages: type.ages, rent_cold: type.rent, heating: type.heating, rent_level: 3, law: "2024-07", figure, page, note: type.note ?? "",
  });
  PARTIES.forEach((party, i) => {
    need(others.every((o) => o[i] === first[i]), `${id} ${party}: read as ${[first, ...others].map((o) => o[i]).join(", ")}`);
    const printed = first[i] !== "none", value = printed ? Number(first[i]) : 0;
    const { perPixel } = bars[figure], bar = bars[figure].bars[group][i], apart = Math.abs(bar - value);
    farthest = Math.max(farthest, apart / perPixel);
    need(apart <= 2.5 * perPixel, `${id} ${party}: number ${value}, bar about ${Math.round(bar)}`);
    results.push({
      household: id, party, change: value, unit: "euros a year", read: printed ? "from picture, three times" : "no number and no bar: taken as 0",
      bar: Math.round(bar), pixel: Math.round(perPixel), figure, page,
    });
  });
}

// ZEW's own press release (https://www.zew.de/AM9299-1) names 14 of these results, rounded to 10 euros.
const RELEASE = { "couple-2-40000": { "die-linke": 6150, bsw: 1010, gruene: 870, spd: 860, "cdu-csu": 300, afd: -440, fdp: -1520 },
  "couple-2-180000": { afd: 19190, fdp: 11990, "cdu-csu": 5840, spd: 2200, gruene: 100, bsw: 0, "die-linke": -800 } };
let named = 0;
for (const [household, values] of Object.entries(RELEASE)) for (const [party, value] of Object.entries(values)) {
  const ours = results.find((r) => r.household === household && r.party === party).change;
  named += 1;
  need(Math.abs(ours - value) <= 5, `${household} ${party}: ${ours}, press release ${value}`);
}

// IW: three tables that are in the text. Each party has a row in euros and a row in percent of pay: the second checks the first.
const ROWS = { SPD: "spd", "CDU/CSU": "cdu-csu", "Bündnis 90/Die Grünen": "gruene", FDP: "fdp", "Die Linke": "die-linke",
  "BSW I": "bsw-1", "BSW II": "bsw-2", AfD: "afd" };
const WITH_CHILDREN = "income tax, solidarity surcharge, child benefit or child allowance";
const TABLES = [
  { table: "3-1", page: 13, type: "single", adults: 1, children: 0, counts: "income tax and solidarity surcharge",
    pay: ["30000", "50000", "70000", "100000", "130000"] },
  { table: "3-2", page: 14, type: "lone-parent-1", adults: 1, children: 1, counts: WITH_CHILDREN, pay: ["30000", "36000", "50000", "70000"] },
  { table: "3-3", page: 15, type: "couple-2", adults: 2, children: 2, counts: WITH_CHILDREN, 
    pay: ["42000 0", "42000 24000", "60000 30000", "90000 40000"] },
];
const iw = await pages(IW), others = [];
for (const t of TABLES) {
  const lines = iw[t.page - 1].text.split("\n").map((l) => l.trim());
  const head = t.pay.map((p) => p.split(" ").map((n) => (n === "0" ? "0" : Number(n).toLocaleString("de-DE"))).join("/")).join(" ");
  need(lines.includes(head), `IW table ${t.table}: head "${head}" not found`);
  for (const [name, party] of Object.entries(ROWS)) {
    const at = lines.findIndex((l) => l.startsWith(`${name} `) && /^-?[\d.]+( -?[\d.]+)*$/.test(l.slice(name.length + 1)));
    const euros = lines[at].slice(name.length + 1).split(" ").map((v) => Number(v.replaceAll(".", "")));
    const shares = lines[at + 1].split(" ").map((v) => Number(v.replace(",", ".").replace("%", "")));
    need(euros.length === t.pay.length && shares.length === t.pay.length, `IW table ${t.table} ${name}: wrong number of values`);
    euros.forEach((change, i) => {
      const [first, second = ""] = t.pay[i].split(" "), pay = Number(first) + Number(second);
      need(Math.abs((change / pay) * 100 - shares[i]) < 0.0501, `IW table ${t.table} ${name} ${pay}: ${change} euros is not ${shares[i]}%`);
      others.push({
        study: "iw-2025", household: `${t.type}-${t.pay[i].replace(" ", "+")}`, type: t.type, adults: t.adults, children: t.children,
        pay_first: Number(first), pay_second: second === "" ? "" : Number(second), party, change,
        unit: "euros a year", counts: t.counts, table: t.table, page: t.page,
      });
    });
  }
}

// Assumptions: every number that is said to be printed must stand on the page that is named.
const DOCS = { zew: URL_OF_PAPER,
  "existence-14": "https://dserver.bundestag.de/btd/20/044/2004443.pdf",
  paritaet: "https://www.der-paritaetische.de/fileadmin/user_upload/Seiten/Presse/docs/expertise_regelsatzberechnung-2023.pdf",
  evista: "https://ftp.zew.de/pub/zew-docs/dp/dp22026.pdf" };
const texts = new Map(await Promise.all(Object.entries(DOCS).map(async ([doc, url]) => [doc, await pages(url)])));
let checked = 0;
const assumptions = readCsv(readFileSync(join(FOLDER, "assumptions.csv"), "utf8"));
for (const a of assumptions) for (const [side, how] of [["from", a.from_is], ["to", a.to_is]]) {
  if (how !== "printed" || !/^-?[\d.]+$/.test(a[side])) continue;
  const joined = (_, start, rest) => start + rest.replace(/[ .]/g, ""); // 16.800 and 11 592 become 16800 and 11592
  const plain = texts.get(a.doc)[a.page - 1].text.replace(/\s+/g, " "); // in table rows joining can glue two numbers, so both are tried
  const text = plain.replace(/(?<!\d)(\d{1,3})((?:[ .]\d{3})+)(?!\d)/g, joined), n = Number(a[side]);
  const shapes = [String(n), String(n).replace(".", ","), n.toFixed(2).replace(".", ","),
    String(+(n * 100).toFixed(4)).replace(".", ","), String(n / 1e6), String(n / 1e9)];
  checked += 1;
  const stands = (shape) => new RegExp(`(^|[^\\d,.])${shape.replace(".", "\\.")}(?![\\d]|[,.]\\d)`);
  need(shapes.some((shape) => stands(shape).test(text) || stands(shape).test(plain)),
    `assumption ${a.party} ${a.lever}: ${a[side]} is not on page ${a.page} of ${a.doc}`);
}

console.log(`${households.length} households, ${results.length} results, ${results.filter((r) => r.read.startsWith("no ")).length} without a number`);
console.log(`farthest bar ${farthest.toFixed(1)} pixels off`);
console.log(`${named} results in the press release, ${others.length} results of IW`);
console.log(`${assumptions.length} assumptions with ${checked} printed numbers checked`);
problems.forEach((p) => console.log(`PROBLEM ${p}`));
if (problems.length) process.exit(1);
if (process.argv[2] === "write") {
  writeFileSync(join(FOLDER, "households.csv"), csv(households));
  writeFileSync(join(FOLDER, "results.csv"), csv(results));
  writeFileSync(join(FOLDER, "others.csv"), csv(others));
}
