import assert from "node:assert/strict";
import { test } from "node:test";
import { bySex } from "./history.ts";
import { laterExits, withMore } from "./later.ts";
import type { Shares } from "./rates.ts";

const shares: Shares = bySex(() => Float64Array.from({ length: 101 }, (_, age) => (age < 15 || age >= 75 ? 0 : age < 60 ? 0.8 : 0.8 - 0.05 * (age - 59))));
const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-9, `${a} is not ${b}`);
const months = (n: number) => bySex(() => () => n);

test("a year later: every age from 60 on works as the age before did, younger ones stay", () => {
  const later = laterExits(shares, 2040, months(12));
  for (let age = 60; age < 75; age += 1) near(later.men[age]!, shares.men[age - 1]!);
  near(later.men[59]!, 0.8);
  near(later.men[75]!, 0);
});

test("half a year lies half way, no months change nothing, and earlier is the opposite", () => {
  near(laterExits(shares, 2040, months(6)).men[65]!, (shares.men[64]! + shares.men[65]!) / 2);
  assert.deepEqual(laterExits(shares, 2040, months(0)), shares);
  near(laterExits(shares, 2040, months(-12)).women[65]!, shares.women[66]!);
});

test("only the birth years concerned move, and an age comes from two of them", () => {
  const one = laterExits(shares, 2040, bySex(() => (born) => (born === 1975 ? 12 : 0)));
  near(one.men[65]!, (shares.men[64]! + shares.men[65]!) / 2);
  near(one.men[64]!, (shares.men[63]! + shares.men[64]!) / 2);
  near(one.men[63]!, shares.men[63]!);
});

test("more people at work: added at these ages alone, and never more than all", () => {
  const more = withMore(shares, [{ fromAge: 60, toAge: 66, points: 0.05 }, { fromAge: 66, toAge: 66, points: 0.01 }]);
  near(more.men[60]!, shares.men[60]! + 0.05);
  near(more.men[66]!, shares.men[66]! + 0.06);
  near(more.men[67]!, shares.men[67]!);
  assert.ok(withMore(shares, [{ fromAge: 15, toAge: 74, points: 0.9 }]).men[30]! < 1);
  assert.equal(withMore(shares, [{ fromAge: 60, toAge: 66, points: 0 }]), shares);
});
