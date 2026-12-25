---
id: fed-total-recall
title: A model's memory of past GDP mixes first releases with later revisions, even when told not to
topic: language-models
questions: [accuracy, data, language-models]
level: [country]
places: [US]
kind: critique
result: Claude 3.5 Sonnet recalled US unemployment and inflation of the 2010s to within 0.07 and 0.15 points, but its figure for the first GDP release was about one third later-revised data.
meaning: Feed dated editions of the data from our own store into every backtest, and never let the model supply a past figure.
trust: B
trust_why: Federal Reserve Board staff with formal tests; one model and US series only.
read: part
source: Crane, Karra and Soto, Total Recall? Evaluating the Macroeconomic Knowledge of Large Language Models, Federal Reserve FEDS 2025-044
year: 2025
url: https://www.federalreserve.gov/econres/feds/files/2025044pap.pdf
checked: 2026-12-25
tags: [memory, data-revisions, gdp, backtest, real-time-data]
---

## What they did

They asked the model, ten times per quarter and without web access, for US growth, inflation, unemployment and
industrial output since the 1940s. They asked once for the final figure, once for the figure as first published, and
once with the order to ignore everything after the quarter. Statistical tests then showed which information the answers
contained.

## What they found

- Slow series are recalled almost exactly. Jumpy ones (growth, industrial output) come back smoothed: the cycle is
  right, the quarters are not.
- The answer for "final GDP" is about 41% first release and 59% revised data; the answer for "first release" is about
  66% first release and 34% revised data.
- Under orders to ignore the future, the error still leans on next quarter's surprise: leaving that surprise out makes
  the fit 21% worse for 1960-89 and 10% worse for 1990-2024. The authors call this early evidence.
- Acting as a forecaster of the past, it looked as good as the professional survey or better, which the authors do not
  accept as skill.
- On a typical day there was a good chance that it wrongly believed a major figure had already been published.
- The most repeatable setting does not make answers repeatable: only 42% of answer pairs shared their first 50
  characters.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| typical recall error, GDP growth, revised figure | 1.07 | percentage points |  |  | US | 2010-2019 | quarterly growth at a yearly rate |
| typical recall error, GDP growth, first release | 0.55 | percentage points |  |  | US | 2010-2019 |  |
| typical recall error, inflation | 0.15 | percentage points |  |  | US | 2010-2019 |  |
| typical recall error, unemployment | 0.07 | percentage points |  |  | US | 2010-2019 |  |
| share of revised data in the model's first-release GDP | 0.34 | share |  |  | US | 1980-2019 | the rest is first-release data |
| spread of repeated answers for the same GDP quarter, most repeatable setting | 0.76 | percentage points |  |  | US | 1940s-2020s | standard deviation; 0.79 at the default setting |

## Limits

One model of June 2024. The test for use of future data rests on professional forecasts being close to the best
possible, which is only roughly true. Recall was poorer here than in `memorization-problem`, so results depend on model
and prompt.
