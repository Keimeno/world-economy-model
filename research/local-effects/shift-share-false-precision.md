---
id: shift-share-false-precision
title: Studies that spread shocks by industry mix look far more certain than they are
topic: local-effects
questions: [accuracy, build]
level: [region, district]
places: [US]
kind: critique
result: Invented industry shocks with no effect at all still gave a "significant" local effect in up to 55% of 30,000 trials on 722 US areas instead of the 5% that a sound test allows.
meaning: Widen the range of every local effect size taken from an industry-mix study, use corrected ranges where they exist, and count places with the same industries as one case and not as many.
trust: B
trust_why: Large simulation with open method in a leading journal, confirmed by a second team working on the same problem.
read: part
source: Rodrigo Adão, Michal Kolesár and Eduardo Morales, Shift-Share Designs, Theory and Inference, Quarterly Journal of Economics 134(4)
year: 2019
url: https://arxiv.org/abs/1806.07928
checked: 2026-12-25
tags: [shift-share, bartik, uncertainty, china-shock, commuting-zones]
---

## What they did

The authors took real changes in jobs and wages from 2000 to 2007 in 722 US commuting zones and combined real local
industry shares with random numbers in place of industry shocks. By construction the shocks do nothing. They repeated this
30,000 times and counted how often normal statistics reported an effect. Then they built corrected error formulas and
applied them to known studies.

## What they found

- For the share of people with a job the false alarm rate was 48.5%, or 38.1% when errors are grouped by state. It was
  never below 16% for any outcome.
- The reason: two places with a similar industry mix are hit by the same unseen industry events, wherever they are.
- With the corrected formulas the false alarm rate falls to 4% to 9%.
- The China shock on US jobs survives, but its range grows from about -1.1 to -0.4 to about -1.7 to -0.4.
- With fewer industries the problem gets worse, which matters for our six broad sectors.

## Effects

| lever | change | outcome | effect | unit | low | high | place | horizon | note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| import competition from China | +$1,000 imports per worker | share of working-age people with a job | -0.77 | percentage points | -1.69 | -0.39 | US | 10 years | corrected range; usual range -1.12 to -0.42 |
| import competition from China | +$1,000 imports per worker | share of working-age people in manufacturing | -0.6 | percentage points | -1.01 | -0.36 | US | 10 years | corrected range |
| import competition from China | +$1,000 imports per worker | average weekly wage | -0.76 | % | -1.77 | -0.17 | US | 10 years | corrected range |

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| false alarms with made-up shocks, share of people with a job | 48.5 | % of trials |  |  | US | 2000-2007 | 38.1 when grouped by state; should be 5 |
| false alarms with made-up shocks, manufacturing jobs | 55.7 | % of trials |  |  | US | 2000-2007 | 44.8 when grouped by state |
| real spread of the estimate against the usual standard error | 2.7 | ratio |  |  | US | 2000-2007 | 2.00 against 0.73, share of people with a job |

## Limits

The correction needs many independent industry shocks of similar size. With few sectors or one dominant sector even the
new formulas raise too many false alarms. The paper is about the certainty of effects, not about their size.
