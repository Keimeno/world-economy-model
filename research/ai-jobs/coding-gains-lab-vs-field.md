---
id: coding-gains-lab-vs-field
title: Coding gains from AI are large in the laboratory and close to nothing in real projects
topic: ai-jobs
questions: [ai, accuracy, build]
level: [person, firm]
places: [world]
kind: meta-analysis
result: Over 16 effect sizes the average gain is 0.33 standard deviations, 0.73 in laboratories, 0.19 in companies and 0.01 in open-source projects, the last two not different from zero.
meaning: Cut every laboratory gain sharply before it enters a sector, to a quarter or less for coding, unless a study in real firms supports more.
trust: B
trust_why: Planned review with open numbers, but few studies that differ wildly, more than half with a high risk of bias, and one person did the screening.
read: part
source: Maier and others, A meta-analysis of the effect of generative AI on productivity and learning in programming, arXiv 2605.04779
year: 2026
url: https://arxiv.org/abs/2605.04779
checked: 2026-12-25
tags: [productivity, coding, meta-analysis, lab, field]
---

## What they did

They searched for studies that measured output with and without AI coding help, kept 14 on productivity (16 effect
sizes) and 10 on learning (11 effect sizes), and pooled them. Studies based only on opinions were left out.

## What they found

- Pooled gain 0.33 standard deviations (95% range 0.09 to 0.58). Studies differ hugely: nearly all variation between them
  is real, not chance.
- The setting is the one thing that clearly matters. Experience, tool type and programming language do not explain the
  differences.
- Sounder studies show smaller gains (0.08) than weaker ones (0.50), though that difference is not certain.
- Learning: no gain once AI is taken away in the exam (-0.06); better marks only while it may be used (0.76).

## Limits

Numbers are in standard deviations, not in hours or output. Tools changed fast during the period. The spread of
results is lopsided, but the authors' check found no sign that unfavourable studies were held back.

## Effects

| lever | change | outcome | effect | unit | low | high | place | horizon | note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| AI coding help | with against without | programmer productivity | 0.33 | standard deviations | 0.09 | 0.58 | world | per study | all settings, 16 effect sizes |
| AI coding help | with against without | programmer productivity, laboratory | 0.73 | standard deviations |  |  | world | per study | significant |
| AI coding help | with against without | programmer productivity, companies | 0.19 | standard deviations |  |  | world | per study | not significant |
| AI coding help | with against without | programmer productivity, open-source projects | 0.01 | standard deviations |  |  | world | per study | not significant |
| AI coding help | with against without | learning, exam without AI | -0.06 | standard deviations | -0.36 | 0.24 | world | per study | not significant |
