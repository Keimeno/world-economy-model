---
id: manifesto-project-dataset
title: The Manifesto Project codes what parties promise, sentence by sentence, for elections since 1945
topic: party-platforms
questions: [data, parties, language-models]
level: [country]
places: [world]
kind: dataset
result: It covers more than 1,000 parties in over 50 countries since 1945 (its host now says over 1,400 parties in 67 countries), with each programme split into sentences and sorted into policy categories.
meaning: Take programme texts and past positions from here for backtests, keep our own copy of the version we used, and do not depend on the site, which was offline when we checked.
trust: B
trust_why: The standard source in the field for decades, but the category shares measure attention, not amounts of money, and we could not open the project site.
read: part
source: Manifesto Project (WZB Berlin and IfDem Göttingen), Manifesto Project Dataset, version 2024a, and Manifesto Corpus, version 2025-1
year: 2024
url: https://doi.org/10.25522/manifesto.mpds.2024a
checked: 2026-12-25
tags: [manifesto, party-positions, dataset, text-corpus]
coverage: over 1,400 parties in 67 countries (host page 2026), five continents
detail: share of each programme per policy category (142 codes in the current codebook), plus coded sentences and full texts
span: 1945 to today
updated: once a year; latest versions seen: 2024a (data) and 2025-1 (corpus)
vintages: yes, numbered versions stay available
licence: unknown (terms are on the project site, which was offline)
access: api (R package manifestoR)
key: yes
---

## What they did

Trained coders split each election programme into short statements and give each one a policy category. The main data
set holds the share of every category per programme. The corpus holds the texts themselves with their codes.

## What they found

- Coverage is the widest there is for programmes: from 1945 on, five continents, updated once a year.
- The R package manifestoR reads both and can list and load earlier versions, so a backtest can use the data as they stood.
- In late 2026 the [host's page](https://wzb.eu/en/research/dynamics-of-political-systems/center-for-civil-society-research/projects/the-manifesto-project) says the project website is offline as a security precaution.

What it can do for us: find past programmes, check whether a language model reads them as experts did, and measure how far
apart parties are. What it cannot do: tell us how large a promised tax cut is.

## Limits

The categories say how much a party talks about a subject and in which direction. The licence was not visible, because the
terms are on the site that is offline. Counts differ between pages. The alternative for countries without programmes is the
[leader ideology data](herre-2026-ideology-in-182-countries.md) for 182 countries.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| parties covered | 1400 | parties |  |  | world | 1945-2026 | over; host page 2026; the 2024 record says over 1,000 |
| countries covered | 67 | countries |  |  | world | 1945-2026 | over; host page 2026; the 2024 record says over 50 |
| manifestos covered in the 2019 version | 4456 | manifestos |  |  | world | 1945-2019 | 738 elections, 1,133 parties |
