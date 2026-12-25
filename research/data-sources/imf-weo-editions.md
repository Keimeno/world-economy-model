---
id: imf-weo-editions
title: The IMF's old country forecasts can still be read as they were at the time
topic: data-sources
questions: [data, accuracy]
level: [world, country]
places: [world]
kind: dataset
result: The IMF publishes figures and forecasts for 197 economies (April 2026) twice a year and keeps full editions back to April 1999, plus one file of key forecasts made since April 1990.
meaning: Use these editions as the forecast our engine has to beat in every country backtest, and ask the IMF for permission before a paid product shows the numbers.
trust: A
trust_why: Official source that many others have checked, and we tested old editions through an open service.
read: part
source: International Monetary Fund, World Economic Outlook database, questions-and-answers page and transition guide of April 2026
year: 2026
url: https://www.imf.org/en/publications/weo/frequently-asked-questions
checked: 2026-12-25
tags: [gdp, inflation, unemployment, public-debt, old-editions, forecasts]
coverage: 197 economies and country groups
detail: yearly figures per country for growth, prices, jobless rate, trade balance and public finances
span: 1980 to about five years ahead
updated: twice a year, April and October
vintages: yes, full editions since April 1999 and key forecasts since April 1990; DBnomics serves 34 editions (April 2008 to April 2025)
licence: free with credit to the IMF; commercial reuse and automated bulk downloads need IMF permission; no training of language models
access: api, file
key: no
---

## What they did

IMF country teams update their figures and forecasts for the April and October reports. The January and July updates come
without a database. In October 2025 the database moved to a new IMF data portal and switched to three-letter country codes.

## What they found

- Old editions stay online. DBnomics offers 34 of them by a free service without a key, from April 2008 to April 2025.
- Our test call worked: the October 2008 edition expected German growth of about zero for 2009.
- Public debt and budget balance are filled in the DBnomics copies only from the April 2010 edition onwards.

## Limits

DBnomics lacks the autumn 2011 edition and everything after April 2025, so newer editions have to come from the IMF.
The IMF's file of forecasts since 1990 is still online, but its server date is October 2022. The IMF terms ask for an email
before commercial reuse and forbid automated bulk downloads without permission.

## Predicted and actual

| case | who | made | predicted | actual | unit | verdict |
| --- | --- | --- | --- | --- | --- | --- |
| German growth in 2009 | IMF World Economic Outlook | 2008-10 | -0.002 | -5.55 | % real GDP, 2009 | missed the crisis; actual from the World Bank edition of 16 December 2026 |
