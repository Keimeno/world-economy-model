// Least squares with standard errors that allow cases of one group to hang together.
export type Fit = { readonly effects: readonly number[]; readonly errors: (groups: readonly string[]) => number[] };

/** Learns outcome = sum of effect times column. Columns of ones are given like any other. */
export function leastSquares(rows: readonly (readonly number[])[], outcome: readonly number[]): Fit {
  const p = rows[0]!.length, n = rows.length;
  if (n <= p || outcome.length !== n) throw new Error(`${n} cases, ${outcome.length} outcomes for ${p} effects`);
  if (![...rows.flat(), ...outcome].every(Number.isFinite)) throw new Error("a case holds something that is not a number");
  const scale = Array.from({ length: p }, (_, j) => Math.sqrt(rows.reduce((s, r) => s + r[j]! ** 2, 0) / n));
  if (scale.some((s) => s === 0)) throw new Error("a column is empty");
  const x = rows.map((r) => r.map((v, j) => v / scale[j]!));
  const square = scale.map((_, i) => scale.map((_, j) => x.reduce((s, r) => s + r[i]! * r[j]!, 0)));
  const inverse = invert(square);
  const scaled = times(inverse, scale.map((_, j) => x.reduce((s, r, i) => s + r[j]! * outcome[i]!, 0)));
  const effects = scaled.map((b, j) => b / scale[j]!);
  /**
   * Leaves out one group at a time and sees how much the effects move. The usual sandwich formula came out too small for exposures with a long tail:
   * without any effect 10 of 60 made-up worlds lay beyond two standard errors.
   */
  const errors = (groups: readonly string[]): number[] => {
    const names = [...new Set(groups)], g = names.length;
    const without = names.map((name) => {
      const stays = rows.map((_, i) => i).filter((i) => groups[i] !== name);
      return leastSquares(stays.map((i) => rows[i]!), stays.map((i) => outcome[i]!)).effects;
    });
    return effects.map((b, j) => Math.sqrt(((g - 1) / g) * without.reduce((s, w) => s + (w[j]! - b) ** 2, 0)));
  };
  return { effects, errors };
}

export const dot = (a: readonly number[], b: readonly number[]): number => a.reduce((s, v, i) => s + v * b[i]!, 0);
const times = (m: readonly (readonly number[])[], v: readonly number[]): number[] => m.map((row) => dot(row, v));

/** Gauss and Jordan, always with the largest number as the pivot. */
function invert(m: readonly (readonly number[])[]): number[][] {
  const n = m.length, a = m.map((row, i) => [...row, ...row.map((_, j) => (i === j ? 1 : 0))]);
  for (let c = 0; c < n; c += 1) {
    let best = c;
    for (let r = c + 1; r < n; r += 1) if (Math.abs(a[r]![c]!) > Math.abs(a[best]![c]!)) best = r;
    [a[c], a[best]] = [a[best]!, a[c]!];
    const pivot = a[c]![c]!;
    if (Math.abs(pivot) < 1e-9 * n) throw new Error("two columns say the same, so their effects cannot be told apart");
    a[c] = a[c]!.map((v) => v / pivot);
    for (let r = 0; r < n; r += 1) if (r !== c) { const f = a[r]![c]!; a[r] = a[r]!.map((v, j) => v - f * a[c]![j]!); }
  }
  return a.map((row) => row.slice(n));
}
