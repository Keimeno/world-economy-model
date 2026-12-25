---
id: oecd-revisions
title: The OECD keeps every monthly edition of key figures since 1999
topic: data-sources
questions: [data, accuracy]
level: [country]
places: [world]
kind: dataset
result: 335 monthly editions from February 1999 to December 2026 show GDP, spending, jobs, prices and trade as they stood at the time for 60 countries and groups.
meaning: Feed backtests from this table instead of today's figures, and fix in advance which edition counts as the actual outcome, because the two can differ by almost a full point of quarterly growth.
trust: A
trust_why: Official statistics; we queried the table ourselves without a key.
read: part
source: OECD, Short-term economic statistics revisions (table description and own queries on 25 December 2026)
year: 2026
url: https://sdmx.oecd.org/public/rest/dataflow/OECD.SDD.STES/DSD_STES_REVISIONS@DF_STES_REVISIONS/4.0?references=datastructure
checked: 2026-12-25
tags: [old-editions, revisions, gdp, backtest]
coverage: 60 areas, namely OECD members, large emerging countries and groups such as the euro area
detail: 22 monthly or quarterly measures, among them GDP and its parts, jobs, jobless people, prices, wages, output and trade
span: editions from February 1999 to December 2026
updated: every month
vintages: yes, the table consists of old editions
licence: CC BY 4.0, as for other OECD data
access: api
key: no
---

## What they did

Each month the OECD stores a copy of its main short-term figures. The table can be asked for one country, one measure and any
edition. Its stated purpose is to test forecasting models with what was known at the time.

## What they found

We asked for Germany. Growth in the first quarter of 2009 was first shown as -3.80% and is now shown as -4.70%. The money value
of GDP in the first quarter of 2008 was changed 29 times and now stands 4.2% higher than in the first edition.

## Limits

Only short-term national figures: no regions, no households, no public finances. Some changes come from new accounting rules
(large steps in the editions of September 2014 and September 2024), not from better information, so compare growth rates, not levels.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| GDP growth as first shown | -3.80 | % on the quarter before |  |  | DE | 2009-Q1 | edition of June 2009, own calculation from the table |
| GDP growth as shown today | -4.70 | % on the quarter before |  |  | DE | 2009-Q1 | edition of December 2026, own calculation from the table |
| GDP in money terms, change from first to latest edition | 4.2 | % |  |  | DE | 2008-Q1 | 624.25 to 650.60 billion euros, partly new accounting rules |
