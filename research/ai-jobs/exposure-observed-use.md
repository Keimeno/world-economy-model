---
id: exposure-observed-use
title: Real AI use covers a fraction of what is possible, and shows no rise in unemployment so far
topic: ai-jobs
questions: [ai, data, build]
level: [person, sector]
places: [US]
kind: estimate
result: In computer and maths jobs 94% of tasks could be sped up but only 33% show up in real use; ten points more use go with 0.6 points less projected job growth for 2024 to 2034.
meaning: Keep "could be done" and "is being done" as two separate inputs, start scenarios from observed use, and let an adoption curve close the gap.
trust: C
trust_why: Written by an AI company from chats with its own product only, though the method is open and the findings are modest.
read: full
source: Massenkoff and McCrory, Labor market impacts of AI - a new measure and early evidence, Anthropic
year: 2026
url: https://www.anthropic.com/research/labor-market-impacts
checked: 2026-12-25
tags: [exposure, observed use, anthropic economic index, unemployment, young workers]
---

## What they did

They combined the Eloundou score with counts of what people actually ask the chatbot Claude to do at work, about 800 US
occupations. Use that replaces a task counts in full, use that helps with it counts half. Then they compared unemployment
in the most exposed quarter of jobs with jobs that have no exposure, before and after late 2022.

## What they found

- Highest covered jobs: programmers 75%, data entry 67%. About 30% of workers have zero coverage.
- Unemployment moved alike in both groups. A shift of about 1 point would have been visible.
- People aged 22 to 25 now start exposed jobs less often: down about half a point a month, 14% below 2022, just barely
  statistically significant. No such drop above age 25.
- Official growth projections are slightly weaker for jobs with more observed use. The Eloundou score alone shows no
  such link.

## Limits

One company's users are not all workers, and coders are over-represented. The base score reflects early-2023 models. The
young-worker result could also mean people stay in school or in their old job.

## Effects

| lever | change | outcome | effect | unit | low | high | place | horizon | note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| observed AI use | +10 points of task coverage | official projected job growth | -0.6 | percentage points |  |  | US | 2024-2034 | link with a projection, not with an outcome |
| AI exposure | top quarter of jobs against zero-exposure jobs | unemployment rate | 0 | percentage points | -1 | 1 | US | late 2022 to 2025 | no significant change; range is the size they could have detected |
| AI exposure | exposed jobs after late 2022 | share of 22- to 25-year-olds starting such a job | -14 | % |  |  | US | 2022 to 2025 | about half a point a month, borderline significant |

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| tasks that could be sped up, computer and maths jobs | 94 | % of tasks |  |  | US | 2025 | Eloundou score |
| tasks seen in real use, computer and maths jobs | 33 | % of tasks |  |  | US | 2025 | Claude only |
| workers in jobs with zero observed use | 30 | % of workers |  |  | US | 2025 |  |
