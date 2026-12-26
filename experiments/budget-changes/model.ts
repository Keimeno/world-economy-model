// Budget changes and growth: what would have been expected, the five versions, the ranges and the score (RULES.md). No file is read here.
export type Group = "rich" | "latin";
export type Part = "learn" | "choose" | "locked";
export type Country = { readonly code: string; readonly group: Group; readonly part: Part };
/** Sizes in % of GDP. A minus sign means that the budget was loosened. */
export type Case = { readonly country: string; readonly year: number; readonly taxes: number; readonly spending: number; readonly total: number };
/** Growth in % by country and year. */
export type Growth = ReadonlyMap<string, ReadonlyMap<number, number>>;
/** 1: growth in the year of the measure. 2: growth over that year and the next together. */
export type Years = 1 | 2;
export const OUTCOMES: readonly Years[] = [1, 2];
export const VERSIONS = [1, 2, 3, 4, 5] as const;
export type Version = (typeof VERSIONS)[number];
export const VERSION_NAMES: Readonly<Record<Version, string>> = {
  1: "same effect everywhere", 2: "taxes and spending apart", 3: "after a weak year and otherwise", 4: "rich countries and Latin America apart",
  5: "as 3, halfway to 1",
};
/** Years in which the list of cases is complete (RULES.md, additions, point 4). Nothing is known before and after. */
export const LISTED: Readonly<Record<Group, readonly [number, number]>> = { rich: [1978, 2019], latin: [1989, 2016] };
const OUTSIDE_EUROPE = new Set(["AU", "CA", "JP", "US"]);

export type Row = {
  readonly country: string; readonly group: Group; readonly part: Part; readonly year: number; readonly years: Years;
  /** What came, in %. Growth of two years is compounded. */
  readonly actual: number;
  /** 1, growth of the year before, average of the ten years before, gap of the other countries. */
  readonly inputs: readonly number[];
  /** 0 and no kind if there was no measure. */
  readonly size: number; readonly kind: "taxes" | "spending" | "none";
  readonly weak: boolean;
  /** Any year of the outcome lies in 2010 to 2013 and the country is in Europe. */
  readonly famous: boolean;
};

const EFFECTS = ["common", "taxes", "spending", "weak", "normal", "rich", "latin"] as const;
export type EffectName = (typeof EFFECTS)[number];
export type Learned = { readonly expected: readonly number[]; readonly effects: Readonly<Record<EffectName, number>> };

export const mean = (values: readonly number[]): number => values.reduce((sum, value) => sum + value, 0) / values.length;
const spread = (values: readonly number[]): number => {
  const middle = mean(values);
  return Math.sqrt(values.reduce((sum, value) => sum + (value - middle) ** 2, 0) / (values.length - 1));
};
const from = (first: number, last: number): number[] => Array.from({ length: last - first + 1 }, (_, i) => first + i);

const growthOf = (growth: Growth, country: string, year: number): number => {
  const value = growth.get(country)?.get(year);
  if (value === undefined || !Number.isFinite(value)) throw new Error(`no growth for ${country} ${year}`);
  return value;
};
const tenBefore = (growth: Growth, country: string, year: number): number[] => from(year - 10, year - 1).map((y) => growthOf(growth, country, y));

/**
 * All years of the countries of one part that count: those with a measure and those without any. For two years: a case is a year with a measure, its size
 * that of both years together; "without a measure" means none in either year. Left out is a year whose next one lies beyond the list, and one without a
 * measure if the next one has one.
 */
export function rowsOf(part: Part, years: Years, countries: readonly Country[], cases: readonly Case[], growth: Growth): Row[] {
  const known = new Map(cases.map((one) => [`${one.country} ${one.year}`, one]));
  return countries.filter((country) => country.part === part).flatMap(({ code, group }) => {
    const [first, last] = LISTED[group];
    // Never a locked country, also when a locked one is scored (additions, point 6).
    const others = countries.filter((other) => other.group === group && other.part !== "locked" && other.code !== code).map((other) => other.code);
    return from(first, last - years + 1).flatMap((year): Row[] => {
      const now = known.get(`${code} ${year}`), next = years === 2 ? known.get(`${code} ${year + 1}`) : undefined;
      if (!now && next) return [];
      const measures = [now, next].filter((one) => one !== undefined);
      const sum = (key: "taxes" | "spending" | "total") => measures.reduce((all, one) => all + one[key], 0);
      const before = growthOf(growth, code, year - 1), ten = tenBefore(growth, code, year), average = mean(ten);
      const gap = mean(others.map((other) => growthOf(growth, other, year) - mean(tenBefore(growth, other, year))));
      const path = from(year, year + years - 1);
      return [{
        country: code, group, part, year, years, size: sum("total"), weak: before < average - spread(ten), inputs: [1, before, average, gap],
        actual: 100 * (path.reduce((level, y) => level * (1 + growthOf(growth, code, y) / 100), 1) - 1),
        kind: now ? (Math.abs(sum("taxes")) >= Math.abs(sum("spending")) - 1e-9 ? "taxes" : "spending") : "none",
        famous: group === "rich" && !OUTSIDE_EUROPE.has(code) && path.some((y) => y >= 2010 && y <= 2013),
      }];
    });
  });
}

