---
id: fed-error-ranges
title: Experienced US forecasters miss next year's growth by about 2 points, and beyond a year their growth and inflation forecasts are no better than the average of the past
topic: forecast-record
questions: [accuracy, build]
level: [country]
places: [US]
kind: backtest
result: For 1996 to 2015 the typical error of leading forecasters (two to four of them, depending on the figure) for the next year was 2.1 points for growth, 1.3 for unemployment, 1.1 for inflation and 2.0 for short-term interest rates (forecasts made in the first quarter).
meaning: Use these error sizes as the narrowest range we may show for each horizon, and beyond one year always compare the engine with the plain long-run average.
trust: A
trust_why: Method used in every set of Federal Reserve projections, six forecasters side by side, open tables, and other studies find the same.
read: part
source: Reifschneider and Tulip, Gauging the Uncertainty of the Economic Outlook Using Historical Forecasting Errors, Federal Reserve FEDS 2017-020 (journal version, International Journal of Forecasting 35(4), 2019)
year: 2017
url: https://www.federalreserve.gov/econresdata/feds/2017/files/2017020pap.pdf
checked: 2026-12-25
tags: [growth, inflation, unemployment, interest rates, horizon, error ranges, coverage, federal reserve]
---

## What they did

They collected real-time forecasts for 1996 to 2015 from the Federal Reserve's committee and staff, the government, the
Congressional Budget Office, the Blue Chip panel and the Survey of Professional Forecasters. For each release quarter
and each horizon up to three years ahead they worked out the root mean squared error (RMSE: the typical size of a miss,
with big misses counting more). The averages are used for the ranges the Fed prints with its projections.

## What they found

- Forecasters differ by only one or two tenths of a point. Tests rarely reject that all are equally good.
- Errors for growth and inflation grow for about a year and then level off near 2 points and 1 point. Errors for
  unemployment and interest rates keep growing, to about 2 and 2.8 points after three years.
- Beyond roughly one year the errors for growth and inflation are larger than the normal ups and downs of the series
  (standard deviation 1.8 and 1.0). So the long-run average would have done at least as well. For interest rates that
  point comes after two years (2.41 against 2.2), for unemployment only after three (1.98 against 1.8).
- The period matters: errors for growth and unemployment became much larger once the 2008 crisis was in the sample.
- A range of plus or minus one RMSE held about 70% of outcomes. By horizon it held 63 to 78% for growth, 73 to 85% for
  unemployment and 55 to 84% for inflation.
- Only interest rate forecasts leaned clearly one way: they were 1.8 points too high on average 13 quarters ahead.

The Fed's table of 9 December 2026 uses the same method for 2006 to 2025, so it includes the pandemic
(https://www.federalreserve.gov/monetarypolicy/fomcprojtabl20261209.htm). Its rows are marked below.

## Limits

Twenty years hold few independent cases, and one crisis moves the numbers a lot. The authors warn against reading exact
probabilities out of these ranges. Interest rates cannot fall far below zero, so their ranges are not symmetric.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| growth forecast error (RMSE), same year | 1.62 | points |  |  | US | 1996-2015 | average of forecasters, made in the first quarter |
| growth forecast error (RMSE), next year | 2.13 | points |  |  | US | 1996-2015 | made in the first quarter |
| growth forecast error (RMSE), two years ahead | 2.05 | points |  |  | US | 1996-2015 | made in the first quarter |
| growth forecast error (RMSE), three years ahead | 2.03 | points |  |  | US | 1996-2015 | made in the first quarter |
| unemployment forecast error (RMSE), same year | 0.53 | points |  |  | US | 1996-2015 | made in the first quarter |
| unemployment forecast error (RMSE), next year | 1.29 | points |  |  | US | 1996-2015 | made in the first quarter |
| unemployment forecast error (RMSE), two years ahead | 1.74 | points |  |  | US | 1996-2015 | made in the first quarter |
| unemployment forecast error (RMSE), three years ahead | 1.98 | points |  |  | US | 1996-2015 | made in the first quarter |
| inflation forecast error (RMSE), same year | 0.91 | points |  |  | US | 1996-2015 | consumer prices, made in the first quarter |
| inflation forecast error (RMSE), next year | 1.06 | points |  |  | US | 1996-2015 | consumer prices, made in the first quarter |
| inflation forecast error (RMSE), two years ahead | 1.12 | points |  |  | US | 1996-2015 | consumer prices, made in the first quarter |
| inflation forecast error (RMSE), three years ahead | 1.07 | points |  |  | US | 1996-2015 | consumer prices, made in the first quarter |
| short-term interest rate forecast error (RMSE), same year | 0.91 | points |  |  | US | 1996-2015 | three-month Treasury bill, made in the first quarter |
| short-term interest rate forecast error (RMSE), next year | 2.02 | points |  |  | US | 1996-2015 | three-month Treasury bill, made in the first quarter |
| short-term interest rate forecast error (RMSE), two years ahead | 2.41 | points |  |  | US | 1996-2015 | three-month Treasury bill, made in the first quarter |
| short-term interest rate forecast error (RMSE), three years ahead | 2.80 | points |  |  | US | 1996-2015 | three-month Treasury bill, made in the first quarter |
| growth forecast error (RMSE), next year, made in winter | 1.8 | points |  |  | US | 2006-2025 | Fed table of 9 Dec 2026 |
| growth forecast error (RMSE), two years ahead, made in winter | 2.1 | points |  |  | US | 2006-2025 | Fed table of 9 Dec 2026 |
| growth forecast error (RMSE), three years ahead, made in winter | 2.3 | points |  |  | US | 2006-2025 | Fed table of 9 Dec 2026 |
| unemployment forecast error (RMSE), next year, made in winter | 1.1 | points |  |  | US | 2006-2025 | Fed table of 9 Dec 2026 |
| unemployment forecast error (RMSE), three years ahead, made in winter | 2.0 | points |  |  | US | 2006-2025 | Fed table of 9 Dec 2026 |
| inflation forecast error (RMSE), next year, made in winter | 1.5 | points |  |  | US | 2006-2025 | Fed table of 9 Dec 2026 |
| inflation forecast error (RMSE), three years ahead, made in winter | 1.7 | points |  |  | US | 2006-2025 | Fed table of 9 Dec 2026 |
| short-term interest rate forecast error (RMSE), next year, made in winter | 1.3 | points |  |  | US | 2006-2025 | Fed table of 9 Dec 2026 |
| short-term interest rate forecast error (RMSE), three years ahead, made in winter | 2.3 | points |  |  | US | 2006-2025 | Fed table of 9 Dec 2026 |
| share of growth outcomes inside plus or minus one RMSE | 70 | % | 63 | 78 | US | 1996-2015 | low and high are the range across horizons |
| lean of interest rate forecasts 13 quarters ahead | -1.8 | points |  |  | US | 1996-2015 | outcome minus forecast: rates came out lower |
