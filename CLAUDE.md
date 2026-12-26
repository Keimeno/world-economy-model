# World Economy Model (working title)

- Start with `PLAN.md`, `QUESTIONS.md` and `EXPERIMENTS.md`, then `research/WHAT-IT-MEANS.md`. Search notes with `node tools/find.mjs <words>`; do not read whole
  topic folders.
- Follow `STANDARDS.md`. Never overwrite a figure, a decision or a prediction: add a new entry with the reason. New decisions go to `DECISIONS.md` with their evidence.
- **The German pension calculator is built:** read `BUILD.md` (contract, layers, yearly loop) before touching `packages/`, `rules/`, `blocks/`, `cases/`, `replays/` or `views/`. `npm run check` has to pass
  before every commit. The locked replay in `replays/de-pensions/results/` is never run again and never changed. Rows in `predictions/de-pensions/predictions.csv` are only added to.
- **What is used up:** the locked parts of `replays/de-pensions`, `replays/work`, `replays/tax-laws`, `replays/programmes-2025` and of the three folders in `experiments/`. Do not run them again, do not choose by them. A new try needs new cases.
- **What is not passed has to be called that** wherever it is mentioned; the list stands in `EXPERIMENTS.md`.
- `data/raw/`, `data/model.db` and `experiments/*/data/` are not in git. No test may need them: run `npm ci` and `npm run check` in a fresh clone before a merge.
- Party programmes: rules and form in `questions/programmes/`, readings in `questions/programmes/readings/` (never changed), money and households through `cases/de/programmes.ts`, page `views/PROGRAMMES.md`.
- Several sessions work in this folder at once. Commit only your own files by name, and look up the next free number before writing a decision.
- Two calculators, one direction: rules and people are built now; the economy and the world are experiments that hand over yearly paths once they pass (`PLAN.md`, section 2).
- Zenarios is private and this repository is public. Never copy Zenarios code or data in here without asking the owner.
- Effect sizes come from the notes behind `research/effects.csv`, never from memory. That table is evidence; a calculation uses only a short checked list with ranges. If one is missing, add
  a note first (`research/HOW-TO-ADD.md`), then run `node tools/build-index.mjs`.
- `INDEX.md`, `_index.md`, `index.json` and the CSV files in `research/` are generated. Change the notes instead.
- Past decisions and events: `timeline/HOW-TO-ADD.md`, one file each, then `node tools/timeline.mjs build` and `node --test tools/timeline.test.mjs`.
  Nothing in an event file may tell how it turned out. Figures are never typed: `node tools/data.mjs`.
- Language models read and explain. They may prepare a reading of a vague text, a person decides it. No other number in a result may come from one.
- Exact where law or bookkeeping decides, drawn from a range where people decide, a switch where nobody can know (`PLAN.md`,
  section 3).
- Every result is a difference with a range, shown with values drawn separately and moving together, and is compared with "no effect" and a simple rule. Do not quote
  the older range (2.6 to 12.6%) of the sketch in `experiments/ai-output/`, it is too narrow.
- Backtests use only what was published at the time, or say that the figures were revised since.
- All parties and governments are described the same way.
- A question is data in `questions/<country>/` ([format](questions/README.md)), what it can move is one file each in `cases/<country>/levers/`. After a change of a calculator write its answers
  again: `node views/what-if.ts <question>`. Other pages: the script next to the page prints its tables.
- `predictions/predictions.csv`: never change a row after the day it was made; only fill in `outcome`. New predictions get new
  rows, and their numbers come from tested rules, not from a language model. The one exception is the contest in `predictions/log/`: there the AI answers too, in
  `answers-ai.csv` only, without having seen the other answers.
