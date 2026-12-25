---
id: extraction-from-trials
title: Models copy numbers from papers correctly but miss many of them
topic: language-models
questions: [data, build, language-models]
level: [world]
places: [world]
kind: method
result: From 58 medical trials three models found 21% to 45% of the statistical results with a plain prompt and at best 76% with a tailored one, while 81% to 95% of the figures they did give were right.
meaning: Let a model draft the table of effect sizes, then have a second pass look for what is missing and a person confirm every number that enters the engine.
trust: B
trust_why: Measured against hand-made data for six published overviews; medicine only, and small models of 2025.
read: part
source: Li, Mathrani and Susnjak, What Level of Automation is Good Enough? A Benchmark of Large Language Models for Meta-Analysis Data Extraction, Research Synthesis Methods 2026, arXiv 2507.15152
year: 2025
url: https://arxiv.org/html/2507.15152v1
checked: 2026-12-25
tags: [reading, extraction, effect-size, meta-analysis, error-rate]
---

## What they did

58 randomised trials behind six published overviews (blood pressure, diabetes, bones and joints) were read by
GPT-4o-mini, Gemini 2.0 Flash and Grok-3. The models had to fill in study details, quality ratings and statistical
results. Four ways of asking were tried: plain, with self-check, three models merged by a fourth, and a prompt written
for each overview.

## What they found

- Omission is the main fault: 87.8% of all errors were missing entries, 10.3% wrong values, 1.2% too general, 0.7% wrong
  units.
- Statistical results are hardest. A prompt written for the topic raised the share found by 14.8 points on average;
  asking the model to check itself brought 1.8 points, merging three models 5.9.
- The authors' rule: study details can be automated with light checks, quality ratings need review, and every main
  effect must be confirmed by a person.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| statistical results found, plain prompt | 44.5 | % | 21.4 | 44.5 | world | 2025 | best of three models (Gemini 2.0 Flash) |
| statistical results found, prompt written for the topic | 76.0 | % | 38.1 | 76.0 | world | 2025 | best of three models (Gemini 2.0 Flash) |
| given statistical results that are right, prompt written for the topic | 95.2 | % | 81.4 | 95.2 | world | 2025 | best of three models |
| share of errors that are missing entries | 87.8 | % |  |  | world | 2025 |  |

## Limits

Medical trials report results in a standard way; economics papers do not, so expect worse. We found no such test for
economics. Figures inside charts were a particular problem. Newer models should miss less, but nobody has shown it on
this set.