/** Least squares: solves the normal equations by elimination with the largest pivot. */
export function leastSquares(inputs: readonly (readonly number[])[], outcome: readonly number[]): number[] {
  const width = inputs[0]?.length ?? 0;
  if (inputs.length !== outcome.length || inputs.length < width || width === 0) throw new Error("too few rows, or not one outcome per row");
  const table = from(0, width - 1).map((i) => [...from(0, width - 1).map((j) => inputs.reduce((sum, row) => sum + row[i]! * row[j]!, 0)),
    inputs.reduce((sum, row, n) => sum + row[i]! * outcome[n]!, 0)]);
  for (let column = 0; column < width; column += 1) {
    const best = from(column, width - 1).reduce((a, b) => (Math.abs(table[b]![column]!) > Math.abs(table[a]![column]!) ? b : a));
    [table[column], table[best]] = [table[best]!, table[column]!];
    const pivot = table[column]!;
    if (Math.abs(pivot[column]!) < 1e-9) throw new Error("the inputs do not vary, or one follows from the others");
    for (const row of table) {
      if (row === pivot) continue;
      const share = row[column]! / pivot[column]!;
      for (let k = column; k <= width; k += 1) row[k]! -= share * pivot[k]!;
    }
  }
  return table.map((row, i) => row[width]! / row[i]!);
}

const isCase = (row: Row): boolean => row.kind !== "none";
export const casesIn = (rows: readonly Row[]): Row[] => rows.filter(isCase);

/** "No effect", learned on the years without a measure. */
export const expect = (learned: Learned, row: Row): number => row.inputs.reduce((sum, input, i) => sum + input * learned.expected[i]!, 0);

/** Loss or gain of growth per 1% of GDP: a line through zero, by least squares, through what is left over after "no effect". */
export function learn(rows: readonly Row[]): Learned {
  const quiet = rows.filter((row) => !isCase(row)), cases = casesIn(rows);
  const expected = leastSquares(quiet.map((row) => row.inputs), quiet.map((row) => row.actual));
  const none = Object.fromEntries(EFFECTS.map((name) => [name, 0])) as Record<EffectName, number>;
  const slope = (belongs: (row: Row) => boolean): number => {
    const some = cases.filter(belongs), left = some.map((row) => row.actual - expect({ expected, effects: none }, row));
    return leastSquares(some.map((row) => [row.size]), left)[0]!;
  };
  return { expected, effects: {
    common: slope(() => true), taxes: slope((row) => row.kind === "taxes"), spending: slope((row) => row.kind === "spending"),
    weak: slope((row) => row.weak), normal: slope((row) => !row.weak), rich: slope((row) => row.group === "rich"), latin: slope((row) => row.group === "latin"),
  } };
}

/** Effect per 1% of GDP that a version gives to a case. Version 0 is "no effect". */
export function effectOn({ effects }: Learned, version: Version | 0, { kind, weak, group }: Row): number {
  if (version === 0) return 0;
  if (version === 1) return effects.common;
  if (version === 2) return kind === "taxes" ? effects.taxes : effects.spending;
  if (version === 3) return weak ? effects.weak : effects.normal;
  if (version === 4) return effects[group];
  return ((weak ? effects.weak : effects.normal) + effects.common) / 2;
}
export const forecast = (learned: Learned, version: Version | 0, row: Row): number => expect(learned, row) + effectOn(learned, version, row) * row.size;

/** Within a year all cases count the same, and every year counts once (additions, point 12). */
export const overYears = (rows: readonly Row[], value: (row: Row) => number): number =>
  mean([...Map.groupBy(rows, (row) => row.year).values()].map((year) => mean(year.map(value))));

export type ByYears<T> = Readonly<Record<Years, T>>;
export const byYears = <T>(of: (years: Years) => T): ByYears<T> => ({ 1: of(1), 2: of(2) });
export const miss = (learned: Learned, version: Version | 0, cases: readonly Row[]): number =>
  overYears(cases, (row) => Math.abs(row.actual - forecast(learned, version, row)));

/** Average miss of a version divided by that of a rival, both outcomes counting the same. Below 1 is closer. */
export const score = (learned: ByYears<Learned>, version: Version, rival: Version | 0, cases: ByYears<readonly Row[]>): number =>
  mean(OUTCOMES.map((years) => miss(learned[years], version, cases[years]) / miss(learned[years], rival, cases[years])));

/**
 * Standard errors by leaving out one year after the other and working everything out again (jackknife). With `block` 4, four neighbouring years go together:
 * this allows for misses that last, and for outcomes over two years that overlap.
 */
