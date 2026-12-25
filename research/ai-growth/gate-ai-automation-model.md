---
id: gate-ai-automation-model
title: Epoch AI's GATE model predicts over 20% growth once 30% of tasks are automated, and its authors doubt the timing
topic: ai-growth
questions: [ai, build, accuracy]
level: [world]
places: [world]
kind: model
result: With default settings world output grows over 20% a year at about 30% of tasks automated and 23% in 2027; with three brakes added it is still 12% at 40%.
meaning: Borrow its chain from computing power to automated tasks, but never its default growth path, and show users which single input drives the result.
trust: C
trust_why: Open method and frank authors, but its near-term output is already far from reality and it has not been tested against data.
read: part
source: Epoch AI, GATE: An Integrated Assessment Model for AI Automation, arXiv 2503.04941, with documentation, a review by Ben Golub and the authors' own follow-up
year: 2025
url: https://epoch.ai/gate/docs
checked: 2026-12-25
tags: [ai, automation, compute, explosive-growth, model, critique]
scope: World economy, AI investment, automation and growth from 2025 on
detail: One region, one planner, tasks ranked by the computing power they need, no sectors or countries
open: partly
language: unknown
licence: unknown
tested: no; authors call the default of about 23% growth in 2027 very unlikely to be right
---

## What they did

Money buys chips and research. More effective computing power lets AI do harder tasks. Automated tasks raise output,
which pays for more chips. A single planner chooses investment. Users can change over 30 inputs in a web page.

## What they found

- Growth passes 20% a year when about 30% of tasks are automated and 30% a year at 50% to 70%.
- The model wants 25 trillion dollars of AI investment in 2025. Real spending was well below one trillion.
- The authors added three brakes (developers earn only part of the benefit, investors are unsure, workers cannot switch).
  Growth at 40% automation is then still 12%.
- The inputs that matter most are the computing power needed for full automation (10 to the power 36.5 operations), the
  share of that at which useful automation starts, and how research pays off.

## Limits

Reviewer Ben Golub praises the detail but criticises that the link between people and AI is one fixed number, that a
planner replaces the market, and that running costs are poorly justified
([review](https://epoch.ai/files/gate_review_ben_golub.pdf)). The authors concede that spreading of technology, robots,
rules and market power are missing ([follow-up](https://epoch.ai/gradient-updates/ai-and-explosive-growth-redux)).
Prices, wages and interest rates are not modelled.

## Effects

| lever | change | outcome | effect | unit | low | high | place | horizon | note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| share of tasks automated | 30% | world output growth | 20 | % per year |  |  | world | model default | more than 20 |
| share of tasks automated | 40%, with three brakes | world output growth | 12 | % per year |  |  | world | model with add-ons |  |
| share of tasks automated | 50% to 70% | world output growth | 30 | % per year |  |  | world | model default | more than 30 |

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| elasticity between tasks | 0.61 | elasticity |  |  | world | model default | from the setting rho = -0.65 |
| computing power needed for full automation | 36.5 | power of ten in operations |  |  | world | model default |  |
| tasks automated at the start | 10 | % |  |  | world | 2025 | model default |
| growth of software efficiency | 70 | % per year |  |  | world | 2025 | model default |
| growth of hardware efficiency | 27.5 | % per year |  |  | world | 2025 | model default |
