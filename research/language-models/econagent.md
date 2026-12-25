---
id: econagent
title: EconAgent lets 100 households played by a language model run a toy economy; it looks plausible but was never checked against real data
topic: language-models
questions: [build, scale, language-models]
level: [household, country]
places: [world]
kind: model
result: With GPT-3.5 deciding work and spending for 100 households over 20 years, unemployment stayed between 2% and 12% and inflation within 5% after year three, at about 30 dollars and two hours per run.
meaning: Do not take textbook patterns as proof that agents behave like people; test every household rule against survey data before it enters the engine.
trust: C
trust_why: Published at a main conference with open code, but the only tests are two textbook patterns, one of which follows from the accounting.
read: part
source: Li, Gao, Li, Li and Liao, EconAgent - Large Language Model-Empowered Agents for Simulating Macroeconomic Activities, ACL 2024, arXiv 2310.10436
year: 2024
url: https://arxiv.org/abs/2310.10436
checked: 2026-12-25
tags: [agents, simulation, households, phillips-curve, cost]
scope: Closed toy economy with work, spending, income tax and a central bank rule
detail: 100 households, monthly steps, 20 years
open: yes
language: Python
licence: unknown
tested: Only against two textbook patterns; no comparison with the data of a real country
---

## What they did

Each month a language model reads a household's job, income, savings, taxes and the state of the economy and decides how
willing it is to work and how much to spend. Once a quarter it reflects on the past months. Prices, wages, tax and
interest follow fixed formulas. The results are compared with two sets of hand-written rules and one trained agent.

## What they found

- The hand-written rules gave wild swings, with inflation at times above 20%; the trained agent ended at 46%
  unemployment.
- Only the language model showed both patterns the authors looked for: higher unemployment with lower wage growth
  (correlation -0.62) and rising unemployment with falling output (-0.92).
- Without the monthly information or the quarterly reflection the economy became too calm or started with 15% inflation.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| cost of one run | 30 | US dollars |  |  | world | 2024 | 100 households, 240 months, GPT-3.5 |
| time of one run | 2 | hours |  |  | world | 2024 | 24,000 household-months |
| link between unemployment and wage growth in the simulation | -0.619 | correlation |  |  | world | 2024 |  |

## Limits

The second pattern (unemployment and output) is built into the bookkeeping, and the first can be copied by a
twelve-number rule: see `cheap-copies-of-agents`. A [check of 2026](https://aclanthology.org/2026.findings-acl.1799/)
compared such decisions with the answers of real people in the New York Fed's consumer survey (24 waves). The path of
planned spending matched with a correlation of 0.36 for GPT-3.5 and 0.84 for GPT-5, but within income groups both moved
the wrong way (-0.21 and -0.23), and they gave nearly the same answer for everyone. A map of causes backed by published papers, placed in the prompt,
raised GPT-3.5 to 0.86.