export function errors(rows: readonly Row[], figures: (rows: readonly Row[]) => readonly number[], block = 1): number[] {
  const blockOf = (row: Row) => Math.floor(row.year / block);
  const without = [...new Set(rows.map(blockOf))].map((left) => figures(rows.filter((row) => blockOf(row) !== left)));
  return without[0]!.map((_, i) => {
    const values = without.map((all) => all[i]!), middle = mean(values);
    return Math.sqrt(((values.length - 1) / values.length) * values.reduce((sum, value) => sum + (value - middle) ** 2, 0));
  });
}
const split = (rows: readonly Row[]): ByYears<readonly Row[]> => byYears((years) => rows.filter((row) => row.years === years));

export type Compared = { readonly score: number; readonly error: number; readonly errorInBlocks: number };
export function compare(learned: ByYears<Learned>, version: Version, rival: Version | 0, cases: ByYears<readonly Row[]>): Compared {
  const all = [...cases[1], ...cases[2]], figure = (rows: readonly Row[]) => [score(learned, version, rival, split(rows))];
  return { score: score(learned, version, rival, cases), error: errors(all, figure)[0]!, errorInBlocks: errors(all, figure, 4)[0]! };
}

/** Point below which this share of the values lies, straight between neighbours. */
export function pointAt(values: readonly number[], share: number): number {
  const sorted = values.toSorted((a, b) => a - b), place = share * (sorted.length - 1), low = Math.floor(place);
  return sorted[low]! + (place - low) * (sorted[Math.ceil(place)]! - sorted[low]!);
}
/** What has to be added to a forecast for its 80% range: the 10% and 90% points of outcome minus forecast in the learning cases. */
export type Width = readonly [low: number, high: number];
export function widthOf(learned: Learned, version: Version | 0, cases: readonly Row[]): Width {
  const left = cases.map((row) => row.actual - forecast(learned, version, row));
  return [pointAt(left, 0.1), pointAt(left, 0.9)];
}
export const inside = (learned: Learned, version: Version | 0, [low, high]: Width, row: Row): boolean => {
  const middle = forecast(learned, version, row);
  return row.actual >= middle + low && row.actual <= middle + high;
};
/** Share of the cases inside their range, every case counting once. */
export const holds = (learned: Learned, version: Version | 0, width: Width, cases: readonly Row[]): number =>
  mean(cases.map((row) => (inside(learned, version, width, row) ? 1 : 0)));

/** Everything the locked part needs. Nothing is learned after it was written down. */
export type Frozen = {
  readonly version: Version; readonly learned: ByYears<Learned>; readonly widths: Readonly<Record<Version, ByYears<Width>>>;
};
/** Learns on the learning countries and takes the version with the smallest miss in the choosing ones. */
export function choose(learning: ByYears<readonly Row[]>, choosing: ByYears<readonly Row[]>): Frozen {
  const learned = byYears((years) => learn(learning[years])), cases = byYears((years) => casesIn(learning[years]));
  const chosen = byYears((years) => casesIn(choosing[years]));
  const widths = Object.fromEntries(VERSIONS.map((version) => [version, byYears((years) => widthOf(learned[years], version, cases[years]))]));
  const version = VERSIONS.toSorted((a, b) => score(learned, a, 0, chosen) - score(learned, b, 0, chosen))[0]!;
  return { version, learned, widths: widths as Frozen["widths"] };
}

export type Verdict = {
  readonly passed: boolean; readonly why: string; readonly rivals: readonly (Compared & { readonly rival: 0 | 1; readonly verdict: string })[];
  readonly holds: ByYears<number>;
};
/** README.md, points 4 to 6: closer than every rival by at least one standard error, and ranges that hold in 70 to 90% of the cases, for each outcome. */
export function judge({ version, learned, widths }: Frozen, cases: ByYears<readonly Row[]>): Verdict {
  const rivals = ([0, 1] as const).filter((rival) => rival !== version).map((rival) => {
    const compared = compare(learned, version, rival, cases), gain = 1 - compared.score;
    return { rival, ...compared, verdict: gain <= 0 ? "not closer" : gain < compared.error ? "closer, but within chance" : "closer" };
  });
  const held = byYears((years) => holds(learned[years], version, widths[version][years], cases[years]));
  const rangesHold = OUTCOMES.every((years) => held[years] >= 0.7 && held[years] <= 0.9);
  const against = rivals.map(({ rival, verdict }) =>
    `${verdict === "not closer" ? verdict : "closer"} than ${rival === 0 ? '"no effect"' : "version 1"}`
    + (verdict.endsWith("chance") ? ", but within chance" : ""));
  return { passed: rangesHold && rivals.every(({ verdict }) => verdict === "closer"), rivals, holds: held,
    why: [...against, `ranges ${rangesHold ? "hold" : "do not hold"}`].join("; ") };
}
