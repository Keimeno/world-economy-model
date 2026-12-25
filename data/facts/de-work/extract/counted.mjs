// Official counts and pay, as printed. node data/facts/de-work/extract/counted.mjs   writes   counted.csv
// Excel tables have no pages; their sheet stands in the column page.
import { pages } from "../../../../tools/source.mjs";
import { sheet } from "../../de-pensioners/extract/read.mjs";
import { address, kept, save } from "./read.mjs";

const PERSONS = "persons", EUROS = "euros a year";
const rows = [];
const add = (doc, date, place, sex, age, figure, value, unit, page) => rows.push([doc, date, place, sex, age, figure, value, unit, page]);
const isNumber = (cell) => cell !== undefined && cell !== "" && Number.isFinite(Number(cell));

/** Employees on 30 June by age (men and women together) and by sex. */
async function byAge() {
  const doc = "ba-age-2026", page = "Tab. 1", ages = ["15-19", "20-24", "25-29", "30-34", "35-39", "40-44", "45-49", "50-54", "55-59", "60-64", "65+"];
  let year;
  for (const row of sheet(await kept(doc, "altersgr.xlsx"), page).slice(10)) {
    if (/^\d{4}$/.test(row[0] ?? "")) year = row[0];
    if (row[1] !== "Juni" || !isNumber(row[2])) continue;
    const put = (sex, age, cell) => isNumber(cell) && add(doc, `${year}-06-30`, "DE", sex, age, "employees", cell, PERSONS, page);
    put("both", "all", row[2]); put("men", "all", row[3]); put("women", "all", row[4]);
    ages.forEach((age, i) => put("both", age, row[9 + i]));
    put("both", "65 to regular age", row[20]);
  }
}

/** Wide ages by sex on one day: not used for the estimate by sex and age, but to check it. */
async function wideAges() {
  const doc = "ba-quarter-2025", page = "Tabelle 2.2",
    ages = { "unter 25 Jahre": "15-24", "25 bis unter 55 Jahre": "25-54", "55 bis unter 65 Jahre": "55-64", "65 Jahre und älter": "65+" };
  let age;
  for (const row of sheet(await kept(doc, "qheft202506.xlsx"), page).slice(12, 25)) {
    const words = row.slice(0, 4).join(" ").trim();
    age = Object.entries(ages).find(([name]) => words.includes(name))?.[1] ?? (/^(Männer|Frauen)$/.test(words) ? age : undefined);
    const sex = { Männer: "men", Frauen: "women" }[words];
    if (age && sex) add(doc, "2025-06-30", "DE", sex, age, "employees", row[5], PERSONS, page);
  }
}

/** Share of residents who are employees, by sex. The newer issue wins where both have a year. */
async function shares() {
  const seen = new Set(), issues = [["ba-share-2025", "bq202506.xlsx"], ["ba-share-2016", "bq201606.xlsx"]];
  for (const [doc, name] of issues) for (const [sex, page] of [["men", "Länder Männer"], ["women", "Länder Frauen"]]) {
    const all = sheet(await kept(doc, name), page), head = all.findIndex((row) => /^20\d\d/.test(row[3] ?? ""));
    const years = all[head].map((cell) => /^20\d\d/.exec(cell ?? "")?.[0]), end = all.findIndex((row) => /^Westdeutschland/.test(row[0] ?? ""));
    for (const row of all.slice(head + 1, end)) {
      const age = /^(\d\d) bis u (\d\d) Jahre$/.exec((row[2] ?? "").trim());
      if (!age || age[2] - age[1] > 25) continue;
      const label = `${age[1]}-${age[2] - 1}`;
      years.forEach((year, i) => {
        const key = `${year}|${sex}|${label}`;
        if (!year || !isNumber(row[i]) || seen.has(key)) return;
        add(doc, `${year}-06-30`, "DE", sex, label, "share_employed", (row[i] / 100).toFixed(5), "share", page);
        seen.add(key);
      });
    }
  }
}

