---
id: fred-alfred
title: The best archive of old US figures forbids storing them and using them for AI
topic: data-sources
questions: [data, accuracy]
level: [country]
places: [US]
kind: dataset
result: ALFRED shows US figures as they were on any past date and adds releases within about one business day, but its terms forbid storing or caching the data and training software on them.
meaning: Look figures up there by hand, and take old US editions for the engine from the OECD table of editions or the Philadelphia Fed instead.
trust: A
trust_why: Run by the Federal Reserve Bank of St. Louis; the terms were read on its own site.
read: part
source: Federal Reserve Bank of St. Louis, FRED terms of use and ALFRED help page
year: 2026
url: https://fred.stlouisfed.org/legal/terms/
checked: 2026-12-25
tags: [old-editions, licence, gdp, backtest]
coverage: United States
detail: single national series, chosen by code
span: not given on the pages we read
updated: within about one business day of a release
vintages: yes, every version is stored with its release date
licence: personal, non-commercial and educational use; commercial use needs written consent; no storing, caching or AI training
access: api, file
key: yes
---

## What they did

The bank copies economic series from many sources. ALFRED is the archive behind FRED: it keeps each version of a series with the
date on which it became public.

## What they found

- For US backtests the content is ideal: any series can be read as of any date.
- The terms are not. They forbid keeping copies of the content and using it to develop or train software, language models included.
- Some series belong to others and are marked in three classes. Those marked public domain or "citation required" may be used
  inside a company.

## Limits

The free alternative is the Philadelphia Fed's real-time data set: snapshots of the main US figures, renewed at the end of each
month, with first, second and third published values. Its terms of use were not read. The US statistics office BEA also keeps
its earlier estimates.
