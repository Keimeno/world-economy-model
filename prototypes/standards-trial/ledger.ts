type Entry = { id: string; figure: string; value: number; published: string; recorded: string; kind: "new edition" | "our correction"; source?: string; reason?: string; replaces?: string };
const problem = (e: Entry, all: Entry[]): string | undefined => {
  const last = all.at(-1), old = all.find((x) => x.id === e.replaces);
  if (!e.source) return "no source";
  if (all.some((x) => x.id === e.id)) return "number already used";
  if (last && e.recorded < last.recorded) return "dated before the last entry";
  if (e.kind === "our correction") { if (!old) return "corrects nothing"; if (!e.reason) return "no reason"; if (old.published !== e.published || old.figure !== e.figure) return "another edition"; }
};
/** What the world knew on one day, from the records we held on another day. */
const known = (all: Entry[], figure: string, world: string, us: string) => { const held = all.filter((e) => e.recorded <= us);
  return held.filter((e) => e.figure === figure && e.published <= world && !held.some((c) => c.replaces === e.id)).sort((a, b) => a.published.localeCompare(b.published)).at(-1)?.value; };
const affected = (runs: { name: string; used: string[] }[], id: string) => runs.filter((r) => r.used.includes(id)).map((r) => r.name).join(" + ");
const book: Entry[] = [], write = (e: Entry) => { const p = problem(e, book); if (p) throw new Error(p); book.push(e); }, F = "rate 2025";
write({ id: "1", figure: F, value: 21.0, published: "2017-11-30", recorded: "2026-12-26", kind: "new edition", source: "report 2017" }); // typed wrongly
write({ id: "2", figure: F, value: 20.0, published: "2018-11-30", recorded: "2026-12-26", kind: "new edition", source: "report 2018" });
const fix: Entry = { id: "3", figure: F, value: 20.1, published: "2017-11-30", recorded: "2027-02-01", kind: "our correction", replaces: "1", reason: "typing error", source: "report 2017" };
const refused = (what: string, e: Partial<Entry>) => { const x = { ...fix, ...e } as Entry; if (e.source === undefined && "source" in e) delete x.source; if ("reason" in e && !e.reason) delete x.reason; console.log(problem(x, book) ? "refused " : "PASSED! ", what); };
refused("entry without a source", { source: undefined }); refused("correction without a reason", { reason: undefined }); refused("correction of an entry that does not exist", { replaces: "77" });
refused("entry dated back", { recorded: "2020-01-01" }); refused("number used twice", { id: "2" }); refused("correction that is really a new edition", { published: "2019-11-30" });
write(fix);
const is = (what: string, got: unknown, want: unknown) => console.log(got === want ? "right   " : "WRONG!  ", what, "->", got);
is("replay standing at the end of 2017, run today", known(book, F, "2017-12-31", "2027-03-01"), 20.1);
is("our run of January 2027 repeated, mistake included", known(book, F, "2017-12-31", "2027-01-15"), 21.0);
is("replay standing at the end of 2018", known(book, F, "2018-12-31", "2027-03-01"), 20.0);
is("replay standing in 2016", known(book, F, "2016-12-31", "2027-03-01"), undefined);
is("what has to run again after the correction", affected([{ name: "replay 2017", used: ["1"] }, { name: "replay 2018", used: ["2"] }, { name: "prediction 2028", used: ["1", "2"] }], "1"), "replay 2017 + prediction 2028");
