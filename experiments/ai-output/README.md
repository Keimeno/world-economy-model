# AI and output: a sketch

It asks how far AI could move output, pay and labour's share by 2030, with the [rebuilt model](../../prototypes/ai-dials/README.md) of Korinek and others (2026) and the assumptions of their
three scenarios. It is a **sketch from before the rules of [experiments](../README.md)**: no rules fixed first, never tested on the past, no path for the calculators.

**Its ranges are too narrow. Do not quote them.** Every value is drawn on its own, and low and high are hard limits: output 2.6 to 12.6% higher. If the values move together it is 1.5 to 33%
([check](../../backtests/design-checks/linked_draws.mjs)).

`node experiments/ai-output/run.mjs` prints the answer to `ai-2030.json`; `node --test experiments/ai-output/run.test.mjs` compares the model with the three published scenarios.
