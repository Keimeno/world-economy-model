---
id: ai-economist-toy-taxes
title: The AI Economist finds better taxes only for a game world of 4 to 10 players
topic: agent-and-household-models
questions: [parties, language-models]
level: [person]
places: [world]
kind: model
result: Its learned tax schedule scores 8% higher on average well-being and 12% higher on equality times output than a textbook formula with 4 players, and 2% and 8.6% higher with 10 players.
meaning: Do not use learned players for policy answers; take one idea only, that people shift income between years when tax rates jump, and cover it with measured effects.
trust: C
trust_why: Careful machine-learning work with open code, but a game without real data, and the authors warn against applying it to real economies.
read: part
source: Zheng, Trott, Srinivasa, Parkes and Socher, The AI Economist - Optimal Economic Policy Design via Two-level Deep Reinforcement Learning, arXiv 2108.02755
year: 2021
url: https://arxiv.org/abs/2108.02755
checked: 2026-12-25
tags: [tax, reinforcement-learning, inequality, salesforce, toy-model]
scope: Game world where players gather wood and stone, trade, build houses and pay income tax
detail: 4 or 10 players, 10 tax years of 100 steps each
open: yes
language: unknown
licence: unknown
tested: Finds the textbook answer in a one-step economy; never compared with real behaviour or real tax data
---

## What they did

Players learn by trial and error (reinforcement learning) to earn as much as they can after tax. A second learner sets the tax
rates and gets rewarded for well-being or for equality times output. Its schedule is compared with no tax, the US federal tax
and the Saez formula, the standard result of tax theory.

## What they found

- With 4 players the learned schedule beats the Saez formula by 8% on well-being and by 12% on equality times output. With 10
  players the edge shrinks to 2% and 8.6%.
- Its rates neither rise nor fall steadily with income: high in the middle, low next to it.
- High earners learn to move work and income between years to pay less, without being told to.

## Limits

- The authors write that conclusions are "not meant to be applied to any specific real-world economies".
- Nothing shows that such players act like people. The edge falls quickly as the number of players grows.
- Training takes about a billion steps per world, which rules it out for a tool that should answer in seconds.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Gain in well-being over the Saez tax formula, 4 players | 8 | % |  |  | world | game | not a real economy |
| Gain in well-being over the Saez tax formula, 10 players | 2 | % |  |  | world | game | not a real economy |
| Gain in equality times output over the Saez tax formula, 4 players | 12 | % |  |  | world | game | not a real economy |
| Gain in equality times output over the Saez tax formula, 10 players | 8.6 | % |  |  | world | game | not a real economy |
