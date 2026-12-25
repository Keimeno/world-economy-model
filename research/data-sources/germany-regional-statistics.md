---
id: germany-regional-statistics
title: German district data are open, with three free collections to choose from
topic: data-sources
questions: [data, scale]
level: [region, district]
places: [DE]
kind: dataset
result: GENESIS-Online holds more than 300 federal statistics, the Regionaldatenbank goes down to districts and some municipalities, and INKAR offers about 600 ready indicators since 1995.
meaning: Start the local model for Germany with INKAR, because it uses one fixed set of district borders for all years, and add detail from the Regionaldatenbank.
trust: A
trust_why: Official statistics under a licence that allows commercial use.
read: part
source: Statistisches Bundesamt, GENESIS web service guide 5.1; Statistikportal; BBSR, INKAR
year: 2025
url: https://www.statistikportal.de/de/open-data
checked: 2026-12-25
tags: [germany, districts, regions, open-data]
coverage: Germany, states and districts (Kreise), for some topics municipalities
detail: people, work, income, housing, public finances, transport and environment
span: INKAR 1995 to 2023; other tables differ
updated: INKAR in summer 2025; other tables one by one
vintages: not given, plan our own dated copies
licence: Datenlizenz Deutschland 2.0, commercial use allowed if the source is named
access: api, file
key: yes
---

## What they did

The federal and state offices run GENESIS-Online and the Regionaldatenbank on the same software. The building and planning institute
BBSR collects indicators from many offices for its atlas INKAR.

## What they found

- INKAR recalculates all years to the borders of one date, so mergers of districts do not break the series.
- The websites need no account. The service does: every call except a first test needs a user name or a personal token.
- More than three calls at once can lead to old ones being stopped.

## Limits

INKAR has no documented service on the pages we read, only its website, whose certificate our tool did not accept. Results for
districts are still incomplete in the Regionaldatenbank. The figure for GENESIS (306 statistics) is from 2021.
