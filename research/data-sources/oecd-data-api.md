---
id: oecd-data-api
title: One open OECD service holds most inputs for rich countries, from tax rates to share prices
topic: data-sources
questions: [data, build, parties]
level: [country, region, sector, household]
places: [world]
kind: dataset
result: The OECD's free service lists 1,576 tables and answers without a key, among them national accounts, jobs, tax rates, job protection, market rules, house prices and interest rates.
meaning: Make this the main source for rich countries, because one format and one open licence cover most policy levers and outcomes, and keep our own cache to stay under 60 downloads an hour.
trust: A
trust_why: Official statistics; we read the full table list ourselves, but the licence and the limit only second-hand.
read: part
source: OECD, Data Explorer service, list of tables on 25 December 2026
year: 2026
url: https://sdmx.oecd.org/public/rest/dataflow/all/all/latest?detail=allstubs
checked: 2026-12-25
tags: [national-accounts, tax-rates, regulation, house-prices, jobs, api]
coverage: 38 member countries and many partners, depending on the table
detail: country, sector, household type and region, depending on the table
span: depends on the table; interest rates and share prices reach back to 1950
updated: table by table, all year round
vintages: partly, Economic Outlook editions 114 to 120 stay online and short-term figures have a table of old editions (see oecd-revisions)
licence: CC BY 4.0 with credit to the OECD, commercial use allowed; figures of the energy agency are excluded
access: api
key: no
---

## What they did

The OECD collects figures from its members and partners and publishes them in one public service. Since July 2024 its content
is open under CC BY 4.0.

## What they found

Tables that match our policy levers, each with its own code in the service:

- Taxes: income tax rates and thresholds, payroll charges, company tax rates, revenue by type of tax.
- Work: strictness of job protection, minimum wages, union membership, income after job loss compared with before.
- Rules for firms: product market regulation. Climate: yearly scores per policy.
- Forecasts: six earlier editions of the Economic Outlook next to the current one, number 120.

## Tables to load

| What | Code in the service |
| --- | --- |
| GDP and its parts, yearly | `DSD_NAMAIN10@DF_TABLE1` |
| income tax brackets, company tax rates | `DSD_TAX_PIT@DF_PIT_CENT`, `DSD_TAX_CIT@DF_CIT` |
| income after job loss, minimum wages in real terms | `DSD_TAXBEN_NRR@DF_NRR`, `DSD_EARNINGS@RMW` |
| strictness of job protection, market rules | `DSD_EPL@DF_EPL`, `DSD_PMR@DF_PMR` |
| share prices, interest and exchange rates | `DSD_STES@DF_FINMARK` |
| house prices, GDP by region, climate scores | `DSD_AN_HOUSE_PRICES@DF_HOUSE_PRICES`, `DSD_REG_ECO@DF_GDP`, `DSD_CAPMF@DF_CAPMF` |

## Limits

The OECD website refuses automated reading, so the licence comes from a university library page and the limit of 60 downloads an
hour from search results. Very large queries are refused: ask country by country. We did not check how complete each table is.
