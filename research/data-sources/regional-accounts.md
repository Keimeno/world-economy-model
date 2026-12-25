---
id: regional-accounts
title: Output and jobs by district exist for all of Europe and many OECD countries
topic: data-sources
questions: [data, scale]
level: [region, district, sector]
places: [EU, world]
kind: dataset
result: Eurostat has GDP, value added and jobs for every small region (NUTS 3, in Germany the Kreis) from 2000 to 2024, and the OECD table lists 732 large and 2,604 small regions in 58 countries and territories.
meaning: Break national results down with the sector mix of each region from these tables, and test the local model against the outcomes in them, which run two years behind.
trust: A
trust_why: Official statistics; we checked both lists of regions and years ourselves.
read: part
source: Eurostat, Regional economic accounts description and table of contents, and OECD, Gross domestic product by region
year: 2026
url: https://ec.europa.eu/eurostat/cache/metadata/en/reg_eco10_esms.htm
checked: 2026-12-25
tags: [regions, districts, gdp, jobs]
coverage: EU, EFTA and candidate countries (Eurostat); 58 countries (OECD)
detail: large region (NUTS 2) and small region (NUTS 3) with 6 to 10 broad sectors
span: 2000 to 2024 (Eurostat); from 1980 for some large regions, 1990 for small ones (OECD)
updated: once a year; first figures for large regions after 12 months, the rest after 24 months
vintages: no, and borders of regions change over time
licence: Eurostat free with credit, commercial use included for European countries; OECD CC BY 4.0
access: api, file
key: no
---

## What they did

National offices send Eurostat regional figures under common rules: output, jobs and people for large regions first, details and
small regions later. The OECD joins these with regions in its non-European members and some other countries.

## What they found

- By small region: GDP, value added by sector, employed people by sector, population and output per worker.
- By large region and sector there is even the share of firms using AI, for 2023 to 2025 in one table and 2026 in a new one.
- The EU's ARDECO set offers longer European series and short regional forecasts tied to the Commission's spring and autumn
  forecasts. Its home page was down when we checked and we found no licence.

## Limits

Six to ten sectors are too few for local AI effects. Combine these totals with national job files such as those of the German employment
agency. When borders change, countries have two years to send recalculated older figures.
