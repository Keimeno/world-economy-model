---
id: bank-of-england-model-race
title: Left alone, the Bank of England's model predicts inflation about as well as a one-line statistical rule
topic: macro-models
questions: [accuracy, build]
level: [country]
places: [GB]
kind: backtest
result: For 2015-2025 the error of the Bank's model run without human input was 20% larger than that of the published forecast four quarters ahead, and a rule using only past inflation was 22% larger; given the Bank's own assumptions and near-term estimates the model matched it.
meaning: Feed the engine good starting data and outside assumptions before improving its equations, and use the Bank's free test package for our backtests.
trust: B
trust_why: Real-time data and open code, but the Bank is judging itself and the period holds one very large inflation shock.
read: part
source: Abiry, Hurley, Labonne, Latto, Li, Moreira, Oyegoke and Singh, Learning from Forecast Errors, Bank of England Macro Technical Paper 6
year: 2026
url: https://www.bankofengland.co.uk/-/media/boe/files/macro-technical-paper/2026/learning-from-forecast-errors-the-banks-enhanced-approach-to-forecast-evaluation.pdf
checked: 2026-12-25
tags: [forecast-accuracy, inflation, uk, statistical-models, open-source, backtest-tool]
---

## What they did

The Bank replayed 2015-2025. At each date it re-estimated its theory-based model (COMPASS), a statistical model with the
same 20 series, a rule using only the variable's own past, and "no change", using only the data known then. It compared
each with the forecast it had published, up to 12 quarters ahead.

## What they found

- Models that were given the Bank's near-term estimates and outside assumptions improved a lot. That information was
  worth more than the kind of model.
- Three years ahead the theory-based model with those inputs was 8% better than the published forecast. The authors take
  this as a sign that the model earns its place further ahead.
- "No change" was the worst choice from about a year and a half ahead, with errors 41 to 53% larger.
- Growth forecasts from nearly all methods, the Bank's own included, could have been improved with one fixed correction.
- The tests are in a free [Python package](https://github.com/bank-of-england/forecast_evaluation) (MIT licence).

## Limits

Only 31 to 43 forecasts per horizon, so most gaps are not statistically certain. The table below is for inflation; the
growth results leave out the pandemic. The published forecast includes staff judgement and takes interest rates from
financial markets.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| error compared with the published forecast, model without human input | 1.20 | ratio |  |  | GB | 2015-2025 | inflation, 4 quarters ahead |
| error compared with the published forecast, model with the Bank's assumptions | 1.01 | ratio |  |  | GB | 2015-2025 | inflation, 4 quarters ahead; 0.92 at 12 quarters |
| error compared with the published forecast, own past only | 1.22 | ratio |  |  | GB | 2015-2025 | inflation, 4 quarters ahead; 1.04 at 12 quarters |
| error compared with the published forecast, statistical model without human input | 1.73 | ratio |  |  | GB | 2015-2025 | inflation, 4 quarters ahead; 1.04 at 12 quarters |
| error compared with the published forecast, no change | 1.37 | ratio |  |  | GB | 2015-2025 | inflation, 4 quarters ahead; 1.41 at 12 quarters |
| typical error of the published forecast | 2.4 | points |  |  | GB | 2015-2025 | inflation, 4 quarters ahead, read off a chart |
