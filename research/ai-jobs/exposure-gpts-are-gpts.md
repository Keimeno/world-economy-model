---
id: exposure-gpts-are-gpts
title: A chatbot alone could speed up 15% of US work tasks, software built on top of it about half
topic: ai-jobs
questions: [ai, data, build]
level: [person, sector, country]
places: [US]
kind: method
result: About 19% of US workers are in jobs where at least half the tasks could be done in half the time; the answer runs from 3% with a chatbot alone to 49% if all the software around it gets built.
meaning: Take this score as our base measure of where AI can change work, never as jobs lost, and make the software-dependent share a dial that the user can move.
trust: B
trust_why: The most used measure, and among the best at predicting which US industries later adopted AI, but three of its four authors worked at OpenAI and the ratings date from early 2023.
read: part
source: Eloundou, Manning, Mishkin and Rock, GPTs are GPTs, arXiv 2303.10130 version 5, later published in Science (2024)
year: 2023
url: https://arxiv.org/abs/2303.10130
checked: 2026-12-25
tags: [exposure, tasks, occupations, language models]
---

## What they did

Human raters and GPT-4 judged every task in the US task database (O*NET). A task is exposed if a language model could
cut the time for it by at least half at equal quality. Three versions: chatbot alone, chatbot plus software counted at
half weight (the version nearly everyone uses, called beta), and chatbot plus all software. Task scores are averaged to
occupations.

## What they found

- Around 80% of US workers have at least 10% of their tasks exposed, 19% at least half (middle version).
- About 15% of all tasks are exposed to a chatbot alone, 47 to 56% once software is built on top. The gap between the
  two is the part that needs investment and time.
- Better paid jobs are more exposed. Science and critical-thinking jobs less, writing and programming jobs more.
- Human and GPT-4 ratings agree on single tasks only 66% of the time in the middle version (correlation 0.59), much
  better once averaged over whole occupations.
- A later US Census paper found this score among the best predictors of which industries actually took up AI
  (see [young-workers-hires-us](young-workers-hires-us.md)).

## Limits

The authors make no forecast of when or whether tasks change, and the score does not say if AI replaces or helps. It
covers US jobs and early-2023 models, without image input. A later paper cites the published abstract as 1.8% of jobs
with over half their tasks affected by a chatbot alone, rising to just over 46% with software; I could not open the
published version.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| workers with at least 10% of tasks exposed | 80 | % of workers |  |  | US | 2023 | software-dependent tasks at half weight |
| workers with at least 50% of tasks exposed | 19 | % of workers | 3 | 49 | US | 2023 | low: chatbot alone; high: all software built; human ratings |
| tasks exposed to a chatbot alone | 15 | % of tasks |  |  | US | 2023 | at least half the time saved at equal quality |
| tasks exposed with software on top |  | % of tasks | 47 | 56 | US | 2023 | human and GPT-4 ratings |
| agreement of human and GPT-4 ratings, single tasks | 65.6 | % |  |  | US | 2023 | middle version, correlation 0.59 |
