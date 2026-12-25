---
id: validating-simulated-subjects
title: That simulated people matched real ones once does not make them evidence the next time
topic: language-models
questions: [accuracy, build, language-models]
level: [person]
places: [world]
kind: review
result: Models reproduced up to 81% of real main effects but also reported effects in up to 83% of cases where people showed none; adding 100,000 simulated decisions to 10,000 human ones was worth only about 13% more human data.
meaning: Use simulated answers to draft questions and never as evidence; where a model labels data for us, hand-check a random sample and correct the estimate for its errors.
trust: B
trust_why: Careful review that cites its sources for every figure; no new experiment.
read: part
source: Hullman, Broska, Sun and Shaw, This human study did not involve human subjects - Validating LLM simulations as behavioral evidence, arXiv 2602.15785
year: 2026
url: https://arxiv.org/html/2602.15785
checked: 2026-12-25
tags: [simulated-people, validation, false-positives, calibration]
---

## What they did

They sorted the ways in which researchers justify simulated participants (drawing on a collection of 53 studies) and
asked what each can support. They compare "it matched before" with statistical correction, in which a smaller human
sample measures and removes the model's error.

## What they found

- Matching results in one setting give no guarantee in another. Only one of the reviewed studies tested the model on
  truly new situations.
- Known faults: effects too large, too little spread, results on sensitive topics that replicate far less often (42%
  against 77%), memory of published studies.
- Labels that are 90% right can still bias a later calculation by about 30%, and the stated error range then holds the
  truth only about 40% of the time.
- Statistical correction is valid under stated assumptions, but the gain is small so far (13% to 14% more effective
  data).
- Safe use: trying out questions and designs before asking people.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| real main effects reproduced by models, best case | 81 | % |  |  | world | 2025 | 156 psychology experiments, Cui and others |
| null results that models turned into an effect, worst case | 83 | % |  |  | world | 2025 | same source |
| bias in a later calculation when model labels are 90% right | 30 | % |  |  | world | 2024 | Egami and others |
| extra effective data from 100,000 simulated decisions on top of 10,000 real ones | 13 | % |  |  | world | 2025 | Broska and others |

## Limits

The figures come from other papers. The authors are open to simulation as a design aid and note that human studies are
often too small and noisy themselves.
