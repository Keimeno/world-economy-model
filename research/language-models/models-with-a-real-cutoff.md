---
id: models-with-a-real-cutoff
title: Models trained only on text up to a given year do not know the future, but they are small
topic: language-models
questions: [accuracy, build, language-models]
level: [world, firm]
places: [US]
kind: method
result: Of 76 checks on events after their cutoff year, the year-stamped models got none right, against 72 to 74 of 80 for events before it; in a stock-news test they did as well as the much larger Llama 3.1.
meaning: If a backtest needs a model to read old documents, use a year-stamped model of this kind and accept that it is weaker; for everything else run the backtest without a model.
trust: B
trust_why: Open models and direct leak tests; the economic evidence is one news archive and one task.
read: part
source: He, Lv, Manela and Wu, Chronologically Consistent Large Language Models, arXiv 2502.21206 version 3
year: 2025
url: https://arxiv.org/html/2502.21206v3
checked: 2026-12-25
tags: [memory, lookahead, remedy, open-models, stocks]
---

## What they did

They trained two families of models on dated text only: a first model with text up to 1999, then one more per year to
2024. The larger family has 1.55 billion parameters, tiny by today's standards. Then they checked for leaks and used
each year's model to turn that day's headlines into a share-trading rule (2008 to mid-2023).

## What they found

- Leak checks: events such as Enron, Brexit or Covid were never named before they happened (0 of 76). Future US
  presidents were named in 1 and 4 of 78 checks, mostly by repeating a known name.
- Trading rule: gain per unit of risk 4.80 and 4.92 for the dated models and 4.90 for Llama 3.1, which had seen the
  whole period. The difference is not significant, so the authors call the memory effect in this task modest.
- The price: language ability stops improving because dated text runs out, and larger tests of everyday reasoning go
  badly (37% against 48% for a model of 2019).

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| events after the cutoff year named correctly | 0 | of 76 checks |  |  | US | 1999-2024 | both model families |
| events before the cutoff year named correctly | 74 | of 80 checks |  |  | US | 1999-2024 | larger family; 72 for the other |
| gain per unit of risk (Sharpe ratio), dated model | 4.92 | ratio |  |  | US | 2008-2023 | larger family |
| gain per unit of risk (Sharpe ratio), Llama 3.1 | 4.90 | ratio |  |  | US | 2008-2023 | trained on text from the whole period |
| size of the larger dated model | 1.55 | billion parameters |  |  | world | 2025 |  |

## Limits

No significant difference is not proof of no memory. Dates of old texts can be wrong: talkie, a larger model (13 billion
parameters) built in 2026 from text before 1931, still knew some of what happened later, as its [makers
report](https://gwern.net/doc/www/talkie-lm.com/56091cbdd11336740f015dac32ddc530f455e9d9.html). The result on memory
clashes with `memorization-problem`; reading a headline for tone needs less knowledge of the outcome than naming next
year's inflation.
