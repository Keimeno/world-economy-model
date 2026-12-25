---
id: agent-model-parameters-unidentified
title: Nearly half of the agent-based models tested have a setting that no fitting method could recover
topic: agent-and-household-models
questions: [accuracy, build]
level: [person, firm]
places: [world]
kind: critique
result: In 10 of 21 published agent-based models at least one setting could not be recovered by any of nine methods, and 14 of 21 had at least one that was recovered badly.
meaning: Before we fit any behaviour setting, make fake data with known settings and check that we can find them again; what fails this test must come from published studies with its full range.
trust: B
trust_why: Peer-reviewed comparison of nine methods on 41 models with open code; the cut-offs for good and bad are the author's choice.
read: part
source: Carrella, No Free Lunch when Estimating Simulation Parameters, Journal of Artificial Societies and Social Simulation 24(2) 7
year: 2021
url: https://jasss.soc.surrey.ac.uk/24/2/7.html
checked: 2026-12-25
tags: [calibration, parameters, agent-based, method-comparison]
---

## What they did

Agent-based models have many free settings, and critics say they can fit anything. Carrella wanted to know which fitting
method works best, and so also measured which settings can be found at all. For 41 simulation models, 21 of them agent-based
ones from a public library, he makes artificial data with known settings and lets nine methods guess them back. A score of 1
means found exactly, 0 means no better than guessing the average.

## What they found

- 10 of the 21 agent-based models had at least one setting that stayed below 0.1 with every method, 14 had one below 0.3.
- No method wins everywhere. In 226 cases where a setting could be found, random forests (many decision trees that vote) did
  best 77 times, flexible regression curves 69 times, neural networks 33 times.
- Choosing the right method matters more than computing power. Going from the middle method to the best raised the score by
  0.23; running four times as many simulations raised it by 0.04.
- The best method can differ between two settings of the same model.

## Limits

- The test is friendly: the data come from the model itself. With real data, which no model fits exactly, results will be
  worse.
- Good recovery says that a setting can be measured, not that the model is right.
- A 2024 review by Pangallo and del Rio-Chanona agrees that comparisons of methods are "mostly inconclusive" and adds that
  the choice of which facts to match matters more ([arXiv 2412.16591](https://arxiv.org/abs/2412.16591)).

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Agent-based models with a setting no method can recover | 10 | of 21 |  |  | world | 2021 | score below 0.1 |
| Agent-based models with a setting that is recovered badly | 14 | of 21 |  |  | world | 2021 | score below 0.3 |
| Gain in score from the middle to the best method | 0.23 | score 0 to 1 |  |  | world | 2021 |  |
| Gain in score from four times as many runs | 0.037 | score 0 to 1 |  |  | world | 2021 | 1,250 to 5,000 runs |
