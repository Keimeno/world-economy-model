// The scenario file keeps its promises: at most five scenarios, every figure with a source, every gap explained, no odds. node --test paths/ai
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

interface Figure { low: number | null; middle: number | null; high: number | null; how: string; from: string; note?: string }
interface Block { group: string; place: string; study: string | null; until: string; beyond: string; values: Record<string, Figure>; empty: Record<string, string> }
interface Study { url: string; note: string; year: number; peer_reviewed: boolean; interest: string; assumes: string[]; leaves_out: string[] }
interface File {
  measures: Record<string, { unit: string; about: string }>; how: Record<string, string>; studies: Record<string, Study>;
  scenarios: { id: string; name: string; blocks: Block[] }[]; beside: { say: string; from: string; note: string }[];
}

const root = join(import.meta.dirname, "../..");
const text = readFileSync(join(import.meta.dirname, "scenarios.json"), "utf8");
const file = JSON.parse(text) as File;
const blocks = file.scenarios.flatMap((scenario) => scenario.blocks.map((block) => ({ ...block, name: `${scenario.id}, ${block.place}` })));
/** What every block has to say something about, with a figure or with the reason why there is none. */
const ALWAYS = ["extra_growth", "work_done_by_machines", "people_at_work", "pay", "labour_share"];
const GROUPS = ["germany_or_europe", "rich_countries", "poorer_countries"];

test("at most five scenarios, each for Europe, rich and poorer countries", () => {
  assert.ok(file.scenarios.length <= 5);
  for (const { id, blocks: own } of file.scenarios) assert.deepEqual([...new Set(own.map((block) => block.group))], GROUPS, id);
});

test("a measure has a figure or a reason, never both and never neither", () => {
  for (const { name, values, empty } of blocks) {
    for (const measure of ALWAYS) assert.ok(measure in values !== measure in empty, `${name}: ${measure}`);
    for (const reason of Object.values(empty)) assert.ok(reason.length > 5, name);
  }
});

test("figures are in order, have a known measure and a source", () => {
  for (const { name, study, values } of blocks) {
    for (const [measure, figure] of Object.entries(values)) {
      const given = [figure.low, figure.middle, figure.high].filter((value) => value !== null);
      assert.ok(given.length > 0 && given.every(Number.isFinite), `${name}: ${measure} is empty`);
      assert.deepEqual(given, given.toSorted((a, b) => a - b), `${name}: ${measure} is out of order`);
      assert.ok(measure in file.measures && figure.how in file.how && figure.from.length > 5, `${name}: ${measure}`);
      assert.ok(study, `${name} has figures and no study`);
    }
  }
});

test("only the first scenario is zero by definition", () => {
  for (const { id, blocks: own } of file.scenarios) {
    const all = own.flatMap((block) => Object.values(block.values));
    assert.equal(all.some((figure) => figure.how === "by definition"), id === "nothing-new", id);
  }
});

test("studies are used, say what they assume and have a research note", () => {
  const used = new Set(blocks.map((block) => block.study));
  for (const [id, study] of Object.entries(file.studies)) {
    assert.ok(used.has(id), `${id} is not used`);
    assert.ok(study.assumes.length > 0 && study.leaves_out.length > 0 && study.url.startsWith("https://"), id);
    assert.ok(existsSync(join(root, study.note)), study.note);
  }
  for (const { study, name } of blocks) assert.ok(study === null || study in file.studies, name);
  for (const { note } of file.beside) assert.ok(existsSync(join(root, note)), note);
});

test("no odds anywhere", () => assert.doesNotMatch(text, /"(probability|odds|weight|chance)"/));
