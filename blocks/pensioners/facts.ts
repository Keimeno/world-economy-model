// The files of data/facts/de-pensioners/ as lookups. Takes their text, reads no files itself.
export type Sex = "men" | "women";
export type Kind = "disability" | "old" | "widowed";
type Paid = { readonly count: number; /** All of them together, a month. */ readonly euros: number };
export type StockRow = { readonly year: number; readonly place: string; readonly sex: Sex; readonly age: number } & Readonly<Record<Kind, Paid>>;

/** From year to year with one way of counting. */
type Stretch = { readonly from: number; readonly to: number; readonly count: (year: number) => number };

export type Facts = {
  /** Pensions by single age (the age reached in the year) on 1 July. */
  readonly stock: readonly StockRow[];
  readonly series: (figure: string, sex: string, year: number) => number | undefined;
  /** The newest complete set of figures up to a year. */
  readonly near: (year: number, read: (year: number) => readonly (number | undefined)[]) => readonly number[] | undefined;
  /** Euros a month per point: value of 1 July for West and East, average of the year for Germany (DE). */
  readonly pensionValue: (year: number, place: string) => number;
  /** Number of pensions over about `years` years up to `knownUntil`. The yearly series where it is new enough, else the tables by age. */
  readonly stretch: (kind: "disability" | "widowed", sex: Sex, knownUntil: number, years: number) => Stretch;
};

export type FactFiles = { readonly stock: string; readonly series: string; readonly values: string };

/** `eastShare`: the East's share of all points, for the average pension value of Germany before there was one for all. */
export function readFacts(files: FactFiles, eastShare: number): Facts {
  const stock = lines(files.stock).map(([date, place, sex, age, ...cells]): StockRow => {
    const paid = (i: number): Paid => ({ count: Number(cells[i]), euros: Number(cells[i]) * Number(cells[i + 1]) });
    return { year: Number(date!.slice(0, 4)), place: place!, sex: sex as Sex, age: Number(age), disability: paid(0), old: paid(2), widowed: paid(4) };
  });
  const named = new Map(lines(files.series).filter((c) => c[2] === "DE" && c[4] === "").map((c) => [`${c[1]} ${c[3]} ${c[5]}`, Number(c[6])]));
  const values = new Map(lines(files.values).map(([date, place, value]) => [`${date!.slice(0, 4)} ${place}`, Number(value)]));

  const series: Facts["series"] = (figure, sex, year) => named.get(`${figure} ${sex} ${year}`);
  const ofJuly = (year: number, place: string) => {
    const value = values.get(`${year} ${place}`) ?? values.get(`${year} DE`);
    if (value === undefined) throw new Error(`no pension value of 1 July ${year} for ${place}`);
    return value;
  };
  const mixed = (year: number) => (1 - eastShare) * ofJuly(year, "DE-W") + eastShare * ofJuly(year, "DE-E");
  const pensionValue: Facts["pensionValue"] = (year, place) => (place === "DE" ? (mixed(year - 1) + mixed(year)) / 2 : ofJuly(year, place));

  const near: Facts["near"] = (year, read) => {
    for (let y = year; y >= 1992; y -= 1) {
      const found = read(y);
      if (found.every((n) => n !== undefined)) return found as readonly number[];
    }
    return undefined;
  };

  const stretch: Facts["stretch"] = (kind, sex, knownUntil, years) => {
    const [figure, who] = kind === "disability" ? ["stock_disability", sex] : [sex === "men" ? "stock_widowers" : "stock_widows", "all"];
    const inTables = (year: number) => stock.filter((row) => row.year === year && row.sex === sex).reduce((all, row) => all + row[kind].count, 0) || undefined;
    const inSeries = (year: number) => series(figure!, who!, year);
    const read = inSeries(knownUntil) === undefined && stock.some((row) => row.year <= knownUntil) ? inTables : inSeries;
    const known = Array.from({ length: knownUntil - 1991 }, (_, i) => 1992 + i).filter((year) => read(year) !== undefined), to = known.at(-1)!;
    const from = known.findLast((year) => year <= to - years) ?? known[0]!;
    return { from, to, count: (year) => read(year)! };
  };
  return { stock, series, near, pensionValue, stretch };
}

const lines = (text: string): string[][] => text.trim().split("\n").slice(1).map((line) => line.split(","));
