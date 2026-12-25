---
id: fixed-tests-for-every-climate-model
title: A climate model counts in the world comparison only after it has run the same five fixed tests as all others
topic: other-fields
questions: [build, accuracy]
level: [world]
places: [world]
kind: method
result: Before any other result is used, each model must deliver four standard experiments and a replay of 1850 to 2014, together about 1,000 simulated years, in one shared file format.
meaning: Give our engine a fixed entry exam that every version must pass again, namely an unchanged world, one standard shock per lever and a replay of history, stored in one format and scored by one script.
trust: B
trust_why: Open, peer-reviewed rules by the committee that runs the comparison; the paper explains the design and does not measure how much it improved the models.
read: part
source: Eyring and others, Overview of the Coupled Model Intercomparison Project Phase 6 (CMIP6) experimental design and organization, Geoscientific Model Development 9, 1937-1958
year: 2016
url: https://gmd.copernicus.org/articles/9/1937/2016/gmd-9-1937-2016.pdf
checked: 2026-12-25
tags: [climate, model-comparison, test-suite, standards, documentation]
---

## What they did

Since the mid-1990s climate groups have run the same experiments and shared the results. For the sixth round the committee
asked all groups what had gone wrong and redesigned the rules.

## What they found

- **A small fixed core.** Four experiments never change between rounds: recent decades with measured sea temperatures, a
  long run without any outside change, carbon dioxide suddenly multiplied by four, and carbon dioxide rising 1% a year. A
  replay of 1850 to 2014 comes on top. The two simple shocks show how strongly a model reacts, which makes models and
  versions comparable over decades.
- **Extra questions are optional and ranked.** The core was kept small because the wish list had overloaded the groups. An
  extra set of experiments needed a clear question, an analysis plan and about 8 groups willing to run its top tier.
- **The same labels everywhere.** Files, names and model descriptions follow shared vocabularies, so differences between two
  versions can be looked up.
- **Automatic scoring.** The plan is that standard packages run whenever new results arrive, so that old mistakes in new
  versions are seen early.

## Limits

The paper calls the project a success and gives no figure for it. Models that share code also share mistakes, so agreement
between them is weaker proof than it looks (our remark, not the paper's).

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| minimum length, recent decades with measured sea temperatures | 36 | years |  |  | world | 1979-2014 |  |
| minimum length, run without outside change | 500 | years |  |  | world | 2016 | shows the model's own drift and swings |
| minimum length, sudden fourfold carbon dioxide | 150 | years |  |  | world | 2016 |  |
| minimum length, carbon dioxide rising 1% a year | 150 | years |  |  | world | 2016 |  |
| replay of history | 165 | years |  |  | world | 1850-2014 | one run required, three advised |
| optional sets of experiments accepted | 21 | sets |  |  | world | 2016 | about 190 experiments, 40,000 simulated years |
| groups needed to accept a new set | 8 | groups |  |  | world | 2016 | about eight |
