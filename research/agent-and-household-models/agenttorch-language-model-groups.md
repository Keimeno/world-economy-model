---
id: agenttorch-language-model-groups
title: Asking a language model once per kind of person is enough to steer 8.4 million simulated people
topic: agent-and-household-models
questions: [language-models, build, scale]
level: [region, person]
places: [US]
kind: tool
result: With about 400 questions per simulated week for 8.4 million New Yorkers, answers per group cut the error on unemployment to 24.6, against 41.1 for fixed rules and 57.0 for a language model playing 300 single people.
meaning: Keep language models out of the calculation as planned; if we ever test them for behaviour, ask per group of people, store the answers, and require a win over fixed rules and over a one-line forecast.
trust: C
trust_why: Preprint by the makers of the tool, one city and one period, no simple forecast as a rival, and speed claims that do not add up.
read: part
source: Chopra, Kumar, Kuru, Raskar and Quera-Bofarull, On the limits of agency in agent-based models, arXiv 2409.10568, version 3
year: 2024
url: https://arxiv.org/abs/2409.10568
checked: 2026-12-25
tags: [language-models, agent-based, new-york, covid, unemployment, speed]
---

## What they did

AgentTorch is a free toolkit from MIT that runs simulations as large tables of numbers on a graphics card. The paper models New
York in the pandemic with 8.4 million artificial residents who decide each week whether to work and whether to stay at home.
Three ways of deciding are compared with the same number of questions: fixed rules, a language model (GPT-3.5) answering for
300 single people, and a language model answering for groups of people who share age, sex, income and district.

## What they found

- Error on future unemployment over 80 weeks (mean squared error, large misses count more): groups 24.6, fixed rules 41.1,
  single people 57.0. On infections over 16 weeks: 95, 2,915 and 4,312.
- Fixed rules for everybody beat a clever language model for a few. Size of the population matters more than how clever each
  person is.
- Grouping saves 95% of the running time against asking single people.
- Answers get closer to census data when the question includes case numbers and support payments. The match over time is
  positive in 3 of 5 districts, so it is poor in two.

## Limits

- No comparison with a simple forecast, so we do not know whether any version is good. All three were tuned on earlier
  months of the same crisis.
- The language model was trained on texts written after the events. The authors name this as an open problem. For a backtest
  it is a serious one, because the model may simply remember.
- The follow-up paper ([arXiv 2507.09901](https://arxiv.org/abs/2507.09901)) claims simulation 200 times faster in one place
  and 600 times in another, and calls a cut from 100,000 hours to 20 minutes "3000x" when it would be 300,000. We do not use
  these figures.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Error on unemployment, language model per group | 24.59 | mean squared error | 23.09 | 26.09 | US | New York, 80 weeks | unit of the rate not stated |
| Error on unemployment, fixed rules | 41.05 | mean squared error | 40.95 | 41.15 | US | New York, 80 weeks |  |
| Error on unemployment, language model per person | 56.98 | mean squared error | 54.48 | 59.48 | US | New York, 80 weeks | 300 people scaled up |
| Questions to the language model per simulated week | 400 | questions |  |  | US | New York | for 8.4 million people |
