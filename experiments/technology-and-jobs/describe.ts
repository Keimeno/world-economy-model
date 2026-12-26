// What happened to IT and office professions so far: tables out of ai-description.csv. Description only, nothing is tested.
// Written and run after the locked runs, because the file holds locked countries too.
//   node experiments/technology-and-jobs/describe.ts      writes results/it-and-office.md
import { readFileSync, writeFileSync } from "node:fs";

const here = import.meta.dirname, figures = new Map<string, { value: number; flag: string }>();
for (const line of readFileSync(`${here}/ai-description.csv`, "utf8").trim().split("\n").slice(1)) {
  // Names of groups may hold commas and stand in quotation marks.
  const cells = [...line.matchAll(/("[^"]*"|[^,]*)(?:,|$)/g)].map((found) => found[1]!.replaceAll("\"", ""));
  const [country, period, measure, group, age, value, , flag, source] = cells;
  if (value !== "") figures.set([source, country, measure, group, age, period].join("|"), { value: Number(value), flag: flag! });
}
type Series = Readonly<Record<"name" | "source" | "country" | "measure" | "group" | "age", string>>;
function get({ source, country, measure, group, age }: Series, period: string) {
  const found = figures.get([source, country, measure, group, age, period].join("|"));
  if (!found) throw new Error(`no figure: ${source} ${country} ${measure} ${group} ${age} ${period}`);
  return found;
}
const row = (...cells: readonly string[]) => `| ${cells.join(" | ")} |`;
const thousands = (value: number) => Math.round(value).toLocaleString("en-GB");
const yearly = (from: number, to: number, years: number) => {
  const rate = 100 * ((to / from) ** (1 / years) - 1);
  return `${rate < 0 ? "" : "+"}${rate.toFixed(1)}%`;
};

/** Levels in thousands and growth a year between neighbouring dates. A break inside the time covered stops the program, unless it is said to be known. */
function table(series: readonly Series[], dates: readonly string[], apart: number): string[] {
  return [row("Group", ...dates, ...dates.slice(1).map((date, i) => `${dates[i]!} to ${date}, a year`)),
    row(...Array.from({ length: 2 * dates.length }, () => "---")),
    ...series.map((one) => {
      const found = dates.map((date) => get(one, date));
      if (found.slice(1).some(({ flag }) => flag.includes("b"))) throw new Error(`break in ${one.name}`);
      const values = found.map(({ value }) => value);
      return row(one.name, ...values.map(thousands), ...values.slice(1).map((value, i) => yearly(values[i]!, value, apart)));
    })];
}
const people = (source: string, country: string, group: string, age: string, name = group): Series =>
  ({ source, country, measure: "people at work", group, age, name });
const PROFESSIONS = ["all", "IT professionals", "IT technicians", "clerks", "general office clerks", "customer service clerks", "business professionals"];
const professions = (country: string) => PROFESSIONS.map((group) => people("eurostat/lfsa_egai2d", country, group, "Y_GE15"));
const itByAge = (country: string) => [people("eurostat/isoc_sks_itspa", country, "IT specialists", "Y15-34", "IT specialists aged 15 to 34"),
  people("eurostat/isoc_sks_itspa", country, "IT specialists", "Y35-74", "IT specialists aged 35 to 74")];
const young = (country: string) => ["all", "clerks", "professionals"].map((group) =>
  people("eurostat/lfsa_egaisedm", country, group, "Y15-29", `${group}, aged 15 to 29`));
const YEARS = ["2021", "2023", "2025"];

const AGES = [["Y_GE15", "all ages"], ["Y15-24", "aged 15 to 24"]] as const;
const quarterly = ["all", "clerks", "professionals", "technicians"].flatMap((group) => AGES.map(([age, words]) =>
  people("eurostat/lfsq_egais", "EU27_2020", group, age, `${group}, ${words}`)));
const census = ["all", "software developers", "computer programmers", "web developers", "computer support specialists", "computer systems analysts",
  "customer service representatives", "office clerks, general"].map((group): Series =>
  ({ source: "census/acs1/B24114", country: "US", measure: "people at work, large census survey", group, age: "Y_GE16", name: group }));
const firms = [["CES0000000001", "all outside farms"], ["CES6054150001", "industry: computer systems design and related services"],
  ["CES5051800001", "industry: computing infrastructure, data processing, web hosting"]].map(([id, group]): Series =>
  ({ source: `bls/${id}`, country: "US", measure: "jobs in firms", group: group!, age: "", name: group!.replace("industry: ", "") }));

/** Online advertisements: years are not comparable (breaks), so only the share of a profession in all advertisements of the same year is shown. */
function shares(country: string): string[] {
  const years = ["2019", "2021", "2022", "2023", "2024", "2025"];
  const groups = ["software developers and analysts", "client information clerks", "keyboard clerks", "administration professionals", "finance professionals"];
  const series = { source: "eurostat/jvs_a_isco3_r1", country, measure: "online job advertisements", age: "" };
  const of = (group: string, year: string) => get({ ...series, group, name: group }, year).value;
  return [row("Share of all online job advertisements", ...years), row("---", ...years.map(() => "---")),
    ...groups.map((group) => row(group, ...years.map((year) => `${((100 * of(group, year)) / of("all", year)).toFixed(2)}%`)))];
}

writeFileSync(`${here}/results/it-and-office.md`, ["# IT and office professions so far", "",
  "Description only: nobody can tell from it what AI did. Written by `describe.ts` from `ai-description.csv`, sources in",
  "[SOURCES-ai.md](../SOURCES-ai.md). In thousands, growth in percent a year. Eurostat's survey of households was changed in 2021, older years are left out.",
  "",
  "## European Union", "", ...table([...professions("EU27_2020"), ...itByAge("EU27_2020"), ...young("EU27_2020")], YEARS, 2), "",
  "## Germany", "", ...table([...professions("DE"), ...itByAge("DE"), ...young("DE")], YEARS, 2), "",
  "## European Union, third quarters", "", ...table(quarterly, ["2023-Q3", "2024-Q3", "2025-Q3", "2026-Q3"], 1), "",
  "## United States, large census survey", "", "Survey figures move by chance, small professions most.", "", ...table(census, YEARS, 2), "",
  "## United States, jobs in firms, each November", "", "November 2026 is provisional.", "",
  ...table(firms, ["2020-11", "2022-11", "2024-11", "2026-11"], 2), "",
  "## Online job advertisements, European Union", "",
  "\"Under development\" at Eurostat, with breaks in 2024 and 2025. Levels cannot be compared, shares only with care.", "",
  ...shares("EU27_2020"), "", "## Online job advertisements, Germany", "", "Break in 2025.", "", ...shares("DE"), ""].join("\n"));
