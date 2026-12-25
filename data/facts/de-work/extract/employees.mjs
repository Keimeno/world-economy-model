// Employees by sex and five-year age on 30 June. node data/facts/de-work/extract/employees.mjs   writes   employees.csv
// The office prints ages for men and women together, and for each sex only shares of residents in six wide age groups (from 2005). The split inside is
// estimated: it starts from the labour force survey and is stretched until it meets every printed total. Before 2005 the survey's change since 2005 is used.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { FOLDER, kept, save, table } from "./read.mjs";

const AGES = ["15-19", "20-24", "25-29", "30-34", "35-39", "40-44", "45-49", "50-54", "55-59", "60-64", "65+"], SEXES = ["men", "women"];
/** Printed groups by sex, as positions in AGES. */
const WIDE = { "15-19": [0], "20-24": [1], "25-49": [2, 3, 4, 5, 6], "50-54": [7], "55-59": [8], "60-64": [9] };
const FIRST = 1999, SHARES_FROM = 2005, LAST = 2025;

const counted = new Map(table("counted.csv").filter((r) => r.place === "DE").map((r) => [[r.figure, r.date.slice(0, 4), r.sex, r.age].join(),
  Number(r.value)]));
const employees = (year, sex, age) => counted.get(["employees", year, sex, age].join());
const people = JSON.parse(readFileSync(join(FOLDER, "../people/DE.json"), "utf8")).population;
const survey = readSurvey(readFileSync(await kept("eurostat-lfs", "lfsa_egaps.tsv"), "utf8"));

function readSurvey(text) {
  const [head, ...lines] = text.trim().split("\n"), years = head.split("\t").slice(1).map(Number), out = new Map();
  for (const line of lines) {
    const [key, ...cells] = line.split("\t"), [, , sex, age, , place] = key.split(",");
    if (place === "DE") cells.forEach((cell, i) => out.set([years[i], sex === "M" ? "men" : "women", age].join(), parseFloat(cell)));
  }
  return (year, sex, i) => out.get([year, sex, AGES[i] === "65+" ? "Y_GE65" : `Y${AGES[i]}`].join());
}

/** Share of men in a printed age group: rate times residents, for both sexes. */
function menShare(year, group) {
  // The office divided 2011 by a population before the census and all later years by one after it, so 2011 takes the middle of its neighbours.
  if (year === 2011) return (menShare(2010, group) + menShare(2012, group)) / 2;
  const [from, to] = group.split("-").map(Number);
  const [men, women] = SEXES.map((sex) => counted.get(["share_employed", year, sex, group].join()) * people[sex][year].slice(from,
    to + 1).reduce((a, b) => a + b, 0));
  return men / (men + women);
}

/** Stretches a table until rows (ages) and columns (sexes) have the given sums. */
function stretch(start, ageSums, sexSums) {
  let cells = start;
  for (let round = 0; round < 300; round += 1) {
    cells = cells.map((row, i) => row.map((x) => (x * ageSums[i]) / (row[0] + row[1])));
    const sums = [0, 1].map((s) => cells.reduce((n, row) => n + row[s], 0));
    cells = cells.map((row) => row.map((x, s) => (x * sexSums[s]) / sums[s]));
  }
  return cells;
}

const seed = (year, i) => SEXES.map((sex) => survey(year, sex, i));
const ageSums = (year) => {
  const sums = AGES.map((age) => employees(year, "both", age)), known = sums.reduce((a, b) => a + b, 0);
  return sums.map((n) => (n * employees(year, "both", "all")) / known); // a few people have no age
};
const sexSums = (year) => SEXES.map((sex) => employees(year, sex, "all"));

function fromShares(year) {
  const sums = ageSums(year), cells = [];
  for (const [group, places] of Object.entries(WIDE)) {
    const total = places.reduce((n, i) => n + sums[i], 0), men = menShare(year, group) * total;
    stretch(places.map((i) => seed(year, i)), places.map((i) => sums[i]), [men, total - men]).forEach((row, k) => { cells[places[k]] = row; });
  }
  cells[10] = seed(year, 10);
  // Shares count residents, the totals count workplaces: the last stretch spreads that small difference over all ages.
  return stretch(cells, sums, sexSums(year));
}

const table2005 = fromShares(SHARES_FROM), rows = [];
for (let year = FIRST; year <= LAST; year += 1) {
  const cells = year >= SHARES_FROM ? fromShares(year)
    : stretch(table2005.map((row, i) => row.map((x, s) => (x * seed(year, i)[s]) / seed(SHARES_FROM, i)[s])), ageSums(year), sexSums(year));
  cells.forEach((row, i) => row.forEach((n, s) => rows.push([`${year}-06-30`, SEXES[s], AGES[i], Math.round(n)])));
}
save("employees.csv", ["date", "sex", "age", "employees"], rows);
