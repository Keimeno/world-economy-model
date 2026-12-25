---
id: developers-slower-metr
title: Experienced programmers were 19% slower with AI in early 2025 while they and the experts expected big gains
topic: ai-jobs
questions: [ai, accuracy, language-models]
level: [person]
places: [world]
kind: backtest
result: With AI tools allowed, 16 developers took 19% longer on 246 real tasks; they themselves had forecast 24% less time and economists 39% less.
meaning: Never feed self-reported or expert-guessed speed-ups into the engine as effects; use measured ones, tie them to a tool generation, and let them change over time.
trust: C
trust_why: A proper random draw per task, but only 16 people on code they knew well, and the follow-up broke down because many refused to work without AI.
read: part
source: Becker, Rush, Barnes and Rein, Measuring the Impact of Early-2025 AI on Experienced Open-Source Developer Productivity, METR, arXiv 2507.09089, with the METR update of February 2026
year: 2025
url: https://arxiv.org/abs/2507.09089
checked: 2026-12-25
tags: [productivity, coding, metr, forecasts, self-reports]
---

## What they did

Developers listed real tasks in large open-source projects they had worked on for five years on average. A coin flip
decided for each task whether AI tools were allowed. Developers and outside experts gave forecasts first.

## What they found

- Tasks took 19% longer with AI (95% range 2 to 39%). Afterwards the developers still believed they had been 20% faster.
- Economists and machine-learning experts were wrong by more than 50 points, in the wrong direction.
- [Follow-up](https://metr.org/blog/2026-02-24-uplift-update/) from August 2025 with newer tools: 18% less time for ten
  returning developers, 4% less for 47 new ones, both compatible with zero.
- In that follow-up 30 to 50% held back tasks they did not want to do without AI. METR therefore calls the new number a
  poor guide and probably too low.

## Limits

Tiny group, expert users of mature code, tools of one half-year. It does not show that AI fails for beginners or new
projects, where other trials find gains ([coding-gains-lab-vs-field](coding-gains-lab-vs-field.md)).

## Effects

| lever | change | outcome | effect | unit | low | high | place | horizon | note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| AI coding tools of early 2025 | allowed against not allowed | time per task, experienced developers | 19 | % | 2 | 39 | world | per task | 16 people, 246 tasks |
| AI coding tools of late 2025 | allowed against not allowed | time per task, returning developers | -18 | % | -38 | 9 | world | per task | 10 people; selection problems |
| AI coding tools of late 2025 | allowed against not allowed | time per task, new recruits | -4 | % | -15 | 9 | world | per task | 47 people; selection problems |

## Predicted and actual

| case | who | made | predicted | actual | unit | verdict |
| --- | --- | --- | --- | --- | --- | --- |
| effect of early-2025 AI tools on experienced developers | the developers, before the work | 2025 | -24 | 19 | % change in time per task | wrong direction |
| effect of early-2025 AI tools on experienced developers | the developers, after the work | 2025 | -20 | 19 | % change in time per task | wrong direction even in hindsight |
| effect of early-2025 AI tools on experienced developers | economics experts | 2025 | -39 | 19 | % change in time per task | wrong direction |
| effect of early-2025 AI tools on experienced developers | machine-learning experts | 2025 | -38 | 19 | % change in time per task | wrong direction |
