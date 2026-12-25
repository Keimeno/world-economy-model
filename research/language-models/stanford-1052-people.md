---
id: stanford-1052-people
title: A persona built from age, gender, race, ideology and party is no better than guessing the most common answer; two hours of interview help but do not remove the distortions
topic: language-models
questions: [accuracy, scale, language-models]
level: [person]
places: [US]
kind: backtest
result: Given only a person's background, the model matched 60.4% of their survey answers, against 59.3% for always guessing the most common answer, 72.8% with a long interview and surveys, and 79.5% for people repeating themselves two weeks later.
meaning: Personas made from a few background traits add nothing over the average, so spread households with real survey data, and never take the size of a reaction from simulated people.
trust: B
trust_why: Large sample with a retest and a preregistered core; one closed model, English only, and only five experiments.
read: part
source: Park, Zou, Kamphorst and others, AI Simulations Grounded in Rich Self-Reports Increase Accuracy and Reduce Distortion, arXiv 2411.10109 version 4 (first known as Generative Agent Simulations of 1,000 People)
year: 2026
url: https://arxiv.org/abs/2411.10109
checked: 2026-12-25
tags: [simulated-people, interviews, personas, survey, effect-size]
---

## What they did

1,052 US adults gave a two-hour interview to an AI interviewer, filled in long surveys, played money games and took part
in five published experiments, then repeated the tests two weeks later. A model (Claude Opus 5.5) played each person
from background data only, from a short self-portrait, from the surveys, from the interview, or from both.

## What they found

- Attitudes: interview or surveys alone 69%, together 72.8%. A plain statistical model with the same survey answers got
  72.6%.
- Money games: no version beat simply predicting the average player (error 0.27 to 0.29 against 0.28).
- Reactions in the five experiments were far too strong: 8.2 times the real size (median) with background data, 4.9
  times with everything. The order of the effects was right (correlation 0.92).
- Simulated groups are too uniform and too partisan. Rich data closed about half of that gap (median 53.5%).
- Taking part cost 60 dollars per person for the first part and 30 for the second.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| survey answers matched, background data only | 60.4 | % |  |  | US | 2024 | always guessing the most common answer 59.3 |
| survey answers matched, interview and surveys | 72.8 | % |  |  | US | 2024 | people against themselves after two weeks 79.5 |
| simulated effect relative to real effect, background data only | 8.2 | times |  |  | US | 2024 | median of five experiments |
| simulated effect relative to real effect, interview and surveys | 4.9 | times |  |  | US | 2024 | median of five experiments |
| spread of simulated answers relative to people, background data only | 0.70 | ratio |  |  | US | 2024 | 0.87 with interview and surveys |
| link between single attitudes and ideology, background data only | 0.57 | correlation |  |  | US | 2024 | real people 0.26, rich data 0.38 |

## Limits

We read the main article, not the long appendix. The first version of 2024 became known for "85% accuracy": that figure
is relative to people's own consistency. Results change with the model used. A Columbia team found the same faults in
[19 preregistered studies](https://arxiv.org/html/2509.19088v4) with twins built from 500 answers per person:
correlation with the real person 0.20 on average, and too little spread in 94% of 164 outcomes.
