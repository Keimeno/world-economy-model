---
id: memorization-problem
title: Language models remember past economic data, so backtests inside their training period prove nothing
topic: language-models
questions: [accuracy, language-models]
level: [country, firm]
places: [US]
kind: critique
result: GPT-4o was right on whether US growth topped 2.5% in 96% of quarters before its training cutoff and 40% after it; told to ignore everything after 2010, it was still right in 98% of the quarters from 2011 on.
meaning: No backtest may ask a language model for a number or a judgement about a period it was trained on, whatever the prompt says; hiding names and dates does not repair it.
trust: A
trust_why: The Federal Reserve Board, the San Francisco Fed and the Bank of Russia found the same with other models and tests.
read: part
source: Lopez-Lira, Tang and Zhu, The Memorization Problem - Can We Trust LLMs' Economic Forecasts?, arXiv 2504.14765 version 2
year: 2025
url: https://arxiv.org/abs/2504.14765v2
checked: 2026-12-25
tags: [memory, lookahead, backtest, gdp, inflation, unemployment]
---

## What they did

They asked GPT-4o for the exact past values of US growth, inflation, unemployment, interest rates, share indexes and
single shares, before and after its training cutoff (October 2023). Then they tried the usual repairs: ordering the
model to forget, and removing names, dates and numbers from texts. A proof shows why a good forecast for a known past
cannot be told from recall.

## What they found

- Recall of rates is almost perfect before the cutoff and gone after it (table).
- An order to ignore later years works only on the surface. With the order in one place the model stayed 98% right. With
  the order given twice it refused 38 of 51 quarters, and nobody can tell obedience from play-acting.
- With names, dates and numbers removed, it still recognised Apple, Meta and Microsoft from every earnings call.
- Not affected: tasks whose right answer does not depend on what came later, such as copying a figure out of a text.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| average error, GDP growth, before the training cutoff | 0.15 | percentage points |  |  | US | 1990-2023 | GPT-4o asked without any data, 134 quarters |
| average error, GDP growth, after the training cutoff | 0.95 | percentage points |  |  | US | 2023-10 to 2025-02 | only 6 quarters |
| average error, inflation, before the training cutoff | 0.04 | percentage points |  |  | US | 1990-2023 | after it 0.38 |
| average error, unemployment, before the training cutoff | 0.03 | percentage points |  |  | US | 1990-2023 | after it 0.26 |
| right on growth above or below 2.5%, before the cutoff | 96.27 | % |  |  | US | 1990-2023 | after it 40 |
| right on the same question when told to ignore everything after 2010 | 98 | % |  |  | US | 2011-2023 | order in the system prompt only |
| large companies recognised in texts without names, dates and numbers | 65.77 | % |  |  | US | 2006-2023 | small companies 30.9 |

## Limits

There are few observations after the cutoff. We read the first 60 of 99 pages. Others agree: a [Bank of Russia
test](https://arxiv.org/abs/2601.07992) changed only the date in the prompt, and all three open models changed their
forecasts (largest p = 0.008). A [test of cutoff orders](https://arxiv.org/abs/2510.02340) found that they block about
82.5% of directly asked facts but only 19.2% of facts linked by cause. On the other side, one stock-market study finds
the effect small there: see `models-with-a-real-cutoff`.