/** Before 1999 the office has only broad ages, by state. West with all of Berlin's west part until 1992. */
async function before1999() {
  const doc = "ba-1987", page = "_Merkmale_", sums = new Map();
  const kinds = { Insgesamt: ["both", "all"], Männer: ["men", "all"], Frauen: ["women", "all"], "unter 25 Jahre": ["both", "15-24"],
    "25 bis unter 55 Jahre": ["both", "25-54"], "55 Jahre und älter": ["both", "55+"] };
  let state;
  for (const row of sheet(await kept(doc, "svb87.xlsm"), page).slice(8)) {
    if (row[0]) state = row[0].split(" ")[0];
    const kind = kinds[(row[1] ?? "").trim()];
    if (state?.length !== 2 || !kind) continue; // districts have longer numbers
    for (let i = 0; i < 12; i += 1) if (isNumber(row[2 + i])) {
      const key = `${1987 + i}|${kind.join("|")}`, sum = sums.get(key) ?? { states: 0, value: 0 };
      sums.set(key, { states: sum.states + 1, value: sum.value + Number(row[2 + i]) });
    }
  }
  for (const [key, { states, value }] of [...sums].sort()) {
    const [year, sex, age] = key.split("|");
    add(doc, `${year}-06-30`, states === 16 ? "DE" : "DE-W", sex, age, "employees", value, PERSONS, page);
  }
}

async function benefit() {
  const doc = "ba-benefit-2026", page = "Tab 1";
  for (const row of sheet(await kept(doc, "alg.xlsx"), page)) {
    if (/^20\d\d$/.test(row[0] ?? "") && isNumber(row[4])) add(doc, `${row[0]}-12-31`, "DE", "both", "all", "drawing_benefit_year", Math.round(row[4]),
      PERSONS, page);
  }
}

/** Single ages near the pension: the paper holds the table as a picture (page 5). */
function nearPension() {
  const typed = {
    men: {
      63: [38745, 46360, 54818, 62000, 63650, 70137, 71729, 76898, 67803, 60308, 83807, 92506, 111862, 127774, 141611, 121069, 135664, 160345],
      64: [22145, 22615, 27166, 30362, 33432, 36553, 47446, 54288, 58979, 52838, 45272, 64929, 72937, 87165, 100904, 84394, 83876, 90570],
      65: [11617, 11751, 12049, 11249, 11752, 12475, 13648, 16123, 16933, 17931, 15309, 15452, 23309, 26825, 34254, 40338, 43888, 48590],
    },
    women: {
      63: [14074, 15493, 17446, 18982, 19125, 20488, 32271, 47280, 44980, 39823, 56963, 63267, 77021, 88776, 101231, 104237, 122650, 143758],
      64: [10714, 10772, 11962, 12791, 14155, 14524, 15579, 17444, 28590, 33512, 30808, 45199, 50264, 61106, 70548, 66730, 70701, 78984],
      65: [5607, 6141, 6210, 5622, 5655, 6081, 6175, 6522, 7215, 8945, 8960, 9202, 14378, 16826, 22150, 26110, 30241, 38462],
    },
  };
  const printed = {
    63: [52819, 61853, 72264, 80982, 82775, 90625, 104000, 124178, 112783, 100131, 140770, 155773, 188883, 216550, 242842, 225306, 258314, 304103],
    64: [32859, 33387, 39128, 43153, 47587, 51077, 63025, 71732, 87569, 86350, 76080, 110128, 123201, 148271, 171452, 151124, 154577, 169554],
    65: [17224, 17892, 18259, 16871, 17407, 18556, 19823, 22645, 24148, 26876, 24269, 24654, 37687, 43651, 56404, 66448, 74129, 87052],
  };
  for (const age of Object.keys(printed)) printed[age].forEach((total, i) => {
    if (typed.men[age][i] + typed.women[age][i] !== total) throw new Error(`19/876: age ${age}, ${2000 + i} does not add up`);
    for (const sex of ["men", "women"]) add("btd-19-876", `${2000 + i}-06-30`, "DE", sex, age, "employees", typed[sex][age][i], PERSONS, 5);
  });
}

const amount = (text) => Number(text.replace(/[ .]/g, ""));

/** Insured pay a year by sex, aged 20 to 54 and 55 to 64. */
async function insuredPay() {
  const doc = "btd-21-9450", text = (await pages(address(doc))).find((p) => p.page === 32).text.replace(/[ \t]+/g, " ");
  const part = (from, to) => text.slice(text.indexOf(from), text.indexOf(to));
  for (const [sex, block] of [["men", part("(Teil 2): Männer", "(Teil 3)")], ["women", part("(Teil 3): Frauen", "Ohne Beschäftigungsentgelte")]]) {
    const years = /Einheit ([\d ]+)/.exec(block)[1].trim().split(" ");
    for (const [age, line] of [["20-54", /20 bis 54 Jahre \(in Euro\) ([\d. ]+)/], ["55-64", /55 bis 64 Jahre \(in Euro\) ([\d. ]+)/]]) {
      line.exec(block)[1].trim().split(" ").forEach((value, i) => add(doc, `${years[i]}-12-31`, "DE", sex, age, "insured_pay", amount(value), EUROS, 32));
    }
  }
}

