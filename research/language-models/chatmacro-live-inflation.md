---
id: chatmacro-live-inflation
title: ChatGPT looked good at US inflation in a simulated past and poor in a live test
topic: language-models
questions: [accuracy, language-models]
level: [country]
places: [US]
kind: backtest
result: Its squared error for the current month's inflation was 2.2 times that of the Cleveland Fed's model in the simulated past before its training cutoff, 12.8 times in the year after the cutoff and 7.3 times in the live test.
meaning: Judge a language model forecast only on runs that were logged before the outcome, and start that log on the first day of the project.
trust: B
trust_why: Fed researchers, 13 months of hourly live forecasts and a strong yardstick; one older model without any data in the prompt.
read: full
source: Alam, Boyle, Li and Sekhposyan, ChatMacro - Evaluating Inflation Forecasts of Generative AI, Federal Reserve Bank of San Francisco Working Paper 2026-04
year: 2026
url: https://www.frbsf.org/wp-content/uploads/wp2026-04.pdf
checked: 2026-12-25
tags: [inflation, live-test, nowcast, memory, backtest]
---

## What they did

They asked GPT-4 Turbo every hour from 13 May 2024 to 30 June 2025 for US consumer price inflation in the current month
and the next twelve. The same prompt was then run for every day from 2019 to April 2024, with the order not to use later
information. That is how most published tests of such models work. Yardstick: the Cleveland Fed's daily estimate.

## What they found

- Before the likely training cutoff (April 2023) the model followed the inflation wave closely. Afterwards it missed the
  direction of change in 54% to 67% of months, against 8% to 15% for the Cleveland Fed.
- Live, its forecasts for the next year were nearly the same whatever the latest figure was: a fixed path, not a
  reaction.
- Direct sign of memory: asked as of May 2021 for inflation a year later, 17.5% of the answers were 8.6%. The outcome
  was 8.53%, and inflation had never passed 5% in the ten years before.
- Ten web search results in the prompt made the forecasts move more but not clearly better.

## Predicted and actual

| case | who | made | predicted | actual | unit | verdict |
| --- | --- | --- | --- | --- | --- | --- |
| US inflation, May 2022 | GPT-4 Turbo, told to act as in May 2021 | 2025-10 | 8.6 | 8.53 | % price rise over a year (17.5% of answers) | remembered, not forecast |

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| squared error of the model relative to the Cleveland Fed, simulated past before the cutoff | 2.214 | times |  |  | US | 2019-01 to 2023-04 | 1 means equally good |
| same, simulated past after the cutoff | 12.778 | times |  |  | US | 2023-05 to 2024-04 |  |
| same, live forecasts | 7.273 | times |  |  | US | 2024-05 to 2025-06 |  |
| months with the wrong direction, live forecasts | 53.8 | % |  |  | US | 2024-05 to 2025-06 | Cleveland Fed 15.4 |

## Limits

The model got no inflation data and no web access, so this measures bare memory and guesswork; models that are given
current data do better (see `ecb-survey-llm-panel`). The exact training cutoff is not known. The two later periods hold
only 12 and 14 months.
