---
id: price-of-thought
title: The price of a given level of model ability has fallen about thirteenfold a year
topic: language-models
questions: [build, ai, language-models]
level: [world]
places: [world]
kind: estimate
result: Since 2023 the cheapest price for reaching a fixed score on hard test questions has dropped by about 47% per quarter, or 13 times a year.
meaning: Do not design around today's call prices; keep the language model behind one replaceable interface, log the cost of every answer, and spend the saving on repeated runs and checks.
trust: B
trust_why: Research institute with an open method and five kinds of test, but it gives no error ranges and calls the figures rough.
read: full
source: Emberson and Roodman, The Plunging Price of Thought, Epoch AI, 22 September 2026
year: 2026
url: https://epoch.ai/publications/the-plunging-price-of-thought
checked: 2026-12-25
tags: [cost, speed, inference, prices]
---

## What they did

For five sets of hard questions (school mathematics contests, research mathematics, science, chess and unseen puzzle
games) they worked out the lowest cost at which any model on the market reaches a given score, and followed it over
time.

## What they found

- The fall is steepest just after a score is first reached: 66% per quarter. Two years later it is 32% per quarter.
- By field: 39% to 43% per quarter for puzzles, 50% to 52% for mathematics.
- Example: 75% on a science test cost about 0.30 dollars per question in January 2025 and 0.0004 some 18 months later.
- Other studies named in the report find between 5 and 10 times a year, and an earlier one by the institute 9 to 900
  times.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| fall in the price of a fixed level of ability | 47 | % per quarter | 42.9 | 58.0 | world | 2023-2026 | low and high from other ways of averaging |
| same, as a yearly factor | 13 | times per year | 5 | 900 | world | 2023-2026 | low and high from other studies |

## Limits

Test questions are not real work, and models may be trained for the tests. Users who stay with the newest and largest
model do not see this fall. What published simulation systems paid is in `ifpri-model-assistant`, `econagent`,
`cheap-copies-of-agents`, `agenttorch-archetypes` and `policybench-taxes`.
