// node --test predictions/log/log.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { check, join3, quantile, score, table } from "./log.mjs";

test("the score rewards being close, and a range that is narrow but holds", () => {
  const r = (low, middle, high) => score(10, { low, middle, high });
  assert.ok(r(9, 10, 11) < r(8, 9, 11)); // closer
  assert.ok(r(9, 10, 11) < r(0, 10, 20)); // same middle, needlessly wide
  assert.ok(r(8, 9, 10.5) < r(8, 9, 9.5)); // same middle, the narrower range misses
});
test("a very wide range cannot win by always being right", () => assert.ok(score(10, { low: -90, middle: 10, high: 110 }) > score(10, { low: 7, middle: 8, high: 9 })));
test("quantiles", () => assert.deepEqual([quantile([3, 1, 2], 0.5), quantile([0, 10], 0.1)], [2, 1]));
test("everybody is compared with the simple rule on the same settled questions", () => {
  const q = [{ id: "a", series: "inflation", ahead: "1 months", time: "2027-01" }, { id: "b", series: "inflation", ahead: "1 months", time: "2027-01" }, { id: "c", series: "inflation", ahead: "1 months", time: "2027-02" }];
  const all = q.flatMap(({ id }) => [{ question: id, by: "simple rule", low: 1, middle: 2, high: 3 }, { question: id, by: "AI", low: 2, middle: 3, high: 4 }]);
  const [g] = table(q, all, [{ question: "a", value: 3 }, { question: "b", value: 3 }]);
  assert.deepEqual([g.settled, g.times], [2, 1]); // two questions about the same month are one shock, and the open one does not count
  assert.ok(g.share.AI < 1 && g.share["simple rule"] === 1);
});
test("the AI's answer is the middle of its runs, and an incomplete run stops everything", () => {
  const run = (l, m, h) => [{ id: "a", low: `${l}`, middle: `${m}`, high: `${h}` }];
  const { rows, bad } = join3([run(1, 2, 3), run(2, 3, 9), run(0, 5, 6)], ["a"]);
  assert.deepEqual([rows[0].low, rows[0].middle, rows[0].high, bad.length], [1, 3, 6, 0]);
  assert.equal(join3([run(1, 2, 3), run(5, 3, 9), run(0, 5, 6)], ["a"]).bad.length, 1); // low above middle
  assert.equal(join3([run(1, 2, 3)], ["a", "b"]).bad.length, 1); // one question not answered
});
test("the log itself is in order", () => assert.deepEqual(check(), []));
