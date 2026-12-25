---
id: international-futures-replay
title: International Futures, the open model of 188 countries, could replay 1960 to 2000 only with the big events fed in by hand
topic: other-fields
questions: [build, accuracy, scale]
level: [world, country]
places: [world]
kind: model
result: Started in 1960 and left alone for 40 years, the model followed world population and growth fairly well once China's family policy, the oil shocks, the productivity slowdown and trade opening had been entered by hand.
meaning: The closest existing relative of our engine. Copy its public list of everything that had to be fed in, and also show the replay without that list, so that users see what no model could have known.
trust: C
trust_why: Unusually frank self-test by the model's author, but from 2006, without error figures and with several corrections by hand.
read: part
source: Hughes, Assessing the credibility of forecasts using International Futures (IFs) - verification and validation, Pardee Center working paper 2006.06.20
year: 2006
url: https://korbel.du.edu/wp-content/uploads/2026/06/Assessing-the-Credibility-of-Forcasts-using-International-Futures-IFs-Verification-and-Validation-2.pdf
checked: 2026-12-25
tags: [world-model, ifs, pardee-center, backtest, long-run, open-source]
scope: 188 countries; population, economy, education, health, energy, farming, environment, government, infrastructure, relations between states
detail: one-year steps to 2100 and beyond, more than 5,000 historical data series
open: partly
language: unknown
licence: called open source by the Pardee Center, no licence named on the pages read
tested: replay of 1960-2000 shown as charts for the world and large countries, no error figures published
---

## What they did

The model is kept at the University of Denver. For this test it was loaded with data for 1960, as far as they existed, and
then ran to 2000 without being reset to the real figures each year.

## What they found

- Resetting a model every year, as many tests do, only checks one-year forecasts and hides drift. This one was not reset.
- Population was easy. Growth was harder, because it depends on government decisions.
- What had to be entered: China's two- and one-child policy, the oil shocks, slower technical progress from about 1970,
  falling trade barriers, more or less economic freedom by region, and China's investment boom. After that some regions
  still needed corrections by hand, mostly Africa and the oil states.
- The author's own conclusion: over 40 years some forecasts will be very wrong, most often because of political choices,
  and for many countries large gaps remained.
- Starting data were the biggest job. For 1960 there were hardly any input-output tables.

## Limits

The replay also served to tune the model, so it is no independent test. The country count was 182 then and is
[188 today](https://korbel.du.edu/pardee/ifs_methodology_and_development/). I found no later test with error figures.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| countries in the model | 188 | countries |  |  | world | 2026 | 182 in 2006 |
| historical data series | 5000 | series | 5000 |  | world | 2026 | more than |
| length of the replay without reset | 40 | years |  |  | world | 1960-2000 |  |
