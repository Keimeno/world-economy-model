---
id: ecb-inflation-errors-and-assumptions
title: With the right oil price and other outside assumptions, ECB inflation errors two years ahead would have been 40% smaller
topic: forecast-record
questions: [accuracy, build]
level: [country]
places: [EU]
kind: backtest
result: ECB staff missed euro area inflation by 0.7 points one quarter ahead and 2.4 points a year ahead (2012 to early 2024), and putting in the true values for oil, interest rates and the world economy cuts the two-year error to 60% of its size.
meaning: Keep outside assumptions (oil, gas, interest rates, exchange rates, world demand) as separate inputs stored with every run, and report each backtest twice - with the assumptions of the day and with what really happened.
trust: B
trust_why: Long real-time record with an open method and tests against rivals, but written by the staff who make the projections.
read: part
source: Chahad, Hofmann-Drahonsky, Krause, Landau and Sigwalt, The empirical performance of ECB/Eurosystem staff inflation projections since 2000, ECB Economic Bulletin 5/2024
year: 2024
url: https://www.ecb.europa.eu/press/economic-bulletin/articles/2024/html/ecb.ebart202405_03~492166f5d2.en.html
checked: 2026-12-25
tags: [inflation, ecb, oil price, assumptions, consensus, horizon, core inflation, energy]
---

## What they did

ECB staff checked their quarterly euro area inflation projections from the end of 1998 to early 2024 against the second
published figure. They compared them with the private average (Consensus Economics) and with inflation prices from
financial markets. Then they corrected each projection for wrong assumptions, using the rules of thumb of the models in
use at the time.

## What they found

- The typical miss (RMSE, big misses count more) grows from 0.14 points in the current quarter to 2.4 after a year and
  2.66 after two years. Inflation without energy and food is much easier: 1.18 after a year and 1.49 after two.
- Staff, the private average and markets are about equally good beyond the first quarters. None is clearly better.
- Correcting all assumptions removes 14% of the miss in the current quarter, 29% after a year and 40% after two years.
  Oil alone removes about 16%. The exchange rate hardly matters.
- The projections lean one way for years at a time: too high for inflation without energy and food from 2013 to
  mid-2021, far too low in 2021 and 2022. Over ten-year windows no lean is left.
- Near-term projections were changed too slowly. Most of that disappears once the assumptions are corrected.

An update of June 2025 adds that errors have been back near normal size since the second half of 2023, and that growth a
year ahead was overestimated from the third quarter of 2022 to the second quarter of 2024
(https://www.ecb.europa.eu/pub/pdf/other/ecb.projections202506_eurosystemstaff~16a68fbaf4.en.pdf, box 3).

## Limits

Inflation only. The sample for the size of misses starts in 2012 and is dominated by the energy shock. The gas price,
which mattered most in 2022, could not be corrected for, so the share due to assumptions is probably understated. The
article was read through an automatic reading tool; the table values were checked twice.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| inflation forecast error (RMSE), current quarter | 0.14 | points |  |  | euro area | 2012 Q2-2024 Q1 | ECB staff |
| inflation forecast error (RMSE), one quarter ahead | 0.71 | points |  |  | euro area | 2012 Q2-2024 Q1 | ECB staff |
| inflation forecast error (RMSE), one year ahead | 2.40 | points |  |  | euro area | 2012 Q2-2024 Q1 | ECB staff |
| inflation forecast error (RMSE), two years ahead | 2.66 | points |  |  | euro area | 2012 Q2-2024 Q1 | ECB staff |
| core inflation forecast error (RMSE), one year ahead | 1.18 | points |  |  | euro area | 2012 Q2-2024 Q1 | without energy and food |
| core inflation forecast error (RMSE), two years ahead | 1.49 | points |  |  | euro area | 2012 Q2-2024 Q1 | without energy and food |
| energy price forecast error (RMSE), two years ahead | 12.23 | points |  |  | euro area | 2012 Q2-2024 Q1 | energy part of consumer prices |
| error left after correcting all outside assumptions, one year ahead | 0.71 | ratio |  |  | euro area | 2012 Q2-2024 Q1 | 1 is the uncorrected error |
| error left after correcting all outside assumptions, two years ahead | 0.60 | ratio |  |  | euro area | 2012 Q2-2024 Q1 | 1 is the uncorrected error |
| error left after correcting the oil price only, one year ahead | 0.84 | ratio |  |  | euro area | 2012 Q2-2024 Q1 | 1 is the uncorrected error |
| error of the private average relative to ECB staff, one year ahead | 1.00 | ratio |  |  | euro area | 2002-2024 | below 1 means the private average was better |
