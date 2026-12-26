// node --test tools/data.test.mjs      The rules for reading official tables, on small invented tables. Needs no download.
import { test } from "node:test";
import assert from "node:assert/strict";
import { READERS, jumps } from "./data.mjs";
const table = (cols, years, ...rows) => [`${cols}\\TIME_PERIOD\t${years.join(" \t")} `, ...rows.map(([k, ...v]) => `${k}\t${v.join(" \t")} `)].join("\n");
const read = (text, r) => [...READERS["eurostat-tsv"](text, { id: "test", ...r })];

test("reads values, flags and holes", () => {
  const out = read(table("freq,indic,geo", [2000, 2001, 2002], ["A,JAN,DE", "10", ": ", "12 p"]), { measures: [{ name: "population", where: { indic: "JAN" } }] });
  assert.deepEqual(out.map((x) => [x.year, x.value, x.flag]), [[2000, 10, ""], [2002, 12, "p"]]);
});
test("takes only the rows asked for, and keeps age and sex as detail", () => {
  const out = read(table("freq,age,sex,geo", [2000], ["A,Y1,M,DE", "1"], ["A,Y1,T,DE", "2"], ["A,TOTAL,M,DE", "3"]), { measures: [{ name: "people", where: { sex: ["M", "F"], age: "!TOTAL,UNK" }, split: ["age", "sex"] }] });
  assert.deepEqual(out.map((x) => [x.detail, x.value]), [["Y1 M", 1]]);
});
test("West Germany alone is never taken for Germany", () => {
  const out = read(table("freq,indic,geo", [1990, 1991, 2005], ["A,JAN,DE", "62", "79", "82"], ["A,JAN,DE_TOT", "79", "79", ":"]), { better_code: { DE: { code: "DE_TOT", plain_from: 1991 } }, measures: [{ name: "population", where: { indic: "JAN" } }] });
  assert.ok(out.every((x) => x.code === "DE"));
  assert.deepEqual(out.filter((x) => x.year === 1990).map((x) => x.value), [79]);
  assert.deepEqual(out.filter((x) => x.weak).map((x) => x.year), [1991, 2005]);
});
test("a column that is not in the table is an error, not an empty result", () => {
  assert.throws(() => read(table("freq,indic,geo", [2000], ["A,JAN,DE", "1"]), { measures: [{ name: "x", where: { unit: "NR" } }] }), /no column "unit"/);
});
test("finds the year in which two series were joined, and leaves steady growth alone", () => {
  const steady = new Map(Array.from({ length: 12 }, (_, i) => [1960 + i, 100 * 1.01 ** i])), joined = new Map([...steady].map(([y, v]) => [y, y >= 1966 ? v * 1.03 : v]));
  assert.deepEqual(jumps(steady), []);
  assert.deepEqual(jumps(joined).map((x) => x.year), [1966]);
});
