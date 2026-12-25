---
id: card-data-weak-between-states
title: Card payments follow the nation closely but explain little of the difference between states in a normal year
topic: local-effects
questions: [data, scale, accuracy]
level: [country, region, district]
places: [US]
kind: estimate
result: Spending on 350 million US credit cards explains 92% of the monthly ups and downs of national consumption, but between 0% and 29% of the differences in growth between states in the calm years 2015-2019 and 2% to 16% in 2022-2024.
meaning: Expect most of the difference between places in a single normal year to stay unexplained even with the best data, use fast data for the national level and for big shocks, and do not buy card data to improve local forecasts.
trust: B
trust_why: Federal Reserve staff with near-complete card data and clear tests, but a working paper, and the official state figures are partly estimates themselves.
read: part
source: Aditya Aladangady, Ricardo Duque Gabriel and Carlo Wix, Measuring Consumption with Credit Card Data, Benchmarking and Beyond, Federal Reserve FEDS 2026-071
year: 2026
url: https://www.federalreserve.gov/econres/feds/files/2026071pap.pdf
checked: 2026-12-25
tags: [nowcast, card-data, consumption, states, counties]
---

## What they did

The authors added up monthly spending on all credit cards that 13 large US banks report to the Federal Reserve, from 2014
on, for the nation, the states and more than 3,000 counties. They compared it with official consumption, state by state
and year by year.

## What they found

- Pooling all states and years looks excellent (87% explained), but that is mostly the national ups and downs that all
  states share.
- Within one year the link between states is weak: 12% to 29% in 2015-2018, zero in 2019. Only in the pandemic years
  2020 and 2021, when places really were hit differently, does it reach 52% and 33%.
- Levels work: a county's share of card spending matches its share in the five-yearly business census (91% explained).

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| monthly national consumption growth explained by card spending | 92 | % |  |  | US | 2014-2026 | 58% when March 2020 to March 2022 is left out |
| yearly growth differences between states explained by card spending | 19 | % | 0 | 52 | US | 2015-2024 | simple average of ten single years |
| same, all states and years pooled | 87 | % |  |  | US | 2015-2024 | mixes national swings with local ones |
| county shares of total spending explained by card spending | 91 | % |  |  | US | 2017 and 2022 | levels, not changes |

## Limits

Official state consumption is itself put together from several sources, so part of the gap may be error in the yardstick.
Cards belong to a person's home state, sales to the place of the shop. The county series has no official yearly figure to
be tested against.
