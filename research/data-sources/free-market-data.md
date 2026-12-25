---
id: free-market-data
title: Share prices and interest rates by country are free, index brands are not
topic: data-sources
questions: [data]
level: [world, country]
places: [world]
kind: dataset
result: The OECD serves monthly share price indices, long and short interest rates and exchange rates for up to 49 countries and the euro area without a key, while the S&P 500 in FRED covers ten years and may not be reproduced without written approval.
meaning: Do not collect single share prices; load monthly country indices and interest rates from the OECD and commodity prices from the World Bank, and buy no market feed.
trust: B
trust_why: Official monthly figures for most items; terms of the private sources are strict or missing.
read: part
source: OECD, Financial market indicators (own query); World Bank, Commodity Markets page; FRED, S&P 500 notes
year: 2026
url: https://www.worldbank.org/en/research/commodity-markets
checked: 2026-12-25
tags: [shares, interest-rates, commodities, exchange-rates, licence]
coverage: up to 49 countries and the euro area; world prices for commodities
detail: one index or rate per country and month; commodity prices by product
span: OECD 1950 to November 2026; World Bank commodity prices since 1960
updated: monthly
vintages: not needed, market prices are hardly revised
licence: OECD CC BY 4.0; World Bank under its open data terms (licence for these files not named on the page); S&P index needs written approval
access: api, file
key: no
---

## What they did

We looked for the cheapest way to cover shares, bonds and raw materials for many countries, and tested the services.

## What they found

- One OECD table covers seven items: share prices, long rates, two kinds of short rates, exchange rates and two measures of price
  competitiveness.
- The European Central Bank serves daily rates on euro area government bonds without a key (ten-year rate 3.30% on 23 December 2026).
- The World Bank updates its commodity file every month and publishes price forecasts in April and October.
- Longer history: US shares since 1871 (Robert Shiller, no licence stated) and yearly returns for 18 countries since 1870 (Macrohistory
  Database, non-commercial only).

## Limits

Not every country has every item for all years. Yahoo Finance is no way out: its terms forbid automated collection outside its own service
(read only in search results).
