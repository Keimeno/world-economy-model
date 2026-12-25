// node --test packages/records/records.test.ts      Small made-up folders for an invented country XX. No figure in here is real.
import { after, test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { check, open, recording } from "./index.ts";

const TEMP = mkdtempSync(join(tmpdir(), "records-"));
after(() => rmSync(TEMP, { recursive: true }));

type Files = Readonly<Record<string, readonly string[]>>;
const NAMES = "figure,unit,min,max,about", DOCUMENTS = "doc,title,published,entered,url,mark,read_by,checked_by";
const FIGURES = "doc,figure,place,variant,about,value,unit,page,note", CORRECTIONS = "date,doc,figure,place,variant,about,old,new,reason";

/** Two editions of a report. The old one says 0.201 for 2025, but we typed 0.21. */
const TYPED: Files = {
  "names.csv": [NAMES, "rate,share,0.1,0.4,contribution rate", "value,euros a month per point,20,400,pension value"],
  "documents/reports.csv": [
    DOCUMENTS,
    'old,"Report, first edition",2017-11-30,2026-12-26,https://example.org/old,as published then,script,',
    "new,Second edition,2018-11-28,2026-12-26,https://example.org/new,revised since,script,person",
  ],
  "figures/reports.csv": [
    FIGURES,
    "new,rate,XX,middle,2025,0.2,share,15,",
    "new,rate,XX,actual,2017,0.186,share,11,",
    "old,rate,XX,actual,2016,0.187,share,12,",
    "old,rate,XX,middle,2026,0.204,share,14,",
    "old,rate,XX,middle,2025,0.21,share,14,",
  ],
};
const CORRECTED: Files = { ...TYPED, "corrections.csv": [CORRECTIONS, "2027-02-01,old,rate,XX,middle,2025,0.21,0.201,typing error"] };
const MIDDLE = { place: "XX", variant: "middle" };

const plus = (files: Files, file: string, ...lines: string[]): Files => ({ ...files, [file]: [...(files[file] ?? []), ...lines] });

/** Writes the files into a folder of their own and returns its path. */
function folder(files: Files, lineEnd = "\n"): string {
  const path = mkdtempSync(join(TEMP, "facts-"));
  for (const [file, lines] of Object.entries(files)) {
    mkdirSync(dirname(join(path, file)), { recursive: true });
    writeFileSync(join(path, file), lines.join(lineEnd) + lineEnd);
  }
  return path;
}

test("a figure comes from the newest document published by that day", () => {
  const ledger = open(folder(TYPED));
  const on = (world: string) => ledger.known("rate", 2025, { ...MIDDLE, world })?.value;
  assert.deepEqual(["2017-11-29", "2017-11-30", "2018-11-27", "2018-11-28", "2026-12-31"].map(on), [undefined, 0.21, 0.21, 0.2, 0.2]);
  assert.equal(ledger.known("rate", 2025, { ...MIDDLE, world: "2026-12-31", doc: "old" })?.value, 0.21);
  assert.equal(ledger.known("rate", 2025, { ...MIDDLE, world: "2018-01-01", doc: "new" }), undefined, "naming a document does not lift the date");
});

test("every figure says where it comes from", () => {
  assert.deepEqual(open(folder(CORRECTED)).known("rate", "2025", { ...MIDDLE, world: "2017-12-31" }), {
    figure: "rate", place: "XX", variant: "middle", about: "2025", year: 2025, value: 0.201, unit: "share",
    doc: "old", page: "14", published: "2017-11-30", entered: "2027-02-01", mark: "as published then",
  });
});

test("our own typing error counts until the day we corrected it", () => {
  const ledger = open(folder(CORRECTED));
  const on = (us?: string) => ledger.known("rate", 2025, { ...MIDDLE, world: "2017-12-31", us })?.value;
  assert.deepEqual([on("2026-12-25"), on("2026-12-26"), on("2027-01-31"), on("2027-02-01"), on()], [undefined, 0.21, 0.21, 0.201, 0.201]);
  assert.equal(ledger.known("rate", 2025, { ...MIDDLE, world: "2018-12-31" })?.value, 0.2, "a corrected old edition is still the old edition");
});

test("a correction can be corrected again", () => {
  const ledger = open(folder(plus(CORRECTED, "corrections.csv", "2027-03-01,old,rate,XX,middle,2025,0.201,0.202,misread again")));
  const on = (us: string) => ledger.known("rate", 2025, { ...MIDDLE, world: "2017-12-31", us })?.value;
  assert.deepEqual(["2027-01-15", "2027-02-15", "2027-03-15"].map(on), [0.21, 0.201, 0.202]);
});

test("a run repeated as of an earlier day gives the same result from the same figures", () => {
  const run = (path: string, us?: string) => {
    const ledger = recording(open(path)), world = "2018-01-31";
    const rates = ledger.series("rate", { ...MIDDLE, world, us }).map((f) => f.value);
    return { rates, start: ledger.known("rate", 2016, { place: "XX", world, us })?.value, used: ledger.used() };
  };
  const inJanuary = run(folder(TYPED));
  assert.deepEqual(inJanuary.rates, [0.21, 0.204]);

  // Since then we corrected the typing error and found a document that the world already had at the time.
  const found = plus(CORRECTED, "documents/found.csv", DOCUMENTS, "found,Found later,2018-01-15,2027-03-01,https://example.org/found,unknown,script,");
  const today = folder(plus(found, "figures/found.csv", FIGURES, "found,rate,XX,middle,2026,0.205,share,3,"));
  assert.deepEqual(run(today).rates, [0.201, 0.205]);
  assert.deepEqual(run(today, "2027-01-15"), inJanuary);
});

test("a series has every year once, in order, each from the newest document", () => {
  const ledger = open(folder(plus(CORRECTED, "figures/reports.csv", "new,rate,XX,middle,2024,0.199,share,15,")));
  const series = (lookup: object) => ledger.series("rate", { ...MIDDLE, world: "2026-12-31", ...lookup }).map((f) => [f.year, f.value, f.doc]);
  assert.deepEqual(series({}), [[2024, 0.199, "new"], [2025, 0.2, "new"], [2026, 0.204, "old"]]);
  assert.deepEqual(series({ doc: "old" }), [[2025, 0.201, "old"], [2026, 0.204, "old"]]);
  assert.deepEqual(series({ world: "2016-12-31" }), []);
});

test("without a variant only results are given, never a forecast", () => {
  const ledger = open(folder(TYPED)), world = "2026-12-31";
  assert.deepEqual(ledger.series("rate", { place: "XX", world }).map((f) => f.year), [2016, 2017]);
  assert.equal(ledger.known("rate", 2025, { place: "XX", world }), undefined);
});

test("a figure can be about a day", () => {
  const ledger = open(folder(plus(TYPED, "figures/reports.csv", "new,value,XX,actual,2018-07-01,32.5,euros a month per point,9,")));
  const lookup = { place: "XX", world: "2018-12-31" }, found = ledger.known("value", "2018-07-01", lookup);
  assert.deepEqual([found?.year, found?.value], [2018, 32.5]);
  assert.equal(ledger.known("value", "2019-07-01", lookup), undefined);
  assert.throws(() => ledger.known("value", 2018, lookup), /value is recorded by day, not for "2018"/);
});

test("all figures of one document, as we had them on a day", () => {
  const ledger = open(folder(CORRECTED));
  const values = (us?: string) => ledger.from("old", us).map((f) => f.value);
  assert.deepEqual(values(), [0.187, 0.204, 0.201]);
  assert.deepEqual(values("2027-01-15"), [0.187, 0.204, 0.21]);
  assert.deepEqual(values("2026-12-25"), []);
});

test("the recording ledger lists each figure it handed out once, and nothing else", () => {
  const ledger = recording(open(folder(CORRECTED))), world = "2017-12-31";
  ledger.known("rate", 2030, { ...MIDDLE, world });
  assert.deepEqual(ledger.used(), []);
  ledger.known("rate", 2026, { ...MIDDLE, world });
  ledger.series("rate", { ...MIDDLE, world });
  assert.deepEqual(ledger.used().map((f) => [f.doc, f.page, f.published, f.mark, f.about, f.value]), [
    ["old", "14", "2017-11-30", "as published then", "2026", 0.204],
    ["old", "14", "2017-11-30", "as published then", "2025", 0.201],
  ]);
  ledger.from("old");
  assert.deepEqual(ledger.used().map((f) => f.about), ["2026", "2025", "2016"]);
});

test("two documents of the same day that disagree: the caller has to choose", () => {
  const withAnnex = (value: string) => {
    const files = plus(TYPED, "documents/reports.csv", "annex,Annex,2018-11-28,2026-12-26,https://example.org/annex,unknown,script,");
    return open(folder(plus(files, "figures/reports.csv", `annex,rate,XX,middle,2025,${value},share,2,`)));
  };
  const lookup = { ...MIDDLE, world: "2018-12-31" };
  assert.equal(withAnnex("0.200").known("rate", 2025, lookup)?.value, 0.2);
  const ledger = withAnnex("0.199");
  assert.throws(() => ledger.known("rate", 2025, lookup), /same day.*new, rate, XX, middle, 2025 is 0\.2,.*annex, rate, XX, middle, 2025 is 0\.199/);
  assert.equal(ledger.known("rate", 2025, { ...lookup, doc: "annex" })?.value, 0.199);
  assert.equal(ledger.known("rate", 2026, lookup)?.value, 0.204, "other years are not touched");
});

test("a misspelt question is an error, not an unknown figure", () => {
  const ledger = open(folder(TYPED)), lookup = { ...MIDDLE, world: "2026-12-31" };
  assert.throws(() => ledger.known("rat", 2025, lookup), /nothing is recorded as "rat, XX, middle"/);
  assert.throws(() => ledger.known("rate", 2025, { ...lookup, place: "YY" }), /nothing is recorded as "rate, YY, middle"/);
  assert.throws(() => ledger.series("rate", { ...lookup, variant: "midle" }), /nothing is recorded as "rate, XX, midle"/);
  assert.throws(() => ledger.known("rate", "2025-07-01", lookup), /rate is recorded by year, not for "2025-07-01"/);
  assert.throws(() => ledger.series("rate", { ...lookup, doc: "odl" }), /no document is called "odl"/);
  assert.throws(() => ledger.from("odl"), /no document is called "odl"/);
  assert.throws(() => ledger.known("rate", 2025, { ...lookup, world: "2026" }), /"2026" is not a day/);
  assert.throws(() => ledger.known("rate", 2025, { ...lookup, us: "2027-02-30" }), /"2027-02-30" is not a day/);
});

test("reads what spreadsheets write: quotes, commas, Windows line ends, an invisible mark at the start, empty lines, spaces", () => {
  const lines = [`\uFEFF"doc",${FIGURES.slice(4)}`, "", 'new,"rate",XX , middle,2027,0.202,share,"15, table ""B 1.1""","a, b"', "  "];
  const ledger = open(folder(plus(TYPED, "figures/more.csv", ...lines), "\r\n"));
  assert.equal(ledger.known("rate", 2027, { ...MIDDLE, world: "2018-12-31" })?.page, '15, table "B 1.1"');
});

/** A line for a document in which everything is right except the part that is named. */
function document(part: Partial<Record<"doc" | "title" | "published" | "entered" | "url" | "mark", string>>): string {
  const d = { doc: "x", title: "X", published: "2018-01-01", entered: "2026-12-26", url: "https://example.org/x", mark: "unknown", ...part };
  return [d.doc, d.title, d.published, d.entered, d.url, d.mark, "", ""].join();
}
const NOT_A_NUMBER = "is not a plain number like 0.186", OUTSIDE = "outside its limits 0.1 to 0.4";
const OPEN_QUOTE = "a quote is not closed on this line, or text stands right next to it";

// Every rule gets a mistake planted on purpose: the last line of an otherwise good folder. It has to be the only problem found.
const MISTAKES: Record<string, [what: string, line: string, reason: string][]> = {
  "figures/reports.csv": [
    ["unknown document", "other,rate,XX,actual,2015,0.187,share,1,", 'document "other" is not listed in documents/'],
    ["unknown name", "new,rat,XX,actual,2015,0.187,share,1,", '"rat" is not in names.csv or names-<group>.csv'],
    ["wrong unit", "new,rate,XX,actual,2015,0.187,percent,1,", 'unit is "percent", but rate is in "share"'],
    ["percent where a share is meant", "new,rate,XX,actual,2015,18.7,share,1,", `rate is 18.7, ${OUTSIDE}`],
    ["value below the limits", "new,rate,XX,actual,2015,0.09,share,1,", `rate is 0.09, ${OUTSIDE}`],
    ["decimal comma", 'new,rate,XX,actual,2015,"0,187",share,1,', `the value "0,187" ${NOT_A_NUMBER}`],
    ["no value", "new,rate,XX,actual,2015,,share,1,", `the value "" ${NOT_A_NUMBER}`],
    ["figure twice", "new,rate,XX,middle,2025,0.2,share,15,", "the same figure already stands in figures/reports.csv, line 2: new, rate, XX, middle, 2025"],
    ["no place", "new,rate,,actual,2015,0.187,share,1,", "place is missing"],
    ["no variant", "new,rate,XX,,2015,0.187,share,1,", "variant is missing"],
    ["no page", "new,rate,XX,actual,2015,0.187,share,,", "page is missing"],
    ["not about a year", "new,rate,XX,actual,2015/16,0.187,share,1,", 'about is "2015/16", not a year like 2027 or a day like 2027-07-01'],
    ["a day among years", "new,rate,XX,actual,2015-07-01,0.187,share,1,", 'about is "2015-07-01", but rate is about "2025" in figures/reports.csv, line 2'],
    ["comma without quotes", "new,rate,XX,actual,2015,0.187,share,1,first, second", "10 cells instead of 9; a text with a comma needs quotes around it"],
    ["quote left open", 'new,rate,XX,actual,2015,0.187,share,1,"first', OPEN_QUOTE],
    ["text after a quote", 'new,rate,XX,actual,2015,0.187,share,"1"a,', OPEN_QUOTE],
  ],
  "documents/reports.csv": [
    ["no day of publication", document({ published: "" }), 'published is "", not a day like 2026-11-18'],
    ["a day that does not exist", document({ published: "2018-02-30" }), 'published is "2018-02-30", not a day like 2026-11-18'],
    ["no day of entry", document({ entered: "" }), 'entered is "", not a day like 2026-11-18'],
    ["day of publication typed twice", document({ entered: "2018-01-01" }), "entered on 2018-01-01, but this record began on 2026-12-25"],
    ["published after we had it", document({ published: "2028-01-01" }), "entered on 2026-12-26, before it was published on 2028-01-01"],
    ["no mark", document({ mark: "" }), 'mark is "", not one of: as published then, revised since, unknown'],
    ["no source", document({ url: "" }), "url is missing"],
    ["document listed twice", document({ doc: "old" }), 'document "old" already stands in documents/reports.csv, line 2'],
  ],
  "names.csv": [
    ["name listed twice", "rate,share,0,1,again", '"rate" already stands in names.csv, line 2; a name is explained in one place only'],
    ["name without a unit", "pay,,1,9,pay", "unit is missing"],
    ["limits the wrong way round", "pay,euros,9,1,pay", 'the limits "9" and "1" are not two numbers in order'],
    ["no upper limit", "pay,euros,1,,pay", 'the limits "1" and "" are not two numbers in order'],
    ["lower limit in words", "pay,euros,none,9,pay", 'the limits "none" and "9" are not two numbers in order'],
  ],
  "corrections.csv": [
    ["correction of nothing", "2027-02-02,old,rate,XX,middle,2035,0.21,0.201,x", "there is no such row to correct: old, rate, XX, middle, 2035"],
    ["correction with a wrong old value", "2027-02-02,old,rate,XX,middle,2025,0.21,0.202,x", 'old is "0.21", but the row says 0.201'],
    ["correction outside the limits", "2027-02-02,old,rate,XX,middle,2026,0.204,20.4,x", `rate is 20.4, ${OUTSIDE}`],
    ["correction without a reason", "2027-02-02,old,rate,XX,middle,2026,0.204,0.205,", "reason is missing"],
    ["correction without a day", ",old,rate,XX,middle,2026,0.204,0.205,x", 'date is "", not a day like 2026-11-18'],
    ["correction dated back", "2027-01-31,old,rate,XX,middle,2025,0.201,0.202,x", "dated 2027-01-31, but the row was entered or last corrected on 2027-02-01"],
  ],
};
for (const [file, mistakes] of Object.entries(MISTAKES)) for (const [what, line, reason] of mistakes) test(`refused: ${what}`, () => {
  const files = plus(CORRECTED, file, line), path = folder(files), problem = `${file}, line ${files[file]!.length}: ${reason}`;
  assert.deepEqual(check(path), [problem]);
  assert.throws(() => open(path), { message: `${path} is refused, problems: 1\n${problem}` });
});

test("all problems are reported together, by file and line", () => {
  let files = plus(CORRECTED, "names-more.csv", "figure;unit;min;max;about");
  files = plus(files, "documents/reports.csv", "bad,,30.11.2017,,,certain,,");
  files = plus(files, "figures/more.csv", FIGURES, 'new,rate,XX,actual,2015,0.187,share,1,"a note on', 'two lines"', "nowhere,rat,XX,,15,18.7 %,share,,");
  files = plus(files, "figures/reports.csv", "new,rate,XX,actual,2014,1.87,share,1,");
  const path = folder(files), problems = check(path);
  assert.deepEqual(problems, [
    "names-more.csv, line 1: the columns have to be figure,unit,min,max,about",
    "documents/reports.csv, line 4: title is missing",
    "documents/reports.csv, line 4: url is missing",
    'documents/reports.csv, line 4: published is "30.11.2017", not a day like 2026-11-18',
    'documents/reports.csv, line 4: entered is "", not a day like 2026-11-18',
    'documents/reports.csv, line 4: mark is "certain", not one of: as published then, revised since, unknown',
    `figures/more.csv, line 2: ${OPEN_QUOTE}`,
    `figures/more.csv, line 3: ${OPEN_QUOTE}`,
    'figures/more.csv, line 4: document "nowhere" is not listed in documents/',
    'figures/more.csv, line 4: "rat" is not in names.csv or names-<group>.csv',
    "figures/more.csv, line 4: variant is missing",
    "figures/more.csv, line 4: page is missing",
    'figures/more.csv, line 4: about is "15", not a year like 2027 or a day like 2027-07-01',
    `figures/more.csv, line 4: the value "18.7 %" ${NOT_A_NUMBER}`,
    `figures/reports.csv, line 7: rate is 1.87, ${OUTSIDE}`,
  ]);
  assert.throws(() => open(path), { message: `${path} is refused, problems: 15\n${problems.join("\n")}` });
});

test("a folder without figures is refused, because nothing was checked", () => {
  const nothing = (pattern: string) => `${pattern}: there is no such file, so nothing was checked`;
  assert.deepEqual(check(folder({})), [nothing("names*.csv"), nothing("documents/*.csv"), nothing("figures/*.csv")]);
  assert.throws(() => open(join(TEMP, "misspelt")), /misspelt is refused, problems: 3/);
});

const REAL = fileURLToPath(new URL("../../data/facts/de-pensions", import.meta.url));
test("the real folder has no problems", () => assert.deepEqual(check(REAL), []));

test("the real folder, as of a day: net average pay of 2021 in the regulation of 2021 (page 33), then as the law of 2022 raised it (page 26)", () => {
  const ledger = open(REAL), on = (world: string) => ledger.known("net_average_pay", 2021, { place: "DE", world })?.value;
  assert.deepEqual(["2021-04-28", "2021-04-29", "2022-05-05", "2022-05-06"].map(on), [undefined, 33282.23, 33282.23, 33992.16]);
});
