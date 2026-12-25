---
id: crowd-lost-to-random-walk
title: The Metaculus crowd had real skill on exchange rates, but "no change plus the usual swings" did better
topic: other-fields
questions: [accuracy]
level: [country]
places: [world]
kind: backtest
result: On 14 questions about big currency falls in 2022 a simple random walk had a smaller error than a crowd of 61 forecasters, and mixing the two did not beat it.
meaning: For exchange rates, shares and other traded prices show today's value with the usual swings, and ask people only about pegged currencies and changes of policy.
trust: C
trust_why: One small tournament over half a year, a preprint without a significance test, written by a participant.
read: part
source: Lehmann, Forecasting skill of a crowd-prediction platform - a comparison of exchange rate forecasts, arXiv 2312.09081
year: 2023
url: https://arxiv.org/html/2312.09081v1
checked: 2026-12-25
tags: [metaculus, crowd, exchange-rate, random-walk, baseline]
---

## What they did

Metaculus is a public forecasting site that keeps score. In the second half of 2022, 61 users estimated how likely it was
that certain currencies would lose 15% or more in that year. The author compared their combined forecast with a random walk
(tomorrow equals today, plus swings as large as in the past).

## What they found

- Both were clearly better than guessing, and the random walk was better than the crowd.
- The crowd reacted more slowly and kept its probabilities closer to the middle.
- People won where rules or politics decide: the crowd did well on fixed currencies, for which the random walk has no
  answer, and beat it on the Polish zloty.

## Limits

Few questions, one half-year, small rewards. The exact errors are shown only in a chart. The scores say nothing about
questions without a daily market price, where crowds have no such strong rival.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| forecasters | 61 | people |  |  | world | 2022 | 2,453 predictions |
| questions on which both were compared | 14 | questions |  |  | world | 2022 | currencies with a free price |
