---
id: ai-exposure-scores
title: Seven scores agree on which jobs AI touches, less on how strongly
topic: data-sources
questions: [data, ai]
level: [person, sector]
places: [US, world]
kind: dataset
result: Seven published scores agree whether an occupation is exposed to AI but differ on how much, most of all for highly exposed jobs, and the ILO counts one in four workers worldwide in an exposed occupation.
meaning: Run the engine with at least two scores and show the spread, treat exposure as "could change" and never as "job lost", and take the ILO scores outside the United States.
trust: B
trust_why: Careful comparison with open data; most scores judge what is possible, not what happened.
read: part
source: Gimbel, Kendall and Kulsakdinun, Labor Market AI Exposure: What Do We Know?, The Budget Lab at Yale
year: 2026
url: https://budgetlab.yale.edu/sites/default/files/page_to_pdf/1347/publication_1347.pdf
checked: 2026-12-25
tags: [ai, occupations, exposure, tasks]
coverage: US occupations; ILO scores for all countries by the international job code
detail: occupation, partly task
span: scores made between 2020 and 2025, each for one point in time
updated: irregular
vintages: each score is a single release
licence: the most used set (OpenAI authors, 2023) is under the MIT licence; ILO data CC BY 4.0; Yale comparison file without a stated licence
access: file
key: no
---

## What they did

The Budget Lab set seven scores side by side. Four come from people or a language model rating tasks, one from abilities, one from real use of
an assistant and one from patents. It measured how far they spread for each occupation.

## What they found

- Plumbers are low on every score. Computer programmers are high on all, but between the 88th and the 99th place out of 100.
- Office, computer, legal and sales jobs combine high exposure with much disagreement. Exposure rises with pay.
- The ILO's 2025 scores: 34% of jobs in rich countries and 11% in poor ones are exposed to some degree.
- The most cited score, from 2023, says 80% of US workers have at least a tenth of their tasks exposed and 19% at least half.

## Limits

A 2026 review of these scores warns that they show what models could do in early 2023, for US jobs, with work cut into separate tasks.
They say nothing about cost, demand or whether a firm acts. For our engine they set where AI can bite, not how hard.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| jobs with some exposure to generative AI | 25 | % of employment | 11 | 34 | world | 2025 | ILO; low is poor countries, high is rich countries |
| jobs in the highest exposure group | 3.3 | % of employment | 2.4 | 4.7 | world | 2025 | ILO; low is men, high is women |
| workers with at least half of their tasks exposed | 19 | % of workers |  |  | US | 2023 | Eloundou and others, as cited in a 2026 review |
