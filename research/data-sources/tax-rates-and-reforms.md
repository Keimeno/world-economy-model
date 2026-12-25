---
id: tax-rates-and-reforms
title: Tax rates are easy to get, lists of past tax reforms are not
topic: data-sources
questions: [data, parties]
level: [country, household, firm]
places: [world]
kind: dataset
result: The OECD serves income, payroll and company tax rates without a key, while the IMF's list of 3,462 dated tax changes in 23 countries ends between 2014 and 2019 and its old links are dead.
meaning: Load rates and thresholds from the OECD, and build our own dated list of tax changes for the countries and years we backtest.
trust: B
trust_why: Official rates; the reform list is one careful project described in two IMF papers.
read: part
source: IMF Working Paper 22/199, Cross-Country Evidence on the Revenue Impact of Tax Reforms (database by Amaglobeli and others, 2018), and OECD tax tables
year: 2022
url: https://www.imf.org/-/media/files/publications/wp/2022/english/wpiea2022199-print-pdf.pdf.md
checked: 2026-12-25
tags: [tax, reforms, tax-rates]
coverage: OECD members and partners for rates; 23 advanced and emerging economies for reforms
detail: rates and thresholds by income level; reforms by tax, direction, date and size of rate change
span: reforms over about four decades, to between 2014 and 2019 depending on the country
updated: reform list last extended in version 4.0 (2022 paper); rates table by table
vintages: not given
licence: OECD CC BY 4.0; reform list free with credit to IMF, OECD and the tax institute IBFD
access: api, file
key: no
---

## What they did

The IMF and a tax institute read more than 900 OECD country reports and 37,000 news items and noted each change to six taxes: when it was
announced, when it started, up or down, rate or base, large or small.

## What they found

- 52% of changes start in the year they are announced, 41% one year later and 7% later still. A simulated programme should
  therefore phase taxes in instead of starting everything on day one.
- About 80% of rate changes come with their size in points.
- The OECD tables cover income tax brackets, payroll charges, average and marginal rates and company tax.

## Limits

The file link from 2018 gave "not found" and the planned website does not answer, so the list may have to be requested. Rates alone do
not show who pays: that needs the household tax model.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| tax changes that start in the year of announcement | 52 | % of changes |  |  | world | about 1980-2019 | 23 countries, IMF list version 4.0 |
| tax changes that start one year later | 41 | % of changes |  |  | world | about 1980-2019 | 23 countries, IMF list version 4.0 |
