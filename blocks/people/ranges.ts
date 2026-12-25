// One forecast with its uncertainty: the middle, any other way it can go, and an 80% range for whatever is counted in it.
import { peopleIn, type History } from "./history.ts";
import { learn, pathAt, SETTINGS, type Position, type Settings } from "./learn.ts";
import { project } from "./project.ts";
import type { People } from "./types.ts";

/** Low and high are the 10% and 90% points. */
export type Range = { readonly low: number; readonly middle: number; readonly high: number };
/** Anything that can be counted in a population, for example everybody from 65 on: `(people, i) => sum(people.men[i]!, 65) + sum(people.women[i]!, 65)`. */
export type Count = (people: People, yearsAhead: number) => number;

export type Forecast = {
  /** 1 January of the starting year, as counted, to that of the last year. */
  readonly middle: People;
  /** Another way it can go, for draws: 0 = middle, 1 = the 90% point, so a draw is a standard normal number divided by 1.28. */
  readonly at: (position: Position) => People;
  /** `apart`: longevity, births and migration surprise independently. `together`: all three are low or all three are high. */
  readonly range: (count: Count, yearsAhead: number) => { readonly apart: Range; readonly together: Range };
};

const ALONE: readonly Position[] = (["longevity", "births", "migration"] as const).flatMap((driver) => [{ [driver]: -1 }, { [driver]: 1 }]);
const TOGETHER: readonly Position[] = [-1, 1].map((z) => ({ longevity: z, births: z, migration: z }));

/** Uses nothing after 1 January of `start`. */
export function projectWithRanges(history: History, start: number, to: number, settings: Settings = SETTINGS): Forecast {
  const outlook = learn(history, start, settings), now = peopleIn(history, start);
  const at = (position: Position) => project(now, pathAt(outlook, position), to);
  const middle = at({}), alone = ALONE.map(at), together = TOGETHER.map(at);
  const range: Forecast["range"] = (count, yearsAhead) => {
    const m = count(middle, yearsAhead), away = (people: People) => Math.log(count(people, yearsAhead) / m);
    const steps = alone.map(away), ends = together.map(away);
    return {
      // Effects of independent surprises add up as squares. Which end of a driver raises the count depends on what is counted.
      apart: { low: m * Math.exp(-inSquares(steps.filter((x) => x < 0))), middle: m, high: m * Math.exp(inSquares(steps.filter((x) => x > 0))) },
      together: { low: m * Math.exp(Math.min(0, ...ends)), middle: m, high: m * Math.exp(Math.max(0, ...ends)) },
    };
  };
  return { middle, at, range };
}

const inSquares = (list: readonly number[]): number => Math.hypot(...list);
