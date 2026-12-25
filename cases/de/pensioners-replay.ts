// Puts the forecast of pensioners back to past years, next to what came and to a simple rule. The test next to it scores it and keeps the tables in
// blocks/pensioners/README.md true.
import { sum } from "../../blocks/people/history.ts";
import { projectWithRanges } from "../../blocks/people/ranges.ts";
import type { People } from "../../blocks/people/types.ts";
import { points, yearAverage, type AgesInLaw, type Position } from "../../blocks/pensioners/points.ts";
import { lawAt, profileAt, realPeople, type World } from "./pensioners.ts";
import { SETTINGS, type Settings } from "./profile.ts";

export type Case = {
  readonly start: number;
  readonly ahead: number;
  /** Growth of the volume from the start, 1 = none. */
  readonly came: number;
  readonly own: number;
  /** Points per person aged 65 and older stay as they are, same people. */
  readonly simple: number;
  readonly at: (position: Position) => number;
};

export type View = { readonly people: "forecast" | "real"; readonly laws: "known then" | "all" };

/**
 * All cases of one starting year, seen from its end: laws and people of that year are known, spending and pensions only of the year before. With
 * `laws: "all"` the retirement ages of 2007 and the extra volume of later laws are handed in, the latter to the simple rule too.
 */
export function casesOf(world: World, start: number, ahead: readonly number[], view: View, settings: Settings = SETTINGS): Case[] {
  const to = start + Math.max(...ahead) + 1, { history, official } = world;
  const people = view.people === "real" ? realPeople(history, start, to) : projectWithRanges(history, start, to).middle;
  const law = view.laws === "all" ? lawAt(world, Math.max(start, 2007), Infinity) : lawAt(world, start), profile = profileAt(world, start - 1, settings);
  const run = (position: Position) => points(people, profile, law, start, position), middle = run({});
  const simple = simpleRule(people, law);
  return ahead.filter((h) => official.has(start + h)).map((h) => ({
    start, ahead: h, own: middle[h]!, simple: simple[h]!,
    came: official.get(start + h)! / official.get(start)!,
    at: (position: Position) => run(position)[h]!,
  }));
}

export function simpleRule(people: People, law: AgesInLaw): number[] {
  let byLaw = 1;
  const old = Array.from({ length: people.men.length - 1 }, (_, i) => {
    const persons = yearAverage(people, people.from + i);
    if (i > 0) byLaw *= 1 + law.extraVolume(people.from + i);
    return byLaw * (sum(persons.men, 65) + sum(persons.women, 65));
  });
  return old.map((n) => n / old[0]!);
}
