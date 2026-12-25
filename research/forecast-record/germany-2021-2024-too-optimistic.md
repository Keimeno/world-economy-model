---
id: germany-2021-2024-too-optimistic
title: German official and institute forecasts for 2021 to 2024 overrated growth by over 2 points a year ahead, more than a plain statistical rule did
topic: forecast-record
questions: [accuracy, parties]
level: [country]
places: [DE]
kind: backtest
result: Forecasts made in spring for the next year overstated real growth by 2.3 points (government) and 2.7 points (joint forecast of the institutes) on average, and the government's debt forecast four years ahead was 20% too low.
meaning: Use Germany 2021 to 2024 as a fixed test case against the joint forecast and a plain statistical rule, and never build in an automatic rebound after a shock without showing how much of the result rests on it.
trust: B
trust_why: Official evaluation with full tables by the institutes, but only four target years and the authors produce the rival forecast.
read: part
source: Projektgruppe Gemeinschaftsdiagnose, Ex-post Bewertung der gesamtwirtschaftlichen Projektion der Bundesregierung und der Haushaltsprognose des Bundesministeriums der Finanzen für die Jahre 2021 bis 2024
year: 2026
url: https://gemeinschaftsdiagnose.de/wp-content/uploads/2026/02/GD_ExPostEval_2025.pdf
checked: 2026-12-25
tags: [germany, gemeinschaftsdiagnose, bundesregierung, growth, deflator, unemployment, public debt, budget balance, statistical benchmark, rebound]
---

## What they did

The institutes behind the joint forecast (Gemeinschaftsdiagnose) compared all projections of the German government for
2021 to 2024, from four years ahead to the autumn of the year itself, with the figures published the following August.
Rivals are their own joint forecast and simple statistical models that only extend each series' own past (ARIMA).

## What they found

- Growth one year ahead was far too high, prices far too low. The spring forecast for the next year missed real growth
  by 2.4 points (government, RMSE: typical miss with big ones counting more), and the price level of GDP by 2.7 points a
  year.
- Government and institutes were about equally good. The institutes' error for real growth was 17% larger in spring and
  19% larger in autumn of the year before, but they were better on wages, consumption and jobs.
- For real growth the statistical rule beat both when the forecast was made between the autumn two years before and the
  spring of the year before: its error was 24 to 44% smaller than the government's. Reason: government and institutes
  expected a strong rebound after the pandemic and again after the energy crisis, which never came. From the autumn
  before the target year on, the official forecasts were mostly better, and from spring of the year itself the rule was
  1.5 to 2.3 times worse.
- Forecasts three and four years ahead were better (error 1.2 to 1.4 points) than those one year ahead, because they
  lean on slow-moving capacity estimates.
- For horizons of one to four years, public income was underestimated by 5 to 6% and spending by 5 to 12%, more so with
  the horizon. The budget balance four years ahead came out 3.5% of GDP worse than forecast.
- The report still finds no systematic error to object to, because the shocks were exceptional.

## Limits

Four years, all shaped by the pandemic and the energy crisis, so no conclusion about normal times. The joint forecast
did not publish a debt forecast in every round, so debt has no rival.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| real growth forecast error (RMSE), autumn of the same year | 0.25 | points |  |  | DE | 2021-2024 | government; institutes 1.36 times as large |
| real growth forecast error (RMSE), spring of the same year | 0.72 | points |  |  | DE | 2021-2024 | government; institutes 1.15 times, statistical rule 1.50 times as large |
| real growth forecast error (RMSE), autumn of the year before | 1.72 | points |  |  | DE | 2021-2024 | government; institutes 1.19 times, statistical rule 1.31 times as large |
| real growth forecast error (RMSE), spring of the year before | 2.36 | points |  |  | DE | 2021-2024 | government; institutes 1.17 times, statistical rule 0.56 times as large |
| real growth forecast error (RMSE), spring four years before | 1.37 | points |  |  | DE | 2021-2024 | government; institutes 0.99 times, statistical rule 0.89 times as large |
| lean of real growth forecasts, spring of the year before | -2.33 | points |  |  | DE | 2021-2024 | government; outcome minus forecast |
| lean of real growth forecasts, spring of the year before | -2.67 | points |  |  | DE | 2021-2024 | joint forecast; outcome minus forecast |
| lean of GDP price forecasts, spring of the year before | 2.40 | points |  |  | DE | 2021-2024 | government; prices rose faster than forecast |
| unemployment rate forecast error (RMSE), spring of the year before | 0.54 | points |  |  | DE | 2021-2024 | government |
| budget balance forecast error (RMSE), spring four years before | 3.52 | % of GDP |  |  | DE | 2021-2024 | government |
| budget balance forecast error (RMSE), autumn of the year before | 0.68 | % of GDP |  |  | DE | 2021-2024 | government; joint forecast 0.92 |
| public debt underestimated, spring four years before | 19.85 | % of the debt |  |  | DE | 2021-2024 | government, average |
| public debt underestimated, spring two years before | 4.86 | % of the debt |  |  | DE | 2021-2024 | government, average |
| public spending underestimated, spring four years before | 12.01 | % of spending |  |  | DE | 2021-2024 | government, average |
