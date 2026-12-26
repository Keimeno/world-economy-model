// Second try, open part: twelve versions on Europe up to 2014, and the choice by the written number.   node replays/work/others-open.ts
import { average } from "../../packages/runner/index.ts";
import { casesOf, europe, IN_USE, nameOf, VERSIONS, type Case } from "./others.ts";
import { DECIDING, OPEN_UNTIL } from "./versions.ts";

export const missOf = (cases: readonly Case[], version: number): number =>
  average(cases.map((c) => Math.abs(c.said[version]! / c.came - 1)), cases.map((c) => c.start + c.ahead));
export const STAYS = VERSIONS.length;
export const at = (cases: readonly Case[], ahead: number): Case[] => cases.filter((c) => c.ahead === ahead);
export const scoreOf = (cases: readonly Case[], version: number): number =>
  DECIDING.reduce((sum, ahead) => sum + missOf(at(cases, ahead), version) / missOf(at(cases, ahead), STAYS), 0) / DECIDING.length;
export const openCases = (horizons: readonly number[] = DECIDING): Case[] => casesOf(europe(OPEN_UNTIL), { from: 1983, to: OPEN_UNTIL }, horizons);
export const choose = (cases: readonly Case[]): number => {
  const scores = VERSIONS.map((_, version) => scoreOf(cases, version));
  return scores.indexOf(Math.min(...scores));
};

if (import.meta.main) {
  const cases = openCases(), percent = (x: number) => (100 * x).toFixed(2);
  console.log("cases after 5 and 10 years:", ...DECIDING.map((ahead) => at(cases, ahead).length));
  console.log("stays:", ...DECIDING.map((ahead) => percent(missOf(at(cases, ahead), STAYS))));
  VERSIONS.map((version, i) => ({ name: nameOf(version), i, score: scoreOf(cases, i) })).sort((a, b) => a.score - b.score).forEach(({ name, i, score }) =>
    console.log(score.toFixed(4), ...DECIDING.map((ahead) => percent(missOf(at(cases, ahead), i))), name, i === IN_USE ? "(in use)" : ""));
  console.log("choice:", nameOf(VERSIONS[choose(cases)]!));
}
