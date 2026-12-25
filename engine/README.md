# Engine, first sketch

A small working example of questions as data: two blocks, eight questions, five tests. Step 0 of the [plan](../PLAN.md) replaces it.

```bash
node engine/run.mjs engine/questions/de-2025-fdp.json
node engine/run.mjs engine/questions/ai-2030.json
node --test engine/test.mjs
```

| Where | What | Changes when |
| --- | --- | --- |
| `run.mjs` | checks a question, draws uncertain values, runs the blocks, reports middle, range and what matters most | almost never |
| `modules/` | one block per mechanism. It names its levers with unit and limits, its outcomes, and has one function `run` | a mechanism is added or corrected |
| `questions/` | one data file per question | every day |
| `known/` and `test.mjs` | published results the engine has to match | a new case is added |

Limits: `german-taxes` covers employees without children under the law of 2024 and has no benefits. The tax code is imported from the
neighbouring Zenarios repository, so that part does not run without it.

**Known faults, to be fixed in step 0**

- **Ranges are too narrow.** Uncertain values are drawn separately, and low and high are hard limits. `ai-2030` gives 2.6 to 12.6% more output; if the values move
  together it is 1.5 to 33% ([check](../backtests/design-checks/linked_draws.mjs)). Do not quote its ranges.
- **Impossible tax brackets pass the check.** With the top rate beginning before the zone below it, take-home pay comes out about 7,700 euros too high, or as no number at all
  ([check](../backtests/design-checks/paired_runs.mjs)).
- **No pairs.** Each block compares with its own starting point, and the order of the changes slightly moves the result.
- **Versions.** A question is tied to the exact version of the engine, so a new version would refuse all old questions.
