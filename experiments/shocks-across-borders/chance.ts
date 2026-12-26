// How often the whole procedure passes by luck, and how large an effect has to be to pass (DETAILS.md, 14).
import { rangeOf, noise } from "../../packages/runner/index.ts";
import { choose, forecast, mean, score, shocksOf, type Case } from "./model.ts";

type Input = Omit<Case, "miss">;
/** Share of made-up worlds that pass. `planted` is what an average exposure takes from growth; two exposures share it. */
export function chance(open: readonly Case[], parts: { learn: readonly Input[]; choose: readonly Input[]; locked: readonly Input[] }, planted: number,
  worlds: number) {
  const all = [...parts.learn.map((c) => ({ ...c, part: "learn" })), ...parts.choose.map((c) => ({ ...c, part: "choose" })),
    ...parts.locked.map((c) => ({ ...c, part: "locked" }))];
  const shocks = shocksOf(open).map((name) => {
    const own = all.filter((c) => c.shock === name), learning = own.filter((c) => c.part === "learn");
    const cut = own[0]!.exposure.map((_, j) => rangeOf(learning.map((c) => c.exposure[j]!)).high);
    const average = cut.map((k, j) => mean(learning.map((c) => Math.min(c.exposure[j]!, k))));
    const size = (c: Input) => mean(c.exposure.map((x, j) => Math.min(x, cut[j]!) / average[j]!));
    return { name, own, size, misses: open.filter((c) => c.shock === name).map((c) => c.miss) };
  });
  let passed = 0, closer = 0;
  for (let world = 0; world < worlds; world += 1) {
    const made = shocks.flatMap(({ name, own, size, misses }) => {
      const order = misses.map((m, i) => ({ m, at: noise(20261226, world, `${name} ${i}`) })).sort((a, b) => a.at - b.at);
      const places = own.map((c) => ({ c, at: noise(20261226, world, `${name} ${c.place}`) })).sort((a, b) => a.at - b.at);
      return places.map(({ c }, i) => ({ ...c, miss: order[i % order.length]!.m - planted * size(c) }));
    });
    const [learning, choosing, locked] = ["learn", "choose", "locked"].map((p) => made.filter((c) => c.part === p));
    const version = choose(learning!, choosing!), { verdict } = score(forecast(version, learning!), forecast("rival", learning!), locked!);
    if (verdict === "passed") passed += 1;
    if (verdict !== "not closer") closer += 1;
  }
  return { planted, worlds, passed: passed / worlds, closer: closer / worlds };
}
