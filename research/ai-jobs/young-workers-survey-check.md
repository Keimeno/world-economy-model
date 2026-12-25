---
id: young-workers-survey-check
title: Public survey data show the same shift among young US workers at half the payroll size, mostly in 2026
topic: ai-jobs
questions: [ai, accuracy]
level: [person, country]
places: [US]
kind: estimate
result: The ratio of exposed to less exposed jobs among 22- to 25-year-olds was 9.2% lower in spring 2026 than before ChatGPT, where payroll data show 19%.
meaning: Use about 9% as the middle value for the US young-worker gap and 19% as the high end, and update it every quarter, because most of the shift is recent.
trust: C
trust_why: A one-author preprint, but with a plan fixed before the estimates, public data and a repeat calculation; the result leans on the newest months.
read: part
source: Bhardwaj, Young Workers and Generative-AI-Exposed Occupations, arXiv 2612.08082
year: 2026
url: https://arxiv.org/abs/2612.08082
checked: 2026-12-25
tags: [young workers, current population survey, replication, exposure]
---

## What they did

The author pooled 141 monthly files of the official US household survey (January 2015 to October 2026), fixed the
exposure groups on the year before ChatGPT, and compared ages 22 to 25 with ages 35 to 49. Method and periods were
written down before any estimate was made.

## What they found

- Main result: the young group's exposed-to-less-exposed ratio fell 9.0% relative to the older group's (95% range 3.2 to
  14.4%). Five exposure scores all give a negative result, and a test on 2015 to 2019 gives about zero.
- About 38% of that comes from older workers moving into exposed jobs.
- Year by year: -3.9%, -3.1%, -5.9%, then -12.1% for December 2025 to October 2026. Only the last one is clearly
  different from zero.

## Limits

The survey shows where people work, not who was hired, and cannot separate AI from interest rates or from the end of the
tech hiring boom. Against ages 50 to 64 the result is no longer clear. The base year was already below most of 2015 to
2019.

## Effects

| lever | change | outcome | effect | unit | low | high | place | horizon | note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| AI exposure | two most exposed fifths against the other three | employment ratio, ages 22 to 25 | -9.2 | % | -16.9 | -1.4 | US | Dec 2021-Nov 2022 to Apr-Jun 2026 | same dates as the payroll study, which finds -19 |
| AI exposure | two most exposed fifths against the other three | employment ratio, ages 22 to 25 against 35 to 49 | -9.0 | % | -14.4 | -3.2 | US | to Dec 2024-Oct 2026 | main, planned estimate |
| AI exposure | two most exposed fifths against the other three | employment ratio, ages 22 to 25 against 35 to 49 | -12.1 | % | -18.2 | -5.6 | US | to Dec 2025-Oct 2026 | latest year only |
