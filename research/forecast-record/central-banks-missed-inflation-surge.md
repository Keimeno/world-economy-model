---
id: central-banks-missed-inflation-surge
title: Every central bank missed the 2021 to 2023 inflation surge by 3 to 5 points, and private forecasters missed it just as badly
topic: forecast-record
questions: [accuracy]
level: [country]
places: [GB, EU, SE, CA, NO, NZ, US]
kind: backtest
result: One-year-ahead inflation errors at six central banks rose from 0.4-1.0 points in 2015 to 2019 to 3.1-5.0 points in 2021 to 2023, and the Bank of England's error was the same as the private average's (4.60 against 4.67).
meaning: Run every backtest with and without 2020 to 2023 as two separate results, and answer policy questions with several energy price paths instead of one central line.
trust: A
trust_why: Independent review led by a former Federal Reserve chair, with data gathered with the help of the seven central banks and one measure for all.
read: part
source: Bernanke, Forecasting for monetary policy making and communication at the Bank of England - a review, Bank of England Independent Evaluation Office
year: 2024
url: https://www.bankofengland.co.uk/-/media/boe/files/independent-evaluation-office/2024/forecasting-for-monetary-policy-making-and-communication-at-the-bank-of-england-a-review.pdf
checked: 2026-12-25
tags: [inflation, growth, unemployment, bernanke review, bank of england, ecb, riksbank, consensus, pandemic, scenarios]
---

## What they did

The review compared real-time forecasts since 2015 for inflation, growth and unemployment at the central banks of the
UK, the euro area, Sweden, Canada, Norway, New Zealand and the US, and with the private average (Consensus Economics)
for the UK. Errors are root mean squared errors (the typical size of a miss, with big misses counting more), split into
2015 to 2019, the first pandemic year, and the second quarter of 2021 to the third quarter of 2023.

## What they found

- In calm years, inflation a year ahead was missed by 0.4 to 1.0 points. In the surge it was 3.1 (Canada) to 5.0 points
  (Sweden and the euro area). The most accurate bank before the surge (Sweden) was the least accurate during it.
- UK growth a year ahead was missed by 0.85 points in 2015 to 2019, by 13 points in the first pandemic year and by 3.75
  points after that.
- The Bank and the private average made nearly the same errors. For inflation, their one-year errors move together
  almost perfectly (correlation 0.97).
- The review blames common shocks (pandemic, energy, supply chains) more than any one bank's method. It still found
  outdated software, a weak main model and a habit of changing forecasts in small steps, which hides breaks.
- Advice: track where errors come from, separate wrong outside assumptions from wrong modelling, publish more
  alternative scenarios, and drop fan charts whose shape nobody can back up.

## Limits

Only about nine years, dominated by two shocks. Definitions and shocks differ by country, so small differences between
banks mean little. The US and Canada report on a different calendar and are left out of some tables.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| inflation forecast error (RMSE), one year ahead | 0.64 | points |  |  | GB | 2015-2019 | Bank of England |
| inflation forecast error (RMSE), one year ahead | 4.60 | points |  |  | GB | 2021 Q2-2023 Q3 | Bank of England |
| inflation forecast error (RMSE), one year ahead | 0.62 | points |  |  | GB | 2015-2019 | private average |
| inflation forecast error (RMSE), one year ahead | 4.67 | points |  |  | GB | 2021 Q2-2023 Q3 | private average |
| inflation forecast error (RMSE), one year ahead | 0.67 | points |  |  | euro area | 2015-2019 | ECB |
| inflation forecast error (RMSE), one year ahead | 4.99 | points |  |  | euro area | 2021 Q2-2023 Q3 | ECB |
| inflation forecast error (RMSE), one year ahead | 5.01 | points |  |  | SE | 2021 Q2-2023 Q3 | Riksbank, 0.38 in 2015-2019 |
| inflation forecast error (RMSE), one year ahead | 3.07 | points |  |  | CA | 2021 Q2-2023 Q3 | Bank of Canada, 0.41 in 2015-2019 |
| inflation forecast error (RMSE), one year ahead | 3.63 | points |  |  | NO | 2021 Q2-2023 Q3 | Norges Bank, 1.02 in 2015-2019 |
| inflation forecast error (RMSE), one year ahead | 4.22 | points |  |  | NZ | 2021 Q2-2023 Q3 | Reserve Bank of New Zealand, 0.65 in 2015-2019 |
| growth forecast error (RMSE), one year ahead | 0.85 | points |  |  | GB | 2015-2019 | Bank of England, private average 0.84 |
| growth forecast error (RMSE), one year ahead | 12.95 | points |  |  | GB | 2020 Q1-2021 Q1 | Bank of England, private average 12.85 |
| growth forecast error (RMSE), one year ahead | 3.75 | points |  |  | GB | 2021 Q2-2023 Q3 | Bank of England, private average 3.90 |
| growth forecast error (RMSE), one year ahead | 1.68 | points |  |  | euro area | 2015-2019 | ECB, 4.99 in 2021 Q2-2023 Q3 |
| unemployment forecast error (RMSE), one year ahead | 0.55 | points |  |  | GB | 2015-2019 | Bank of England, outside forecasters 0.75 |
| unemployment forecast error (RMSE), two years ahead | 0.93 | points |  |  | GB | 2015-2019 | Bank of England, outside forecasters 1.17 |
| unemployment forecast error (RMSE), one year ahead | 1.55 | points |  |  | GB | 2021 Q2-2023 Q3 | Bank of England, outside forecasters 1.66 |
