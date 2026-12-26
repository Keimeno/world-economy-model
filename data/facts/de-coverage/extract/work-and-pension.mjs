// People who work and draw an old-age pension, and when pensions start.
import { SEXES, add, expect, file, german, text, workbook } from "./read.mjs";

/** Federal Employment Agency, last day of June and December: employees with social insurance (table 1) and with a marginal job (table 5). */
async function employees() {
  const doc = "ba-age-2026", book = workbook(await file(doc)), counts = {};
  const tables = [["Tab. 1", "insured", { "60-64": "S", "65+": "T", "65-regular": "U" }], ["Tab. 5", "marginal", { "60-64": "Q", "65+": "R",
    "65-regular": "S" }],
    ["Tab. 6", "marginal-only", { "60-64": "Q", "65+": "R", "65-regular": "S" }]];
  for (const [sheet, kind, columns] of tables) {
    const table = book(sheet), heads = table.filter((r) => r.row >= 7 && r.row <= 9);
    for (const [age, column] of Object.entries(columns)) {
      const head = heads.map((r) => r[column]).filter(Boolean).join(" "), wanted = { "60-64": /60 bis unter 65/, "65+": /65 Jahre und älter/,
        "65-regular": /bis zur Regelalters/ }[age];
      if (!wanted.test(head)) throw new Error(`${sheet}, column ${column} is "${head}"`);
    }
    let year;
    for (const row of table) {
      year = Number(row.A) || year;
      const day = { Juni: "06-30", Dezember: "12-31" }[row.B];
      if (!day || year < 2018) continue;
      for (const [age, column] of Object.entries(columns)) {
        add(doc, "employees", `${age}/both/${kind}`, `${year}-${day}`, row[column], sheet);
        counts[`${age}/${kind}/${year}-${day}`] = row[column];
      }
    }
  }
  return counts;
}

/** Pension report 2026, overview A 5.6: 31 December of each year. */
async function atWork() {
  const doc = "btd-21-9300", page = 25, found = {};
  for (const [, year, ...cells] of (await text(doc, page)).matchAll(/^(20\d\d) ([\d.]+) ([\d.]+) ([\d,]+)% ([\d.]+) ([\d.]+) ([\d,]+)%$/gm)) {
    const [before, beforeMarginal, share, after, afterMarginal, shareAfter] = cells.map(german);
    expect(`share of marginal jobs before the regular age, ${year}`, (beforeMarginal / before) * 100, share, 0.051);
    expect(`share of marginal jobs after the regular age, ${year}`, (afterMarginal / after) * 100, shareAfter, 0.051);
    found[year] = { before, beforeMarginal, after, afterMarginal };
    for (const [age, all, marginal] of [["before-regular", before, beforeMarginal], ["regular+", after, afterMarginal]]) {
      add(doc, "pensioners_at_work", `${age}/both/all`, `${year}-12-31`, all, page);
      add(doc, "pensioners_at_work", `${age}/both/marginal`, `${year}-12-31`, marginal, page);
      add(doc, "pensioners_at_work", `${age}/both/insured-only`, `${year}-12-31`, all - marginal, page, "worked out: all minus those with a marginal job");
    }
  }
  expect("years in overview A 5.6", Object.keys(found).length, 8);
  return found;
}

/** The same by sex, with everybody who has an insured job. Some have both kinds of jobs. */
async function atWorkBySex(found) {
  const doc = "btd-21-8887", page = 22, page22 = await text(doc, page), insured = {}, years = [2020, 2024, 2025], sums = {};
  for (const [label, sex] of [["Männer", "men"], ["Frauen", "women"], ["Bundesgebiet", "both"]]) {
    const cells = new RegExp(`^${label} (.+)$`, "m").exec(page22)[1].split(" ").map(german);
    years.forEach((year, i) => {
      const [all, more, marginal] = cells.slice(3 * i, 3 * i + 3), day = `${year}-12-31`;
      add(doc, "pensioners_at_work", `all/${sex}/all`, day, all, page);
      add(doc, "pensioners_at_work", `all/${sex}/marginal`, day, marginal, page);
      if (year > 2020) add(doc, "pensioners_at_work", `all/${sex}/insured`, day, more, page);
      if (sex === "both") {
        insured[year] = more;
        [all, more, marginal].forEach((v, k) => expect(`${doc} ${year}, men and women`, sums[year][k], v));
        expect(`${doc} ${year} against overview A 5.6`, all, found[year].before + found[year].after);
      } else sums[year] = [all, more, marginal].map((v, k) => v + (sums[year]?.[k] ?? 0));
    });
  }
  // 2020 counts insured jobs only of those below the regular age (footnote 1 of the table).
  add(doc, "pensioners_at_work", "before-regular/both/insured", "2020-12-31", insured[2020], page);
  return insured;
}

/** Both numbers of 31 December. "low": nobody below the regular age has both kinds of jobs. "high": all who have both are below the regular age. */
function shares(count, found, insured) {
  for (const [year, f] of Object.entries(found)) {
    const day = `${year}-12-31`, doc = "btd-21-9300", page = 25, note = "worked out: divided by employees of the same day in ba-age-2026";
    const below = (kind) => count[`60-64/${kind}/${day}`] + count[`65-regular/${kind}/${day}`],
      above = count[`65+/insured/${day}`] - count[`65-regular/insured/${day}`];
    const only = f.before - f.beforeMarginal, onlyAfter = f.after - f.afterMarginal;
    const put = (variant, value) => add(doc, "share_drawing_pension", variant, day, value, page, note);
    put("60-regular/both/insured-low", only / below("insured"));
    put("60-regular/both/marginal", f.beforeMarginal / below("marginal"));
    put("regular+/both/marginal", f.afterMarginal / (count[`65+/marginal/${day}`] - count[`65-regular/marginal/${day}`]));
    if (year === "2020") put("60-regular/both/insured-high", insured[2020] / below("insured"));
    if (year < 2021) continue; // before 2021 insured jobs above the regular age were not counted in full
    put("regular+/both/insured-low", onlyAfter / above);
    if (year < 2024) continue;
    const both = insured[year] - only - onlyAfter;
    put("60-regular/both/insured-high", (only + both) / below("insured"));
    put("regular+/both/insured-high", (onlyAfter + both) / above);
  }
}

