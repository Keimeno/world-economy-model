# Engine, question runner

A working example of questions as data: two blocks, eight questions, tests. Uses `packages/runner` for keyed, order-invariant draws, separate and linked 80% ranges, and rank-based sensitivity.

```bash
node engine/run.mjs engine/questions/de-2025-fdp.json
node engine/run.mjs engine/questions/ai-2030.json
node --test engine/test.mjs
```

| Where | What | Changes when |
| --- | --- | --- |
| `run.mjs` | checks a question (including cross-lever block rules), draws uncertain values separately and together, runs the blocks, reports middle, both 80% ranges and ranks | almost never |
| `modules/` | one block per mechanism. It names its levers with unit and limits, optional `validate`, its outcomes, and has one function `run` | a mechanism is added or corrected |
| `questions/` | one data file per question | every day |
| `known/` and `test.mjs` | published results the engine has to match | a new case is added |

Limits: `german-taxes` wraps `rules/de/tax/` for employees without children under the law of 2024 and has no benefits yet (step 3 of the [plan](../PLAN.md)). For paired policy-lever comparisons on German pensions, see [cases/de/reforms.ts](../cases/de/reforms.ts) and [views/PENSION-REFORMS.md](../views/PENSION-REFORMS.md).

**Fixed since the first sketch**

- **Both 80% ranges with tails.** `run.mjs` now draws with `packages/runner` (10% and 90% points with tails, separately and moving together via `themes`), and ranks what matters most with Spearman rank correlation.
- **Impossible tax brackets refused.** `german-taxes` exports `validate`, so `check()` rejects contradictory brackets before running.
- **Order invariance.** Keyed Threefry-2x32 draws and duplicate-lever checks ensure the order of `changes` does not affect the result.
- **Engine versions.** Supports both `0.1` and `0.2` question files instead of rejecting older formats on a minor bump.
