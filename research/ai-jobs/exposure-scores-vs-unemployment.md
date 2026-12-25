---
id: exposure-scores-vs-unemployment
title: Single automation scores said almost nothing about who became unemployed from 2010 to 2020
topic: ai-jobs
questions: [ai, accuracy, build]
level: [person, region, country]
places: [US]
kind: backtest
result: The Frey and Osborne score explained 0.1% of the differences in unemployment risk between US occupations, the best single score 10.7%; all scores together lifted a full model from 57.9% to 76.2%.
meaning: Never let one exposure score drive job losses; combine several, keep region, season and skills in the model, and test it against unemployment records.
trust: B
trust_why: Peer reviewed and built on every state's unemployment records, but it ends before generative AI and the combined model may partly fit noise.
read: part
source: Frank, Ahn and Moro, AI exposure predicts unemployment risk, PNAS Nexus 4(4), 2025, read as the 2023 preprint
year: 2025
url: https://arxiv.org/abs/2308.02624
checked: 2026-12-25
tags: [exposure, frey osborne, unemployment, validation]
---

## What they did

They collected monthly claims from all US state unemployment offices by last occupation, 2010 to 2020, and turned them
into a risk of being unemployed per occupation, state and month (140,274 observations). Then they asked which of a dozen
published automation and AI scores predict that risk, alone and together, also on data left out of the fitting.

## What they found

- The scores do not even agree with each other: on average one explains 11% of another.
- Alone they fail. Frey and Osborne (the 47% study): 0.1%. Computer use: 1.3%. Best: Arntz and others, 10.7%.
- Together they explain 29.1%. Added to a model with skills, education, state, month and year they add 18.3 points.
- Which score works best differs by state and by occupation.

## Limits

The period ends in 2020, so it tests earlier scores and earlier technology. Prediction is not cause: the scores may pick
up other traits of the jobs. Later work with the same records finds that exposed jobs got worse before ChatGPT
([exposed-jobs-fell-before-chatgpt](exposed-jobs-fell-before-chatgpt.md)).

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| unemployment risk explained by Frey and Osborne score | 0.1 | % of variation |  |  | US | 2010-2020 | by occupation, state and month |
| unemployment risk explained by best single score | 10.7 | % of variation |  |  | US | 2010-2020 | Arntz and others |
| unemployment risk explained by all scores together | 29.1 | % of variation |  |  | US | 2010-2020 | scores only |
| unemployment risk explained by model without scores | 57.9 | % of variation |  |  | US | 2010-2020 | skills, education, state, month, year |
| unemployment risk explained by model with all scores | 76.2 | % of variation |  |  | US | 2010-2020 | 18.3 points more |
| average fit between two scores | 11.1 | % of variation |  |  | US | 2010-2020 | the closest pair reaches 49.4 |
