---
id: econcausal-signs
title: Models know the usual direction of economic effects but hardly ever recognise "no effect" or a direction that flips with the setting
topic: language-models
questions: [accuracy, build, language-models]
level: [world]
places: [world]
kind: backtest
result: On published findings from top economics and finance journals the best model named the direction in 88% of cases, but models recognised only 9.5% of the findings of no effect and 41% of those where the setting turns the direction around.
meaning: Never let a model supply even the direction of an effect when no study covers that lever and country; mark it as unknown, and store null results as results.
trust: B
trust_why: Large, open and drawn from top journals, but the labels were made by models and experts checked only 206 of them.
read: part
source: Lee, Yun, Cha, Park, Park and Kim, EconCausal - A Context-Aware Causal Reasoning Benchmark for Large Language Models in Social Science, arXiv 2510.07231 version 3
year: 2026
url: https://arxiv.org/html/2510.07231v3
checked: 2026-12-25
tags: [effect-size, null-results, transfer, benchmark, reading]
---

## What they did

From 2,595 papers (NBER working papers later published in eight top journals) they took 10,490 findings of the form
"this change moves that outcome up, down, not at all, or it depends", each with its country, period and method. Models
then had to name the direction for 1,887 findings, for 284 where a similar finding in another setting was shown first,
and for 852 where the example shown was wrong.

## What they found

- With the full setting given, the best model reached 88.4% in economics and 86.8% in finance; closed models averaged
  78% and 77%.
- Shown a finding from one setting and asked about another, closed models were right in 74% of all cases but in only 41%
  of those where the direction differs.
- One wrong example in the prompt pushed closed models down to 37%.
- They nearly always commit to a direction: rises were named correctly in 71.6%, falls in 55.5%, no effect in 9.5% and
  mixed effects in 19.2% of cases.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| direction right, best model, economics | 88.4 | % |  |  | world | 1991-2025 | Gemini 3 Flash; average of closed models 78.1 |
| direction right when the setting flips it | 41.3 | % |  |  | world | 1991-2025 | average of closed models; open models 31.8 |
| direction right after one wrong example | 37.0 | % |  |  | world | 1991-2025 | average of closed models |
| findings of no effect recognised | 9.5 | % |  |  | world | 1991-2025 | average of all models |

## Limits

The papers are public, so the 88% may be partly memory. A model (GPT-5 mini) made the labels; experts agreed with the
filter in 74% of 206 cases. The test asks for direction only, not for size.
