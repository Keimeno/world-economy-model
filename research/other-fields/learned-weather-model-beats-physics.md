---
id: learned-weather-model-beats-physics
title: A model that learned from 40 years of weather beat the best physics forecasts on 97% of measures
topic: other-fields
questions: [accuracy, build]
level: [world]
places: [world]
kind: backtest
result: GenCast scored better than the European physics ensemble on 97.2% of 1,320 measures for 2019 and makes a 15-day forecast in about 8 minutes on one chip.
meaning: Learned models win where decades of dense, repeated data exist. Economies do not offer that, so keep plain calculations as the core and use learning to copy our own slow runs or to correct known errors.
trust: B
trust_why: Peer-reviewed and tested on a year it had not seen, but built and tested by the vendor; the European weather centre reports similar gains for its own learned model.
read: part
source: Price and others (Google DeepMind), Probabilistic weather forecasting with machine learning, Nature
year: 2024
url: https://pmc.ncbi.nlm.nih.gov/articles/PMC11666454/
checked: 2026-12-25
tags: [weather, machine-learning, speed, ensembles, gencast]
---

## What they did

GenCast was trained on a reconstruction of the world's weather from 1979 to 2018 and then made 50 different forecasts for
each start in 2019. The rival was the 50-run physics ensemble of the European weather centre.

## What they found

- Better on 97.2% of 1,320 combinations of variable, height and distance, and on 99.6% beyond 36 hours.
- The spread of its 50 forecasts matched its errors closely. A test version built around one single answer was far too
  sure of itself.
- Forecasts of extreme heat, cold and wind were worth more to a user at 1, 5 and 7 days. Wind power forecasts improved by
  about 20% up to two days ahead.

## Limits

The starting state still comes from a physics system. Rain was left out of the main result because the training data are
weak there. The comparison ran on a coarser grid than the physics model uses today.

The [European centre](https://www.ecmwf.int/en/about/media-centre/news/2025/ecmwfs-ensemble-ai-forecasts-become-operational)
put its own learned ensemble to work in July 2025: 51 runs, up to 20% better on some measures, more than 10 times faster
and about 1,000 times less energy. It keeps the physics model for starting states and fine detail (9 km against 31 km).

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| measures on which the learned model was better | 97.2 | % of 1,320 |  |  | world | 2019 | against the European physics ensemble |
| same, beyond 36 hours | 99.6 | % |  |  | world | 2019 |  |
| time for one 15-day forecast | 8 | minutes |  |  | world | 2024 | one cloud chip (TPU v5), runs can go side by side |
| training data | 40 | years |  |  | world | 1979-2018 | tested on 2019 |
| gain in wind power forecasts, up to two days ahead | 20 | % |  |  | world | 2019 | smaller error score than the physics ensemble |
