# Engine, first sketch

A small working example of the structure in [PLAN.md](../PLAN.md): two blocks, eight questions, five tests.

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

Limits: `german-taxes` covers employees without children under the law of 2024 and has no benefits. In `ai-2030` the dials are
drawn independently between the published modest and extreme values, so its range shows how much the dials matter; it is not a
forecast. The tax code is imported from the neighbouring Zenarios repository; a shared package would be cleaner.
