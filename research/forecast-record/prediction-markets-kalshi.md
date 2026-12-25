---
id: prediction-markets-kalshi
title: Betting markets match professional surveys on US inflation, jobs and interest rates, but only for days to months ahead
topic: forecast-record
questions: [accuracy, data]
level: [country]
places: [US]
kind: backtest
result: On the day before release the Kalshi market's median missed US inflation by 0.063 points against 0.081 for the Bloomberg survey, was level with it on core inflation and unemployment, and five months ahead matched professionals on interest rates.
meaning: Use these prices as a free yardstick that updates all day and as input for near-term US interest rates and inflation, not for effects of a programme over several years, where no such market exists.
trust: B
trust_why: Authors from the Federal Reserve and two universities with a full method, but one market, one country and only since 2022.
read: part
source: Diercks, Katz and Wright, Kalshi and the Rise of Macro Markets, version of 20 September 2026 (earlier Federal Reserve FEDS 2026-010 and NBER Working Paper 34702)
year: 2026
url: https://www.ecb.europa.eu/press/conferences/shared/pdf/20261005_monpolconf/Wright_paper.pdf
checked: 2026-12-25
tags: [prediction markets, kalshi, inflation, unemployment, federal funds rate, consensus, calibration, nowcasting]
---

## What they did

Kalshi is a regulated US exchange where people bet on numbers such as next month's inflation or the next interest rate
decision. The authors turned the prices into forecasts and ranges and compared them, since 2022, with the Bloomberg
survey, the New York Fed's survey of professionals and interest rate futures.

## What they found

- US inflation: average miss 0.063 points (median of the market) against 0.081 in the Bloomberg survey, a difference
  that is only weakly significant. Core inflation 0.080 against 0.070 and unemployment 0.107 against 0.109 are ties.
- Interest rates: about 150 days before a meeting the market is as good as the professionals. On the day before it has
  been right every time since 2022, which neither surveys nor futures managed.
- Its ranges are honest (borderline for unemployment): an event priced at 20% happens about 20% of the time. The usual
  flaw of betting markets, long shots that are too expensive, does not show.
- More trading volume does not make the forecasts better. Money at stake seems to matter more than the number of people:
  survey answers react to news too slowly, market prices less so.

## Limits

Horizons are days to months, one country, and a short period. On the day before release most of a number is already
known from other data, so a small error then says little about skill further out. Prices include payment for risk, which
was small here but need not stay so. A bet pays on an outcome and says nothing about what a policy causes.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| inflation, average miss of the market's median, day before release | 0.063 | points |  |  | US | 2022-2026 | Bloomberg survey 0.081 |
| core inflation, average miss of the market's median, day before release | 0.080 | points |  |  | US | 2022-2026 | Bloomberg survey 0.070 |
| unemployment rate, average miss of the market's median, day before release | 0.107 | points |  |  | US | 2022-2026 | Bloomberg survey 0.109 |
| policy interest rate, average miss of the market's median, day before the decision | 0 | points |  |  | US | 2022-2026 | futures 0.010 |
