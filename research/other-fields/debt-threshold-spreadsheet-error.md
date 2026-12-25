---
id: debt-threshold-spreadsheet-error
title: The claim that growth collapses above 90% public debt came from missing years, odd weights and a spreadsheet slip
topic: other-fields
questions: [accuracy, parties, build]
level: [country]
places: [world]
kind: critique
result: With all data, rich countries with public debt above 90% of GDP grew by 2.2% a year from 1946 to 2009, not by -0.1% as published.
meaning: Build no debt threshold into the engine, decide on purpose how countries and years are weighted, and let a second person rebuild every key number from the raw data.
trust: B
trust_why: Refereed re-calculation from the original spreadsheet; the first authors accept the slip but defend their medians and their main point.
read: part
source: Herndon, Ash and Pollin, Does high public debt consistently stifle economic growth? A critique of Reinhart and Rogoff, Cambridge Journal of Economics
year: 2013
url: https://content.csbs.utah.edu/~mli/Economics%207004/Does_High_Public_Debt_Consistently_Stifle_Economic_Growth__CJE_version.pdf
checked: 2026-12-25
tags: [failure, public-debt, growth, spreadsheet, replication, weighting]
---

## What they did

Reinhart and Rogoff's paper of 2010 was quoted in the US Congress and in many newspapers in the debate on public saving. The
authors got the original spreadsheet and repeated each step.

## What they found

- Three choices and mistakes added up: years left out for three countries, a formula that skipped five of twenty countries,
  and the same weight for every country however long its debt was high. One bad year in New Zealand counted as much as 19
  years in Britain.
- Each alone changed the result by only 0.3 points. Together they turned 2.2% into -0.1%.
- Growth is still lower with high debt (3.2% at 60 to 90%, 2.2% above), but there is no cliff.

## Limits

Reinhart and Rogoff answered that they had always stressed the median, with a gap of about 1 point. The corrected figures say
nothing about cause: slow growth also raises debt.

## Predicted and actual

| case | who | made | predicted | actual | unit | verdict |
| --- | --- | --- | --- | --- | --- | --- |
| average growth of rich countries with public debt above 90% of GDP | Reinhart and Rogoff | 2010 | -0.1 | 2.2 | % a year, 1946-2009 | wrong, corrected with the same data |

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| average growth, public debt up to 30% of GDP | 4.2 | % a year |  |  | world | 1946-2009 | 20 rich countries, corrected |
| average growth, public debt 30-60% of GDP | 3.1 | % a year |  |  | world | 1946-2009 | corrected |
| average growth, public debt 60-90% of GDP | 3.2 | % a year |  |  | world | 1946-2009 | corrected |
| average growth, public debt above 90% of GDP | 2.2 | % a year |  |  | world | 1946-2009 | corrected; -0.1 as published |
