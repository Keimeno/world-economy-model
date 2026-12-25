import assert from "node:assert/strict";
import { test } from "node:test";
import { earliestAge } from "./early-ages.ts";
import { lawKnownOn } from "./law.ts";

test("early pensions at 60 end with the birth year 1951", () => {
  const ages = (sex: "men" | "women", born: number) => earliestAge(sex, born, () => 67 * 12) / 12;
  assert.deepEqual([ages("women", 1940), ages("women", 1951), ages("women", 1952), ages("men", 1945), ages("men", 1949)], [60, 60, 63, 60, 63]);
});

test("until the law of 2007, people born from 1950 on could expect a pension at 62", () => {
  const ages = (sex: "men" | "women", born: number) => earliestAge(sex, born, () => 65 * 12);
  // Appendix 21 as in Bundestag paper 13/8011, page 28: from 62 years and 11 months for January 1948 down to 62 for November 1949.
  assert.deepEqual([ages("men", 1948), ages("men", 1949), ages("men", 1950), ages("men", 1960)], [750.5, 746.5, 744, 744]);
  assert.deepEqual([ages("women", 1951), ages("women", 1952)], [720, 744]);
  assert.deepEqual(["2006-12-31", "2007-12-31"].map((day) => lawKnownOn(day).earliestAge("men", 1960)), [744, 756]);
});
