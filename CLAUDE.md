# World Economy Model (working title)

- Start with `PLAN.md`, `QUESTIONS.md` and `EXPERIMENTS.md`, then `research/WHAT-IT-MEANS.md`. Search notes with `node tools/find.mjs <words>`; do not read whole
  topic folders.
- Effect sizes come from `research/effects.csv` with their range and trust grade, never from memory. If one is missing, add
  a note first (`research/HOW-TO-ADD.md`), then run `node tools/build-index.mjs`.
- `INDEX.md`, `_index.md`, `index.json` and the CSV files in `research/` are generated. Change the notes instead.
- Language models read and explain. No number in a result may come from one.
- Exact where law or bookkeeping decides, drawn from a range where people decide, a switch where nobody can know (`PLAN.md`,
  section 2).
- Every result is a difference with a range, and is compared with "no effect" and a simple rule.
- Backtests use only what was published at the time.
- All parties and governments are described the same way.
- `engine/`: a question is data in `questions/`, a mechanism is a block in `modules/`, the runner has no special cases. Run
  `node --test engine/test.mjs` after every change.
- `predictions/predictions.csv`: never change a row after the day it was made; only fill in `outcome`. New predictions get new
  rows, and their numbers come from tested rules, not from a language model.
