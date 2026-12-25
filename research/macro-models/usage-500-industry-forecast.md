---
id: usage-500-industry-forecast
title: A 500-industry model of the US was 42% closer than extending past trends, yet still missed by 19% per industry
topic: macro-models
questions: [accuracy, scale, ai]
level: [sector, country]
places: [US]
kind: backtest
result: Forecasts made with 1998 data for output of about 500 US industries in 2005 missed by 18.9% on average, when the average industry grew 21.6%; extending the 1992-1998 trend would have been worse, as the model removed 42% of that error.
meaning: An industry layer is worth building, but publish it with error bars of around 20% over seven years, and spend effort on trade and technology shifts, which cause most of the error, not on the national forecast.
trust: B
trust_why: A true replay with old data and a clear benchmark, but run by the model's owners for one country and one period.
read: part
source: Dixon and Rimmer, Forecasting with a CGE Model - Does it Work?, Centre of Policy Studies, Monash University, General Paper G-197
year: 2009
url: https://copsmodels.com/ftp/workpapr/g-197.pdf
checked: 2026-12-25
tags: [industries, general-equilibrium, backtest, technology, trade, usa]
---

## What they did

The team behind the USAGE model used only what was available in 1998: outside forecasts for the economy and energy, and
trends in technology, taste and trade from 1992-1998. The model turned them into output growth for 503 products until
2005. The authors compared this with the outcome and with a plain extension of past growth. Then they replaced one set
of assumptions after another with the truth to see where the error came from.

## What they found

- Knowing the true path of the whole economy and of energy would have helped little: 18.9 to 17.7%.
- Knowing the true shifts in trade cut the error to 11.6%; knowing technology and tastes as well cut it to 4.6%.
- Past trade growth by product says nothing about later trade growth (it explains 3% of it for exports and 7% for
  imports).
- Industries differ enormously: actual growth ran from -66% (slippers) to +218% (computer equipment), and only 151 of
  503 were within 10 points of the average.
- Good cases came from structure: the model saw that railways had spare equipment and predicted almost no growth where
  the trend said 90%. Bad case: asbestos, where it missed the collapse.

## Limits

The published journal version could not be opened, only this working paper. It tests a forecast, not the effect of a
policy. One country and one seven-year window.

## Predicted and actual

| case | who | made | predicted | actual | unit | verdict |
| --- | --- | --- | --- | --- | --- | --- |
| US output of railway equipment | USAGE model | 1998 data | 1.5 | -9.3 | % growth 1998-2005 | close; the trend said 90 |
| US output of asbestos products | USAGE model | 1998 data | 51 | -40 | % growth 1998-2005 | worst case; the trend said -14 |
| US exports in total | outside forecast used in USAGE | 1998 | 57.32 | 23.76 | % growth 1998-2005 | far too high |

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| average miss per industry after seven years | 18.9 | % of actual output |  |  | US | 1998-2005 | 503 products |
| error compared with extending past trends | 0.58 | ratio | 0.49 | 0.58 | US | 1998-2005 | lower for traded goods |
| average miss if trade shifts had been known | 11.6 | % of actual output |  |  | US | 1998-2005 | economy and energy known too |
| average miss if technology and tastes had been known as well | 4.6 | % of actual output |  |  | US | 1998-2005 |  |
