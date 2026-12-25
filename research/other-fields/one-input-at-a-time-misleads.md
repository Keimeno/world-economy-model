---
id: one-input-at-a-time-misleads
title: Changing one input at a time misses nearly everything a model can do, yet a third of highly cited studies do just that
topic: other-fields
questions: [build, accuracy]
level: [world]
places: [world]
kind: review
result: Among 280 highly cited studies 34% changed one input at a time and 41% changed them together; with ten inputs the first way leaves more than 99.75% of the possible combinations untouched.
meaning: Vary all uncertain effect sizes at once, report the few that drive the result, and treat odd results in these runs as a hunt for bugs.
trust: B
trust_why: Systematic review by leading authors of the method across many fields; I read the preprint, whose shares differ slightly from the journal version.
read: part
source: Saltelli and others, Why so many published sensitivity analyses are false, preprint of Environmental Modelling and Software 114
year: 2019
url: https://arxiv.org/pdf/1711.11359.pdf
checked: 2026-12-25
tags: [sensitivity, uncertainty, saltelli, model-quality, monte-carlo]
---

## What they did

Sensitivity analysis asks which uncertain input is to blame for the uncertainty of the result. The authors read 324 highly
cited papers from many fields and kept 280 that contained such an analysis or an uncertainty analysis.

## What they found

- 20% of the papers are clearly wrong (one at a time in a model that is not a straight line), 37% if papers with too little
  information are left out, and 65% if unclear papers count as flawed.
- Business and drug research were among the weakest fields (about 10 to 20% used the full method).
- Moving one input at a time makes a result look surer than it is and hides effects that appear only in combination.
- People avoid the honest way because the range often becomes uncomfortably wide.
- A full run through all inputs almost always uncovers bugs in the code.

## Limits

The authors promote their own method. The journal version gives 42% as the main figure (seen only in its summary).

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| studies that changed one input at a time | 34 | % of 280 |  |  | world | 2017 | 41% changed all together, 25% unclear or none |
| studies with a clearly flawed method | 37 | % | 20 | 65 | world | 2017 | depends on how unclear papers are counted |
| space of possibilities left out with ten inputs | 99.75 | % | 99.75 |  | world | 2017 | more than |
