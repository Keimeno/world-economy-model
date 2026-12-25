---
id: field-trials-ghana-sweden
title: Models could not foresee what cash and messages would do in two real field trials; assuming no effect was usually closer
topic: language-models
questions: [accuracy, language-models]
level: [person, district]
places: [GH, SE]
kind: backtest
result: A payment of 200 kronor raised vaccination in Sweden by 4.7 points; four models trained on related trials predicted +45, +20, +8 and -5, and all of them did worse over the five Swedish measures than the guess "no effect".
meaning: Take the size of a policy effect only from real trials and studies, and make "no effect" the yardstick that any model estimate has to beat.
trust: B
trust_why: Preregistered, two trials with outcomes from official records, five models; a new preprint.
read: part
source: Batistoni, Beretta, Low, Niccoli and Duch, Synthetic Participants for Real Interventions, arXiv 2611.38608
year: 2026
url: https://arxiv.org/abs/2611.38608
checked: 2026-12-25
tags: [simulated-people, field-trial, effect-size, cash, behaviour]
---

## What they did

Two finished field trials on Covid vaccination served as the test: rural Ghana (by village, with cash and a health
message) and Sweden (by person, with a payment and four messages). Five models played every participant as released,
after training on related trials, after training on a pilot (20% of the trial), or on both.

## What they found

- Without pilot data vaccination rates were wrong by up to 75 points and effects changed sign and size from model to
  model.
- Typical error over the five Swedish effects: 8.0 to 19.1 points for models trained on related trials, 2.3 for "no
  effect". In Ghana "no effect" (10.2) beat six of nine models.
- Trained on the pilot, models copied the pilot's own effects, and did no better than the pilot's plain estimates.
- Models assumed that vaccination rises steeply with income and education; the real data hardly show that.
- Where the questionnaire asked about attitudes (Sweden), models predicted who would get vaccinated, but a four-question
  regression did as well.

## Predicted and actual

| case | who | made | predicted | actual | unit | verdict |
| --- | --- | --- | --- | --- | --- | --- |
| 200-kronor payment for a Covid vaccination, Sweden | four open models trained on related trials | 2026-11 | -5 to 45.1 | 4.7 | points more people vaccinated | spread useless |
| 200-kronor payment for a Covid vaccination, Sweden | GPT-4o as released | 2026-11 | 4.2 | 4.7 | points more people vaccinated | right, but the published result may have been in its training data |
| low cash payment for a Covid vaccination, rural Ghana | GPT-4o as released | 2026-11 | -5.5 | 13.3 | points more people vaccinated | wrong sign |
| low cash payment for a Covid vaccination, rural Ghana | four open models as released | 2026-11 | -39.2 to 11.2 | 13.3 | points more people vaccinated | two of four with the wrong sign |

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| typical error over five effects, models trained on related trials |  | percentage points | 8.0 | 19.1 | SE | 2021 | low and high are the best and worst of four models |
| typical error over five effects, guess of no effect | 2.3 | percentage points |  |  | SE | 2021 | GPT-4o 2.9 |
| typical error over three effects, guess of no effect | 10.2 | percentage points |  |  | GH | 2022 | GPT-4o 14.0 |
| largest error in the vaccination rate of a group, models as released | 75 | percentage points |  |  | SE | 2021 | Ghana 57 |

## Limits

One behaviour and two places. The Ghana trial is noisy: chance alone can produce a typical error of 14.3 points there.
One model came within 3 points on Ghana's low payment, perhaps because it had seen the study.
