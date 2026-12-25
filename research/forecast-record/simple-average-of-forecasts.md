---
id: simple-average-of-forecasts
title: A plain average of several forecasts is hard to beat, and clever weights usually add nothing
topic: forecast-record
questions: [accuracy, build]
level: [country, world]
places: [world]
kind: review
result: Fifty years of studies find that equal weights usually do better than estimated weights; in the M4 contest with 100,000 series a plain average came third for yearly data and the middle value of four simple models came sixth overall.
meaning: Show the engine's number beside the plain average of the engine, an official forecast and a simple rule, and do not tune weights until we have decades of scored forecasts.
trust: A
trust_why: Review of a large literature in the leading forecasting journal, confirmed by five open contests and by central bank surveys.
read: part
source: Wang, Hyndman, Li and Kang, Forecast combinations - an over 50-year review, International Journal of Forecasting 39(4), 2023 (read as arXiv 2205.04216)
year: 2023
url: https://arxiv.org/pdf/2205.04216
checked: 2026-12-25
tags: [averaging, combination, equal weights, median, m4, survey of professional forecasters, ecb, ranges]
---

## What they did

The authors reviewed the research on combining forecasts since 1969, for single numbers and for ranges: plain averages,
medians, weights based on past accuracy, weights from regressions, and machine learning.

## What they found

- Plain averages keep beating methods that look better on paper. The main reason is that weights have to be learned from
  few and unstable data, and the errors in the weights cost more than good weights gain.
- Averaging helps most when the forecasts are good and differ from each other. Averaging near copies brings little.
- With outliers, a median or an average without the extremes is safer.
- Estimated weights are worth trying only with long records or many similar series.
- The same holds for whole ranges: averaging the ranges of several forecasters with equal weights is stable and hard to
  beat.

Two studies of the ECB's survey of professional forecasters show the size of the effect for euro area data. For growth
one year ahead the best of about 30 weighting schemes cut the squared error by about 10%, and for inflation by more than
40%, but a check for lucky finds left only the inflation gain, and there a rule that simply extends past price rises
also beat the plain average by over 20% (2004 to 2008, https://www.ecb.europa.eu/pub/pdf/scpwps/ecbwp1277.pdf). For
ranges, the typical expert had given zero chance to what then happened in 47% of the rounds for growth one year ahead;
the average of all experts did so in 9% (1999 to 2011, https://www.ecb.europa.eu/pub/pdf/scpwps/ecbwp1446.pdf).

## Limits

An average cannot fix a mistake that all forecasters share, such as the missed recessions and the 2021 inflation surge.
The review gives few error sizes. It covers forecasts, not estimates of policy effects.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| rank of a plain average for yearly series in the M4 contest | 3 | rank |  |  | world | 2018 | 100,000 series of all kinds |
| rank of the median of four simple models in the M4 contest | 6 | rank |  |  | world | 2018 | all series, single-number forecasts |
