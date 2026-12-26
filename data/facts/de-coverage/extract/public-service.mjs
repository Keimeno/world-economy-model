// Civil servants, judges and soldiers: how many, how old, who joins, what they are paid, what their pensions cost.
import { SEXES, add, expect, file, german, inThousands, text, words, workbook } from "./read.mjs";

const COLUMNS = { both: "E", men: "F", women: "G" };
const ageOf = (label) => (/unter 18/.test(label) ? "under-18" : /66 Jahre/.test(label) ? "66+" : String(label));

/** Table 74111-07: every single age, the first block is the whole public service. */
async function byAge(year) {
  const doc = `public-service-${year}`, day = `${year}-06-30`, sheet = workbook(await file(doc))("74111-07");
  const start = sheet.findIndex((r) => /^Öffentlicher Dienst insgesamt/.test(r.A)), block = sheet.slice(start + 1, start + 51), counts = {};
  for (const sex of SEXES) {
    const column = COLUMNS[sex], total = sheet[start][column];
    add(doc, "civil_servants", `all/${sex}/all`, day, total, "74111-07");
    for (const row of block) {
      const age = ageOf(row.A);
      counts[`${age}/${sex}`] = row[column];
      add(doc, "civil_servants", `${age}/${sex}/all`, day, row[column], "74111-07");
    }
    expect(`${doc}, ages of ${sex}`, block.reduce((sum, r) => sum + r[column], 0), total, 130);
  }
  for (const row of block) expect(`${doc}, men and women of ${row.A}`, row.F + row.G, row.E, 5);
  return counts;
}

/** Those aged a at the end minus those aged a-1 a year before: who joined minus who left or died. Up to about 50 this is mostly people joining. */
function netChange(year, before, now) {
  const groups = [["under-20", 18, 19], ["20-24", 20, 24], ["25-29", 25, 29], ["30-34", 30, 34], ["35-39", 35, 39], ["40-44", 40, 44], ["45-49", 45, 49],
    ["50-54", 50, 54],
    ["55-59", 55, 59], ["60-64", 60, 64]];
  const count = (table, age, sex) => table[`${age < 18 ? "under-18" : age}/${sex}`];
  for (const sex of SEXES) {
    for (const [group, from, to] of groups) {
      let sum = 0;
      for (let age = from; age <= to; age += 1) sum += count(now, age, sex) - (age === 18 ? 0 : count(before, age - 1, sex));
      if (from === 18) sum += count(now, 17, sex) - count(before, 17, sex);
      add(`public-service-${year}`, "civil_servants_net_change", `${group}/${sex}/all`, `${year}-06-30`, sum, "74111-07",
        "worked out from this and last year's edition");
    }
  }
}

/** Table 74111-06: average gross pay of June per head, part-time included. */
async function pay(year) {
  const doc = `public-service-${year}`, sheet = workbook(await file(doc))("74111-06"),
    start = sheet.findIndex((r) => /^Öffentlicher Dienst insgesamt/.test(r.A));
  const block = sheet.slice(start, start + 45), find = (pattern) => block.find((r) => pattern.test(r.A));
  const kinds = { "civil-servants": find(/^Beamte\/Beamtinnen/), "civil-servants-in-training": find(/^Beamte in Ausbildung/),
    "public-employees": find(/^Arbeitnehmer$/) };
  for (const [kind, row] of Object.entries(kinds)) {
    for (const [sex, column] of Object.entries({ both: "C", men: "E", women: "G" })) add(doc, "public_pay_month", `all/${sex}/${kind}`, `${year}-06-30`,
      row[column], "74111-06");
  }
}

/** Table 74111-09: people in training, one row a year. */
async function training() {
  const doc = "public-service-2025", sheet = workbook(await file(doc))("74111-09"), start = sheet.findIndex((r) => /^Öffentlicher Dienst insgesamt/.test(r.A));
  for (const row of sheet.slice(start, start + 25)) {
    const year = Number(row.B);
    for (const [sex, column] of Object.entries({ both: "F", men: "G", women: "H" })) add(doc, "civil_servants", `all/${sex}/in-training`, `${year}-06-30`,
      inThousands(row[column]), "74111-09");
    expect(`training ${year}`, row.G + row.H, row.F, 0.11);
  }
}

