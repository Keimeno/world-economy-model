---
id: hungary-housing-model-size
title: Shrinking a housing model from 500,000 to 50,000 people changes its results completely
topic: agent-and-household-models
questions: [scale, build, accuracy]
level: [country, region, household]
places: [HU]
kind: model
result: With a tenth of the people average house prices fall 28%, monthly sales drop by almost 97% and the month-to-month link in prices goes from 0.94 to 0.04.
meaning: Run every block that matches single people or homes at two or three sizes before trusting a small version; where the result moves, keep full size or use averages instead of agents.
trust: B
trust_why: Central bank model on full official records with an open account of its misses; the size test itself uses an invented economy and three runs.
read: part
source: Mero, Borsos, Hosszu, Olah and Vago, A High Resolution Agent-based Model of the Hungarian Housing Market, MNB Working Papers 2022/7
year: 2022
url: https://www.mnb.hu/letoltes/mnb-wp-2022-7-final.pdf
checked: 2026-12-25
tags: [housing, house-prices, scale, agent-based, central-bank, regions]
scope: Hungarian housing market with buying, renting, building, renovation and home loans; the rest of the economy is given
detail: One to one, 4 million households and all homes in 124 neighbourhoods, by month
open: no
language: unknown
licence: unknown
tested: Tuned to 2018 and 2019, home loans 15% too low overall, number of sales over 18 months within 4%, regional prices in the first quarter within 10% in 6 of 8 regions and 24% off in the worst
---

## What they did

The central bank of Hungary put all 4 million households and their homes into the model, from tax, pension, credit and census
records. Households pick the home that suits them best among those on offer, borrow under the real lending rules and wait if they
find nothing. 60 settings were tuned to regional prices, loans and sales in 2018 and 2019, averaging ten runs.

## What they found

| Result of the same model | 500,000 people | 50,000 people |
| --- | --- | --- |
| Average house price, million forint | 21.1 | 15.2 |
| Link of prices from month to month (1 is perfect) | 0.94 | 0.04 |
| Sales per month | 955 | 33 |
| Homes on offer that get sold | 27.2% | 1.1% |

- The reason is choice: with few homes on offer, hardly anyone finds a fitting one. The smaller model is not a noisy copy of
  the large one but a different market.
- Against real data: loans of 1,501 billion forint in two years against 1,763 billion, sales within 15% in each quarter.
  Prices in the two regions with the fewest sales fit badly.
- Shares of buyers with a loan, and who borrows by income group, are close to the records although they were not tuned.

## Limits

- The fit is to the years used for tuning, so it is no forecast.
- Other models shrink safely. For the Austrian type of whole-economy model a 2025 study of Austria and Italy found that size
  makes no difference to forecast accuracy (Di Domenico, Catalano and Riccetti, abstract only,
  [Economic Modelling 147](https://ideas.repec.org/a/eee/ecmode/v147y2025ics0264999325000410.html)).
- Computing time limited the check of its settings to 1,530 runs; the paper gives no time per run.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Change in average house price when the model has a tenth of the people | -28 | % |  |  | HU | test run | same rules, 50,000 against 500,000 people |
| Change in monthly sales when the model has a tenth of the people | -97 | % |  |  | HU | test run | same rules |
| Home loans in the model against records | -14.9 | % |  |  | HU | 2018-2019 | 1,501 against 1,763 billion forint |
| Tuned settings in the model | 60 | settings |  |  | HU | 2022 |  |
