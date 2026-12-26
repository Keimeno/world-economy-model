// Made-up countries with an effect that is known, to test the program: it has to find the effect, and must find none where there is none.
import { noise } from "../../packages/runner/index.ts";
import { type Case, type Country, type Group, type Growth, LISTED, mean, type Part } from "./model.ts";

export type World = {
  readonly seed: number;
  /** Change of growth in points for 1% of GDP, in the year of the measure. */
  readonly effect: (one: Case, afterWeakYear: boolean) => number;
  /** Ups and downs that a whole group shares, and those of one country: standard deviations in points. */
  readonly shared: Readonly<Record<Group, number>>; readonly own: Readonly<Record<Group, number>>;
};
const MEMORY = 0.4; // share of an odd year that stays in the next

const COUNTRIES: Readonly<Record<Group, Readonly<Record<Part, number>>>> = {
  rich: { learn: 9, choose: 4, locked: 4 }, latin: { learn: 7, choose: 4, locked: 3 },
};
export const madeUpCountries: readonly Country[] = (["rich", "latin"] as const).flatMap((group) =>
  (["learn", "choose", "locked"] as const).flatMap((part) =>
    Array.from({ length: COUNTRIES[group][part] }, (_, i): Country => ({ code: `${group} ${part} ${i}`, group, part }))));

/** Every third year or so has a measure of about 1% of GDP. */
export const madeUpCases = (seed: number): Case[] => madeUpCountries.flatMap(({ code, group }) => {
  const [first, last] = LISTED[group];
  return Array.from({ length: last - first + 1 }, (_, i) => first + i).flatMap((year): Case[] => {
    const draw = (name: string) => noise(seed, 0, `${code} ${year} ${name}`);
    if (draw("measure") < 0.4) return [];
    const total = Math.abs(draw("size")) * 1.25, taxes = total * Math.min(1, Math.abs(draw("taxes")) * 0.75);
    return [{ country: code, year, total, taxes, spending: total - taxes }];
  });
});

/** Growth from 1968 to 2023. A year is weak if growth was below the country's middle by more than one standard deviation. */
export function madeUpGrowth(countries: readonly Country[], cases: readonly Case[], { seed, effect, shared, own }: World): Growth {
  const known = new Map(cases.map((one) => [`${one.country} ${one.year}`, one])), of = (name: string) => noise(seed, 1, name);
  return new Map(countries.map(({ code, group }) => {
    const middle = 3 + of(`${code} middle`), spread = Math.hypot(shared[group], own[group]), path = new Map<number, number>();
    let together = 0, alone = 0, before = middle;
    for (let year = 1960; year <= 2023; year += 1) {
      together = MEMORY * together + Math.sqrt(1 - MEMORY ** 2) * shared[group] * of(`${group} ${year}`);
      alone = MEMORY * alone + Math.sqrt(1 - MEMORY ** 2) * own[group] * of(`${code} ${year}`);
      const measure = known.get(`${code} ${year}`);
      before = middle + together + alone + (measure ? effect(measure, before < middle - spread) * measure.total : 0);
      if (year >= 1968) path.set(year, before);
    }
    return [code, path] as const;
  }));
}

/** How far growth of a group moves together, and each country on its own, roughly: for made-up growth that is about as restless as the real one. */
export function restlessness(countries: readonly Country[], growth: Growth): { shared: Record<Group, number>; own: Record<Group, number> } {
  const deviation = (values: readonly number[]) => Math.sqrt(mean(values.map((value) => (value - mean(values)) ** 2)));
  const of = (group: Group) => {
    const paths = countries.filter((country) => country.group === group).map(({ code }) => [...growth.get(code)!.values()]);
    const apart = paths.map((path) => path.map((value) => value - mean(path))), together = apart[0]!.map((_, year) => mean(apart.map((path) => path[year]!)));
    return { shared: deviation(together), own: deviation(apart.flatMap((path) => path.map((value, year) => value - together[year]!))) };
  };
  const rich = of("rich"), latin = of("latin");
  return { shared: { rich: rich.shared, latin: latin.shared }, own: { rich: rich.own, latin: latin.own } };
}
