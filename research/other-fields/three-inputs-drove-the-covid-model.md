---
id: three-inputs-drove-the-covid-model
title: The COVID-19 model that helped change Britain's policy had 940 inputs, and three of them caused half or more of its uncertainty
topic: other-fields
questions: [accuracy, build]
level: [country]
places: [GB]
kind: critique
result: Varying 19 inputs within reasonable bounds tripled the relative uncertainty from input to output, and allowed, with low probability, five to six times more deaths than the published figure for the same scenario.
meaning: Never publish a single line. Vary all uncertain inputs together (3,000 runs were enough here), name the three that matter most, and compare the whole range with what happened later.
trust: B
trust_why: Peer-reviewed re-run of the open code with help from the model's authors, for two scenarios.
read: part
source: Edeling and others, The impact of uncertainty on predictions of the CovidSim epidemiological code, Nature Computational Science 1 (author version)
year: 2021
url: https://ir.cwi.nl/pub/30948/30948.pdf
checked: 2026-12-25
tags: [epidemics, covidsim, sensitivity, uncertainty, imperial-college, reproducibility]
---

## What they did

Imperial College's Report 9 of March 2020 helped to turn British policy. A Dutch, British and Polish team took its model as
given, counted 940 inputs, tried 60 of them, kept the 19 that mattered and ran the model 3,000 times per scenario on a
supercomputer.

## What they found

- Uncertainty grew threefold in one scenario and twofold in the other on the way from inputs to deaths.
- Three inputs explained about 50% and 67% of the spread: how well distancing works, how late isolation starts, and the
  time until an infected person infects others. People's behaviour mattered most, geography little.
- Report 9's figure sat at the low edge of the middle 68% range. A single line hides that.
- Even the wide range did not contain the real deaths well, probably because the epidemic had started earlier than assumed.
  So wrong assumptions about the situation outweighed all the inputs that were varied.

## Limits

Both sides of the debate have a point. The code was attacked as unreliable, yet an independent
[Cambridge check](https://www.cam.ac.uk/research/news/codecheck-confirms-reproducibility-of-covid-19-model-results) got the
report's numbers again, mostly within 5%. An
[Edinburgh team](https://www.ebi.ac.uk/europepmc/webservices/rest/PMC7536648/fullTextXML) found, looking back, that it would
have forecast well with 3 to 3.5 infections per case at the start instead of 2.4 to 2.6. The report's authors had not
claimed to forecast the following months. The code was not public at first, which cost trust.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| inputs of the model | 940 | inputs |  |  | GB | 2020 | 60 tested, 19 kept |
| growth of relative uncertainty from input to output | 3 | times | 2 | 3 | GB | 2020 | two scenarios |
| share of the spread explained by three inputs | 50 | % | 50 | 67 | GB | 2020 | two scenarios |
| runs per scenario | 3000 | runs |  |  | GB | 2021 |  |
| difference between published and independently repeated numbers | 5 | % |  | 5 | GB | 2020 | mostly below, Cambridge check of Report 9 |
