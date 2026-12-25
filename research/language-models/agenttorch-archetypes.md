---
id: agenttorch-archetypes
title: Asking a model about a few hundred typical groups beat both simple rules and individually simulated people for New York City in the pandemic
topic: language-models
questions: [build, scale, language-models]
level: [region, person]
places: [US]
kind: model
result: With about 400 questions per weekly decision for 8.4 million simulated residents, the squared error for unemployment was 24.6, against 41.1 for hand-written rules and 57.0 for 300 individually simulated people.
meaning: If a model has to inform behaviour, ask it once per group and spread the answer over the full population; size and structure mattered more than individual detail.
trust: C
trust_why: One city and one period that the model probably knew from its training; error units are not explained.
read: part
source: Chopra, Kumar, Giray-Kuru, Raskar and Quera-Bofarull, On the limits of agency in agent-based models, AAMAS 2025, arXiv 2409.10568 version 3
year: 2024
url: https://arxiv.org/abs/2409.10568
checked: 2026-12-25
tags: [agents, simulation, covid, unemployment, scale, new-york]
scope: Spread of Covid and jobs in New York City
detail: 8.4 million simulated residents with age, income and borough from the census
open: yes
language: Python
licence: unknown
tested: One city, 16 weeks of infections and 80 weeks of unemployment from December 2020; also linked to participation data by borough
---

## What they did

The residents are grouped by traits (archetypes). For each group a model (GPT-3.5) is asked a few times whether such a
person would stay at home or go to work, given infections and stimulus payments. The share of yes answers becomes the
probability for everyone in the group. The rest of the model is fitted to infection and unemployment figures.

## What they found

- Groups plus full population gave the smallest error for unemployment and for infections (table).
- Hand-written rules on the full population beat individual language model agents on a sample of 300.
- Asking groups took 95% less run time than asking individuals.
- Simulated willingness to work moved with real participation in three of five boroughs once the prompt mentioned
  stimulus payments.
- The cheaper model did better when each group was asked six times instead of once.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| squared error for unemployment, groups asked | 24.59 | squared error |  |  | US | 2020-12 to 2021-04 | New York City; hand-written rules 41.05, 300 individuals 56.98 |
| squared error for infections, groups asked | 95.17 | squared error |  |  | US | 2020-12 to 2021-04 | hand-written rules 2914.73, 300 individuals 4311.70 |
| questions to the model per weekly decision for the whole city | 400 | calls |  |  | US | 2024 | instead of 8.4 million |

## Limits

The authors note that the model may already know the pandemic. All variants were fitted to the same data first. Results
for boroughs are links over time, not errors in level.
