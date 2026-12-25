---
id: pew-synthetic-polls
title: AI stand-ins for real survey members missed the true answers by 12 points on average
topic: language-models
questions: [accuracy, scale, parties, language-models]
level: [country, person]
places: [US]
kind: backtest
result: Claude Opus 4.6, playing each member of three 2026 surveys, missed the real result by 12.4 percentage points on average over nearly 300 questions, and by 16.1 points for Republicans.
meaning: Do not simulate voters or households with a language model; take behaviour from surveys and studies, and use models only to read and explain.
trust: A
trust_why: Neutral institute, compared within days of the real surveys; studies from Columbia, Stanford and Michigan show the same faults.
read: part
source: Pew Research Center, Can AI Stand In for Human Survey-Takers? Not Really, 30 September 2026
year: 2026
url: https://www.pewresearch.org/data-labs/2026/09/30/can-ai-stand-in-for-human-survey-takers-not-really/markdown
checked: 2026-12-25
tags: [simulated-people, survey, polling, bias, personas]
---

## What they did

Every member of three waves of Pew's panel (January, March and April 2026; 3,398 to 6,700 people each) got an AI twin
with the person's background, 71 earlier answers on values and a short written portrait. The twins then answered the
same survey, mostly from the day after the real one closed; the January wave was repeated in March and April. The
error is the average gap in percentage points per answer option.

## What they found

- Errors ranged from 11.2 to 14.7 points by wave. In 28% of questions the average gap was above 15 points, and in nearly
  half at least one answer that real people gave was chosen by no twin.
- Groups: Republicans 16.1, Black adults 15.1, Hispanic adults 13.9, Democrats 13.6, no college education 13.6,
  graduates 11.9.
- Twins turn groups into clichés, know too much (98% knew what the First Amendment guarantees, against 52% of people)
  and say "not sure" about a quarter as often.
- The choice of model matters: on the same questions GPT-5.1 missed by 13.3 points and exaggerated extreme views, Claude
  by 11.4 and preferred the middle.
- Rich portraits helped only a little: 16.0 points with basic background, 13.1 with everything (GPT-5.1).

## Predicted and actual

| case | who | made | predicted | actual | unit | verdict |
| --- | --- | --- | --- | --- | --- | --- |
| US adults approving of the president's job performance, 2026 | Pew's AI twins (Claude Opus 4.6) | 2026 | 46 | 34 | % | 12 points off |
| US adults who have heard a lot about data centers, January 2026 | Pew's AI twins (Claude Opus 4.6) | 2026-03 to 2026-04 | 3 | 25 | % | 22 points off |
| Democrats calling billionaires a bad thing for the country, 2026 | Pew's AI twins (Claude Opus 4.6) | 2026 | 86 | 45 | % | 41 points off |

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| average gap between AI twins and real survey, all adults | 12.4 | percentage points | 11.2 | 14.7 | US | 2026 | low and high are the three waves |
| same, Republicans | 16.1 | percentage points | 15.1 | 16.6 | US | 2026 | includes people leaning Republican |
| same, Black adults | 15.1 | percentage points | 12.7 | 18.5 | US | 2026 |  |
| same, people without college | 13.6 | percentage points | 12.3 | 16.1 | US | 2026 | high school or less |
| questions with an average gap above 15 points | 28 | % |  |  | US | 2026 |  |

## Limits

Mostly political questions, one country and one way of building twins. Pew says newer models may do better, but also
that the errors follow no pattern that one could correct for. Asking a model directly for a group's average is often
more accurate than adding up twins, which Pew did not test.