/** Monthly pay by five-year age. Without civil servants and marginal jobs, which are separate parts of the same page. */
async function surveyPay() {
  const doc = "destatis-pay-2006", ages = ["15-19", "20-24", "25-29", "30-34", "35-39", "40-44", "45-49", "50-54", "55-59", "60-64", "65+", "all"];
  const text = (await pages(address(doc))).find((p) => p.page === 54).text;
  const parts = Object.fromEntries(["Alle Arbeitnehmer", "Beamte Vollzeit", "Beamte Teilzeit", "Geringfügig Beschäftigte"].map((name) => {
    const lines = text.slice(text.indexOf(name)).split("\n").slice(1, 13).map((line) => line.trim().split(/\s+(?=\S+,\d\d(?:\s|$))|(?<=,\d\d)\s+/));
    return [name, lines.map((line) => line.length === 6 ? [line[2], line[4]].map(splitCount) : [[0, 0], [0, 0]])];
  }));
  const sums = [0, 0];
  ages.forEach((age, i) => ["men", "women"].forEach((sex, s) => {
    const [all, ...others] = Object.values(parts).map((part) => part[i][s]);
    const people = others.reduce((n, [count]) => n - count, all[0]), pay = others.reduce((n, [count, mean]) => n - count * mean, all[0] * all[1]);
    if (age === "all" && Math.abs(people - sums[s]) > 30) throw new Error(`pay survey: ${sex} by age do not add up`);
    sums[s] += people;
    add(doc, "2006-10-31", "DE", sex, age, "survey_employees", people, PERSONS, 54);
    add(doc, "2006-10-31", "DE", sex, age, "survey_pay_month", Math.round(pay / people), "euros a month", 54);
  }));
}
/** "1 055 891 2 128" is a count and a monthly pay: the pay has at most four digits, the count is written in groups of three. */
function splitCount(text) {
  const groups = text.split(" "), last = groups.length - 1;
  const long = groups[last - 1].length === 1 && last > 1;
  return long ? [amount(groups.slice(0, last - 1).join("")), amount(groups.slice(last - 1).join(""))] : [amount(groups.slice(0, last).join("")),
    amount(groups[last])];
}

/** Final average pay of the insured, the divisor for points. */
async function averagePay() {
  const doc = "btd-21-8020", text = (await pages(address(doc))).find((p) => p.page === 6).text.replace(/[ \t]+/g, " "), seen = new Set();
  for (const [, year, value] of text.matchAll(/^(\d{4}) (?:4 )?[\d.]+ [\d.]+ [\d,]+ (\d\d\.\d{3}) /gm)) {
    if (year < 1999 || year > 2024 || seen.has(year)) continue; // later years are provisional
    seen.add(year);
    add(doc, `${year}-12-31`, "DE", "both", "all", "average_pay", amount(value), EUROS, 6);
  }
}

/**
 * Employees insured during the year and their insured pay, as the pension insurance counts them: without trainees, midi jobs and pensioners. The book
 * prints few years before 2005.
 */
async function insuredEmployees() {
  const doc = "drv-series-2019", text = (await pages(address(doc))).find((p) => p.page === 33).text;
  for (const [place, block] of [["DE-W", text.slice(text.indexOf("Alte Bundesländer"), text.indexOf("Neue Bundesländer"))],
    ["DE-E", text.slice(text.indexOf("Neue Bundesländer"), text.indexOf("Deutschland bzw."))]]) {
    const counts = [...block.matchAll(/(\d{4}) (\d{1,2}\.\d{3}\.\d{3})/g)],
      pays = block.slice(counts.at(-1).index + counts.at(-1)[0].length).match(/\d\d\.\d{3}/g);
    counts.forEach(([, year, people], i) => {
      add(doc, `${year}-12-31`, place, "both", "all", "insured_employees_in_year", amount(people), PERSONS, 33);
      add(doc, `${year}-12-31`, place, "both", "all", "insured_pay_in_year", amount(pays[i]), EUROS, 33);
    });
  }
}

await byAge(); await wideAges(); await shares(); await before1999(); await benefit();
nearPension();
await insuredPay(); await insuredEmployees(); await surveyPay(); await averagePay();
save("counted.csv", ["doc", "date", "place", "sex", "age", "figure", "value", "unit", "page"], rows);
