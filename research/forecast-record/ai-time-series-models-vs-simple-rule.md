---
id: ai-time-series-models-vs-simple-rule
title: The best AI models for time series beat a one-line statistical rule by less than 5% on US economic data
topic: forecast-record
questions: [accuracy, build]
level: [country]
places: [US]
kind: backtest
result: Across 123 monthly US series from 1999 to 2024, the errors of the two best models were 4 to 5% below a simple rule for the current month, 2 to 3% below it for the next month and 0.5% below it a year ahead.
meaning: Use a small time-series model only for the starting point and the next few months, put our effort into policy effects, and accept no AI forecasting model that may have seen the years it is tested on.
trust: C
trust_why: Preprint of June 2026 by the makers of one of the models, one country; the small gains over the simple rule are the part that fits with other work.
read: part
source: Carriero, Pettenuzzo and Shekhar, MACROCAST - A Vintage-Consistent Time Series Foundation Model for Real-Time Macroeconomic Forecasting, arXiv 2606.28670
year: 2026
url: https://arxiv.org/pdf/2606.28670
checked: 2026-12-25
tags: [machine learning, foundation models, chronos, moirai, bayesian model, factor model, simple rule, real-time data, data leakage, employment]
---

## What they did

Foundation models for time series are trained once on huge numbers of series and then forecast any new one. The authors
tested two well-known ones (Chronos-2, Moirai 2) and their own small one against a simple rule (next value depends on
the last one), a statistical model of many series and a factor model. For every month from August 1999 to December 2024
each model saw only the data published by then. Errors were measured against figures published six months later.

## What they found

- Typical error relative to the simple rule: best models 0.95 to 0.96 for the current month, 0.97 to 0.98 one month
  ahead, 0.99 at six months and 0.995 at twelve. The classic multi-series models are level with the simple rule at first
  and worse than it after a few months.
- The gain depends on the series. For jobs the authors' model cut the error by 25% one month ahead and 10% a year ahead.
  For unemployment and industrial output nothing is left after about six months.
- Gains come in crises. In calm years the simple rule is hard to beat, and it also won when interest rates rose steadily
  in 2022 and 2023.
- Two kinds of cheating by accident: a model may have been trained on the very years it is tested on, and it may have
  been trained on revised figures that nobody had at the time.
- Extra training of big models on economic data brings little or makes them worse.

## Limits

The authors are testing their own model, and the paper is new. The worst pandemic months are left out. Medians hide
large differences between series. Faust and Wright found much the same with older methods and US data of 1980 to 2000:
once the current quarter is known, no method and not even the Federal Reserve's staff clearly beats a simple rule for
growth, while staff judgement does help for inflation
(https://webarchive.ucr.edu/economics.ucr.edu/wp-content/uploads/2019/10/wrightpaper.pdf).

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| error of the best AI models relative to a simple rule, current month | 0.95 | ratio | 0.952 | 0.959 | US | 1999-2024 | median over 123 series; Chronos-2 and the authors' model |
| error of the best AI models relative to a simple rule, one month ahead | 0.97 | ratio | 0.971 | 0.977 | US | 1999-2024 | median over 123 series |
| error of the best AI models relative to a simple rule, six months ahead | 0.992 | ratio | 0.992 | 0.992 | US | 1999-2024 | median over 123 series |
| error of the best AI models relative to a simple rule, twelve months ahead | 0.995 | ratio | 0.995 | 0.996 | US | 1999-2024 | median over 123 series |
| error of a statistical model of many series relative to a simple rule, twelve months ahead | 1.029 | ratio |  |  | US | 1999-2024 | worse than the simple rule |
| error of the authors' model relative to a simple rule, jobs, one month ahead | 0.747 | ratio |  |  | US | 1999-2024 | 0.900 twelve months ahead |
