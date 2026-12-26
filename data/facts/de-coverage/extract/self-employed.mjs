// Self-employed people by age and sex, from the labour force survey.
import { readFileSync } from "node:fs";
import { add, expect, file } from "./read.mjs";

const KINDS = { SELF: "all", SELF_NS: "alone", SELF_S: "with-staff" }, SEX = { T: "both", M: "men", F: "women" }, YEARS = [2005, 2010, 2015, 2019, 2021,
  2022, 2023, 2024, 2025];
const AGES = { "Y_GE15": "all", "Y15-64": "15-64", "Y15-19": "15-19", "Y20-24": "20-24", "Y25-29": "25-29", "Y30-34": "30-34", "Y35-39": "35-39",
  "Y40-44": "40-44", "Y45-49": "45-49",
  "Y50-54": "50-54", "Y55-59": "55-59", "Y60-64": "60-64", "Y65-69": "65-69", "Y70-74": "70-74", "Y_GE75": "75+" };

export async function selfEmployed() {
  const doc = "eurostat-lfs", [head, ...lines] = readFileSync(await file(doc), "utf8").trim().split("\n").map((line) => line.split("\t"));
  const years = head.slice(1).map(Number), found = new Map();
  for (const [key, ...cells] of lines) {
    const [, , sex, age, status] = key.split(",");
    if (!KINDS[status] || !AGES[age] || (status !== "SELF" && sex !== "T")) continue;
    for (const year of YEARS) {
      const [, number, flag = ""] = /^([\d.]+|:) ?(\w*)/.exec(cells[years.indexOf(year)].trim());
      if (number === ":") continue; // too few people asked
      const note = [flag.includes("b") && "break in the series", flag.includes("u") && "few people asked, uncertain"].filter(Boolean).join("; ");
      add(doc, "self_employed", `${AGES[age]}/${SEX[sex]}/${KINDS[status]}`, year, Number(number) * 1000, `lfsa_egaps ${status}`, note);
      found.set(`${AGES[age]}/${SEX[sex]}/${KINDS[status]}/${year}`, Number(number));
    }
  }
  const official = { 2015: undefined, 2022: [3582, 2381, 1201], 2024: [3545, 2379, 1165], 2025: [3489, 2319, 1170] };
  for (const [year, values] of Object.entries(official)) values?.forEach((v, i) => expect(`self-employed ${year} against Bundestag paper 21/6666`,
    found.get(`all/${["both", "men", "women"][i]}/all/${year}`), v, 0.6));
  for (const year of YEARS) expect(`men and women ${year}`, found.get(`all/men/all/${year}`) + found.get(`all/women/all/${year}`),
    found.get(`all/both/all/${year}`), 0.3);
}