/** Report on the retirement age, table 2-3: new old-age pensions by age. */
async function starts() {
  const doc = "btd-21-9450", page = 20, table = await text(doc, page), years = /Rentenzugang ((?:20\d\d ?)+)/.exec(table)[1].trim().split(" "),
    sums = years.map(() => 0);
  for (const line of table.split("\n")) {
    const [, age, older, cells] = /^(\d\d) Jahre( und älter)? ([\d. ]+)$/.exec(line) ?? [];
    if (!age) continue;
    cells.trim().split(" ").map(german).forEach((v, i) => { sums[i] += v; add(doc, "pension_starts", `${age}${older ? "+" : ""}/both/all`, years[i], v,
      page); });
  }
  /^Insgesamt ([\d. ]+)$/m.exec(table)[1].trim().split(" ").map(german).forEach((v, i) => { expect(`pension starts ${years[i]}`, sums[i], v, 1); add(doc,
    "pension_starts", "all/both/all", years[i], v, page); });
}

const ROW = new RegExp("^(?:(20\\d\\d) )?(?:Altersrente für )?((?:besonders )?langjährig Versicherte|Regelaltersrente) ([\\d.]+) " +
  "(Insgesamt|Männer|Frauen) ([\\d,]+)%");
/** Bundestag paper 21/8182, last table: new pensions by kind and sex, and how many came straight from an insured job. */
async function startsByKind() {
  const doc = "btd-21-8182", kinds = { "langjährig Versicherte": "35-years", "besonders langjährig Versicherte": "45-years", Regelaltersrente: "regular-age" };
  const sexes = { Insgesamt: "both", Männer: "men", Frauen: "women" }, counts = {};
  let year;
  for (const page of [59, 60]) {
    // From this line on the same table comes again, by state.
    for (const line of (await text(doc, page)).split("Wohnort (Bundesland)")[0].split("\n")) {
      const [, newYear, long, count, sex, job] = ROW.exec(line) ?? [];
      if (!long) continue;
      year = newYear ?? year;
      add(doc, "pension_starts", `all/${sexes[sex]}/${kinds[long]}`, year, german(count), page);
      add(doc, "share_started_from_job", `all/${sexes[sex]}/${kinds[long]}`, year, german(job) / 100, page);
      counts[`${kinds[long]}/${sexes[sex]}/${year}`] = german(count);
    }
  }
  expect("kinds, sexes and years of new pensions", Object.keys(counts).length, 90);
  for (const [key, all] of Object.entries(counts)) if (key.includes("/both/")) expect(key, counts[key.replace("both", "men")] + counts[key.replace("both",
    "women")], all);
  return counts;
}

// Typed from pictures of pages 53 to 58 of the same paper: new pensioners of the year who have a job on 31 December, men and women.
const STILL_AT_WORK = {
  "regular-age": { pages: [53, 54], 2018: [28054, 32249, 60303], 2019: [29402, 34592, 63994], 2020: [28838, 32558, 61396], 2021: [31100, 33728, 64828],
    2022: [34195, 37374, 71569],
    2023: [36379, 42357, 78736], 2024: [36926, 42011, 78937] },
  "35-years": { pages: [55, 56], 2018: [8375, 15966, 24341], 2019: [8549, 17600, 26149], 2020: [8511, 17842, 26353], 2021: [10085, 19848, 29933],
    2022: [11941, 22815, 34756],
    2023: [17463, 30096, 47559], 2024: [20794, 33835, 54629] },
  "45-years": { pages: [57, 58], 2018: [33393, 27320, 60713], 2019: [33533, 29023, 62556], 2020: [33665, 29082, 62747], 2021: [38314, 31896, 70210],
    2022: [41549, 34564, 76113],
    2023: [49614, 43276, 92890], 2024: [50227, 43985, 94212] },
};
function stillAtWork(started) {
  const doc = "btd-21-8182";
  for (const [kind, { pages, ...years }] of Object.entries(STILL_AT_WORK)) {
    for (const [year, [men, women, both]] of Object.entries(years)) {
      const page = pages[year > 2021 ? 1 : 0];
      expect(`${kind} ${year}, men and women`, men + women, both);
      SEXES.forEach((sex, i) => {
        const value = [both, men, women][i];
        add(doc, "new_pensioners_at_work", `all/${sex}/${kind}`, `${year}-12-31`, value, page, "typed from the picture of the page");
        add(doc, "share_new_pensioners_at_work", `all/${sex}/${kind}`, `${year}-12-31`, value / started[`${kind}/${sex}/${year}`], page,
          "worked out: divided by the new pensions of the year, page 59 and 60");
      });
    }
  }
}

export async function workAndPension() {
  const count = await employees(), found = await atWork(), insured = await atWorkBySex(found);
  shares(count, found, insured);
  await starts();
  stillAtWork(await startsByKind());
}
