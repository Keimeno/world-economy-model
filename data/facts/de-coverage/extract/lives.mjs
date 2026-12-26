// Years still to live at 65: life tables since 1990.
import { add, expect, file, workbook } from "./read.mjs";

const PLACES = [["B", "C", "DE"], ["D", "E", "DE-W"], ["F", "G", "DE-E"]];

export async function lives() {
  const doc = "life-tables-2025", book = workbook(await file(doc)), last = {};
  for (const { A, ...row } of book("12613-b16")) {
    const [, first, end] = /^(\d{4})\/(\d{4})/.exec(A ?? "") ?? [];
    if (!first || first < 1990) continue;
    for (const [men, women, place] of PLACES) {
      for (const [sex, column] of [["men", men], ["women", women]]) {
        if (typeof row[column] !== "number") continue;
        add(doc, "years_to_live", `65/${sex}/three-years`, Number(first) + 1, row[column], "12613-b16", `life table ${first}/${end}`, place);
        if (place === "DE") last[sex] = row[column];
      }
    }
  }
  for (const { A, ...row } of book("12613-b19")) {
    if (!/^20\d\d$/.test(String(A))) continue;
    for (const [men, women, place] of PLACES) for (const [sex, column] of [["men", men], ["women", women]]) add(doc, "years_to_live", `65/${sex}/one-year`,
      A, row[column], "12613-b19", "", place);
  }
  for (const [sheet, sex] of [["12613-b01", "men"], ["12613-b02", "women"]]) {
    for (const { A, H } of book(sheet)) {
      if (Number(A) === 65) expect(`life table 2023/2025, ${sex}`, H, last[sex], 0.006);
      if ([63, 64, 66, 67, 68, 69, 70].includes(Number(A))) add(doc, "years_to_live", `${A}/${sex}/three-years`, 2024, Number(H.toFixed(2)), sheet,
        "life table 2023/2025");
    }
  }
}
