---
id: ilostat
title: The ILO has the widest set of job statistics, including its own estimates
topic: data-sources
questions: [data, ai]
level: [world, country, sector]
places: [world]
kind: dataset
result: ILOSTAT offers about 500 tables on jobs, wages and hours for countries worldwide, free, refreshed every Sunday and readable without a key.
meaning: Use it for jobs by sector and occupation outside the rich countries, and mark which figures are ILO estimates rather than counts.
trust: B
trust_why: Official source, but many series are estimates, and the main site refused automated reading.
read: part
source: International Labour Organization, ILOSTAT bulk download guide (2024), rights page and own test call
year: 2024
url: https://webapps.ilo.org/ilostat-files/Documents/ILOSTAT_BulkDownload_Guidelines.pdf
checked: 2026-12-25
tags: [jobs, wages, occupations, unemployment]
coverage: all countries, plus world regions and income groups for some tables
detail: country by sex, age, sector and occupation
span: from 1938 for the oldest series, with projections of the main job figures
updated: once a week, on Sundays
vintages: not given
licence: CC BY 4.0 for data published since 3 May 2023; survey records of single people are excluded
access: api, file
key: no
---

## What they did

The ILO collects labour force surveys and official job figures, brings them to common definitions and fills gaps with models for
world and regional totals.

## What they found

- Files come either by indicator (about 500) or by country (about 700 files), with a list of contents for each.
- Our test call returned Germany's jobless rate for 2023 to 2025 without a key.
- Occupations use the international job code, which links directly to the ILO's own scores for exposure to AI.

## Limits

Series that end in the future are projections. Country coverage by year is uneven, and each number names the survey behind it, so
keep that column. Data published before May 2023 do not automatically carry the open licence.
