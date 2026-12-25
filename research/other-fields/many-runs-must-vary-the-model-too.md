---
id: many-runs-must-vary-the-model-too
title: Running a model many times works only if the model's own errors are varied too, not just the start
topic: other-fields
questions: [accuracy, build]
level: [world]
places: [EU, GB]
kind: review
result: In Europe's first weather ensembles, varying only the starting point gave too narrow a range by day 3 in the tropics and day 7 elsewhere; adding random model error improved tropical scores by about 4 days.
meaning: Draw starting data, effect sizes and the engine's own equations at random in every run, then check in backtests that the spread is as wide as our real misses. If it is narrower, widen it before publishing.
trust: B
trust_why: First-hand account by the designer of the system, with published measurements, written partly as personal memory.
read: part
source: Palmer, The ECMWF ensemble prediction system - looking back (more than) 25 years and projecting forward 25 years, arXiv 1803.06940
year: 2018
url: https://arxiv.org/pdf/1803.06940
checked: 2026-12-25
tags: [weather, ensembles, uncertainty, calibration, spread]
---

## What they did

The history of ensembles (many runs of one model with small differences) at the European weather centre, told by the
scientist who started them, from a first British system in 1985 to 2017.

## What they found

- One run can fail badly on a day when small errors grow fast. The storm of October 1987 in England was the lesson: a
  few such misses cost the whole system its credit.
- The first live system had 7 runs. For usable probabilities one needs 30 or more.
- Different starts were not enough. The range was too narrow, so the model looked surer than it was. Randomly disturbing
  the model's own calculations fixed much of that.
- Changing single settings was rejected: it keeps the possibly wrong formula and gives too little spread.
- The test for honesty is simple: average spread should equal average error. In 2017 the European system passed; the US
  and British ones were too narrow.
- Many runs are cheap to spread over processors. Halving the number of digits did not lower the skill.
- A user should act when the probability is higher than cost divided by avoidable loss.

## Limits

Seasonal rain forecasts were still far from reliable, because the models share the same flaws. More runs do not cure an
error that all runs have in common.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| runs in the first live ensemble | 7 | runs |  |  | GB | 1985 | monthly forecasts |
| runs needed for usable probabilities | 30 | runs | 30 |  | world | 1990s | minimum, more for rare events |
| day on which the range became far too narrow, tropics | 3 | days |  |  | world | early 1990s | only the start was varied |
| day on which the range became too narrow, middle latitudes | 7 | days |  |  | world | early 1990s | only the start was varied |
| gain from random model error | 4 | days of forecast range |  |  | world | 2000s | probability scores in the tropics |
