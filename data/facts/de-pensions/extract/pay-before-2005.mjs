// Pay per employee from 1991 to 2004 and contribution rates from 1991 to 2005 as a paper of November 2005 printed them. The forecasts put back to the reports
// from 2005 on need the ten years before, and today's series were published far later.
//   node data/facts/de-pensions/extract/pay-before-2005.mjs
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { pages } from "../../../../tools/source.mjs";

const HOME = join(import.meta.dirname, ".."), DOC = "experts-2005", URL = "https://dserver.bundestag.de/btd/16/000/1600065.pdf";
const PAY_PAGE = 611, RATE_PAGE = 650, YEARS = Array.from({ length: 14 }, (_, i) => 1991 + i);
const TITLE = "Annual report 2005/06 of the German Council of Economic Experts, Bundestag paper 16/65; tables 34* and 67*";

const text = new Map((await pages(URL)).map(({ page, text }) => [page, text.replace(/\s+/g, " ")]));
const german = (cell) => Number(cell.replaceAll(" ", "").replace(",", "."));
const match = (page, pattern) => pattern.exec(text.get(page)) ?? fail(`page ${page}: ${pattern} not found`);
const fail = (reason) => { throw new Error(reason); };
/** `times` numbers in a row, such as "0,5 " or "- 0,2 ". */
const SHARES = (times) => `((?:-? ?\\d+,\\d ){${times}})`;

// Table 34*: after the years come labour cost (year, hour) and then earnings (year, hour), one pair per year in euros.
const euros = match(PAY_PAGE, /Euro 1991.*? 2004 100 100 .*?((?:\d\d \d{3} \d\d,\d\d ){28})/)[1].match(/\d\d \d{3}(?= )/g).map(german);
const pay = euros.slice(14);
// The table's own growth rates, first of each pair, are the check.
const growth = match(PAY_PAGE, new RegExp(`(10,3 9,0 (?:-? ?\\d+,\\d ){24})Messzahl`))[1].match(/\d+,\d/g).map(german).filter((_, i) => i % 2 === 0);
pay.slice(1).forEach((amount, i) => {
  if (Math.abs((amount / pay[i] - 1) * 100 - growth[i]) > 0.0501) fail(`pay of ${YEARS[i + 1]} does not grow by the printed ${growth[i]}%`);
});

// Table 67*: 27 rates for the West from 1957 to 2005, the last 15 of them for 1991 to 2005; then the same 15 for the East, which had the same rate.
const rates = match(RATE_PAGE, new RegExp(`14,0 14,0 14,0 17,0 18,0 18,0 18,7/19,2 ${SHARES(20)}${SHARES(15)}`));
const [west, east] = [rates[1], rates[2]].map((list) => list.match(/\d+,\d/g).map(german));
if (west.slice(-15).join() !== east.join()) fail("the rates of West and East differ");

const rows = [
  ...pay.map((amount, i) =>
    [DOC, "pay_per_employee", "DE", "actual", YEARS[i], amount, "euros a year", PAY_PAGE, "domestic concept; 2002 to 2004 provisional"]),
  ...east.map((rate, i) => [DOC, "contribution_rate", "DE", "actual", 1991 + i, (rate / 100).toFixed(3), "share", RATE_PAGE, "on 1 January"]),
];
const write = (folder, head, lines) =>
  writeFileSync(join(HOME, folder, "pay-before-2005.csv"), `${[head, ...lines.map((cells) => cells.join(","))].join("\n")}\n`);
write("figures", "doc,figure,place,variant,about,value,unit,page,note", rows);
write("documents", "doc,title,published,entered,url,mark,read_by,checked_by",
  [[DOC, `"${TITLE}"`, "2005-11-10", "2026-12-25", URL, "as published then", "Claude Opus 5.6 (script)", ""]]);
console.log(`${rows.length} figures`);