function printedAge(label) {
  if (/^\d\d$/.test(label)) return label;
  const names = [[/^davon unter 25$/, "under-25"], [/^64 und älter$/, "64+"], [/^Personal in Ausbildung/, "training"], [/^Insgesamt$/, "all"]];
  return names.find(([pattern]) => pattern.test(label))?.[1];
}

/** Older printed tables: a number is split at its spaces, so its parts are put together by where they stand. Totals and women only. */
async function printed(year, page, columns) {
  const doc = `public-service-${year}`, lines = Map.groupBy(await words(doc, page), (w) => Math.round(w.height / 3)), day = `${year}-06-30`, table = new Map();
  for (const line of lines.values()) {
    const label = line.filter((w) => w.right < 125).map((w) => w.word).join(" ");
    const read = ([from, to]) => Number(line.filter((w) => w.right > from && w.right <= to && /^\d+$/.test(w.word)).map((w) => w.word).join(""));
    const row = { both: read(columns.both), women: read(columns.women) }, age = printedAge(label);
    // "Training" also ends the label of the line with everybody but trainees, which has more than a million people.
    if (age && row.both > 0 && !(age === "training" && row.both > 1e6)) table.set(age, row);
  }
  const ages = [...table.keys()].filter((a) => /^(\d|under)/.test(a));
  expect(`${doc}, number of age groups`, ages.length, 41);
  for (const sex of ["both", "women"]) {
    for (const age of ages) add(doc, "civil_servants", `${age}/${sex}/without-training`, day, table.get(age)[sex], page);
    add(doc, "civil_servants", `all/${sex}/all`, day, table.get("all")[sex], page);
    expect(`${doc}, ages of ${sex}`, ages.reduce((sum, a) => sum + table.get(a)[sex], 0) + table.get("training")[sex], table.get("all")[sex], 130);
  }
}

/** The web table splits off soldiers, in thousands. */
async function soldiers() {
  const doc = "public-service-web-2025", all = await text(doc, 1), groups = { "unter 25 Jahre": "under-25", "25 bis 35 Jahre": "25-34",
    "35 bis 45 Jahre": "35-44", "45 bis 55 Jahre": "45-54",
    "55 bis 60 Jahre": "55-59", "60 und mehr Jahre": "60+", Insgesamt: "all" };
  const table = all.slice(all.indexOf("Arbeitnehmer 1 000")), sums = [0, 0];
  for (const [label, age] of Object.entries(groups)) {
    const [, , civil, military] = new RegExp(`${label} ((?:\\d )?\\d+,\\d) ((?:\\d )?\\d+,\\d) (\\d+,\\d)`).exec(table).map((x) => Number(x.replaceAll(" ",
      "").replace(",", ".")));
    add(doc, "civil_servants", `${age}/both/civil-servants-and-judges`, "2025-06-30", inThousands(civil), 1);
    add(doc, "civil_servants", `${age}/both/soldiers`, "2025-06-30", inThousands(military), 1);
    if (age === "all") { expect("civil servants by age group", sums[0], civil, 0.35); expect("soldiers by age group", sums[1], military, 0.35); }
    sums[0] += civil; sums[1] += military;
  }
}

/** Federal pension report: what federal pensions will cost, billion euros of the year. */
async function federal() {
  for (const [page, kind] of [[85, "federal-pay-2.9"], [87, "federal-pay-2.0"]]) {
    for (const [, year, ...cells] of (await text("btd-21-1040", page)).matchAll(/^(20[2-6][05]) (\d+,\d) (\d+,\d) (\d+,\d) (\d+,\d) (\d+,\d)$/gm)) {
      const values = cells.map(german), total = values.pop();
      add("btd-21-1040", "civil_pension_spending", `all/both/${kind}`, year, total * 1000, page, "forecast; federal state with railway, post and other bodies");
      expect(`federal pensions ${kind} ${year}`, values.reduce((a, b) => a + b), total, 0.21);
    }
  }
}

export async function publicService() {
  const tables = {};
  for (const year of [2023, 2024, 2025]) { tables[year] = await byAge(year); await pay(year); }
  netChange(2024, tables[2023], tables[2024]);
  netChange(2025, tables[2024], tables[2025]);
  await training();
  await printed(2015, 34, { both: [126, 160], women: [340, 373] });
  await printed(2011, 37, { both: [130, 163], women: [350, 382] });
  await soldiers();
  await federal();
}
