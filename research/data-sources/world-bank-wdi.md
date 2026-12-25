---
id: world-bank-wdi
title: The World Bank keeps 21 years of its country database, edition by edition
topic: data-sources
questions: [data, accuracy]
level: [world, country]
places: [world]
kind: dataset
result: World Development Indicators cover 217 economies with about 1,400 yearly indicators, and more than 120 dated editions from April 2005 to November 2026 can be downloaded.
meaning: Take the country basics (people, income, prices, trade, inequality) from here, and load the dated files when a backtest needs what was known then.
trust: A
trust_why: Official collection under an open licence, used and checked by many.
read: part
source: World Bank, World Development Indicators and its archive
year: 2026
url: https://datatopics.worldbank.org/world-development-indicators/wdi-archives.html
checked: 2026-12-25
tags: [gdp, population, prices, inequality, old-editions, country-data]
coverage: 217 economies and more than 40 country groups
detail: about 1,400 yearly indicators per country
span: 1960 to 2025 for the longest series
updated: several times a year; the live service was last updated on 16 December 2026
vintages: yes, dated files since April 2005 and a query tool with editions back to 1989
licence: CC BY 4.0, commercial use allowed; some series from other owners carry their own terms
access: api, file
key: no
---

## What they did

The World Bank collects yearly figures from national offices and international bodies and puts them into one table per
indicator. Every release is also stored as a file.

## What they found

- The service answers without a key. It returned German growth for 1960 to 2025 in one call.
- The archive page links to more than 120 dated files, each 36 to 80 MB. A query tool holds editions back to 1989.
- The licence is one of the clearest we found: CC BY 4.0, with exceptions marked per indicator.

## Limits

Yearly data only. The query tool for old editions is called a test version, was last refreshed in October 2025 and warns that
the same series code was reused with other base years, so levels from two editions must not be compared blindly.
