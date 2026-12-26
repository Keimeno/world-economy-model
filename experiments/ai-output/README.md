# AI and output: a sketch

It asks how far AI could move output, pay and labour's share by 2030, with the [rebuilt model](../../prototypes/ai-dials/README.md) of Korinek and others (2026) and the assumptions of their
three scenarios. It is a **sketch from before the rules of [experiments](../README.md)**: no rules fixed first, never tested on the past, no path for the calculators.

| By 2030, in % | Middle | 80% range, drawn separately | 80% range, moving together |
| --- | --- | --- | --- |
| Output against a world without AI | +6.4 | -0.9 to +17.4 | +1.5 to +32.7 |
| Pay against a world without AI | +2.5 | +0.1 to +7.4 | +0.6 to +9.3 |
| Labour's share of income | 56.7 | 52.4 to 59.1 | 45.3 to 59.4 |

Low and high of every assumption count as the 10% and 90% points, as everywhere in this project. The second range assumes that a strong AI is strong in every respect at once (`themes` in `ai-2030.json`).

**Do not quote the older range of 2.6 to 12.6%** in [PLAN.md](../../PLAN.md) and [DECISIONS.md](../../DECISIONS.md) as an answer. There low and high were hard limits and every value was drawn on its own, which is too narrow
([check](../../backtests/design-checks/linked_draws.mjs)). `answer()` in `run.mjs` still calculates it, so that the quoted number can be checked.

`node experiments/ai-output/run.mjs` prints the answer to `ai-2030.json`; `node --test experiments/ai-output/run.test.mjs` compares the model with the three published scenarios.
