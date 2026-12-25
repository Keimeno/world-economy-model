---
id: econgym
title: In a test bed for economic policy, language models in charge of all policy ruined the simulated economy; formulas plus trained agents did best
topic: language-models
questions: [build, scale, language-models]
level: [country, household]
places: [US]
kind: model
result: With language models setting tax, pensions and interest rates the simulated economy ended after 7 years with output at about a twelfth of the rule-based runs; the best run used a tax formula and AI only in the other two seats.
meaning: Keep policy rules as formulas, let automatic search work only inside them, and expect plain code to be fast enough for ten thousand households on a laptop.
trust: C
trust_why: Preprint by the builders; the scores come from their own simulated economy and are not compared with real policy changes.
read: part
source: Mi, Yang, Fan and others, EconGym - A Scalable AI Testbed with Diverse Economic Tasks, arXiv 2506.12110
year: 2025
url: https://arxiv.org/html/2506.12110v1
checked: 2026-12-25
tags: [agents, simulation, tax, pensions, speed, reinforcement-learning]
scope: Test bed with 25 or more tasks on tax, pensions, interest rates, banks and firms
detail: 11 roles; up to 10,000 households, tried with 100,000
open: yes
language: Python
licence: unknown
tested: Spread of household consumption and wealth compared with the US consumer finance survey of 2022; policy effects not tested
---

## What they did

They built a common simulation in which every seat (tax office, pension office, central bank, households) can be run by
a formula, by real past policy, by a trained agent (reinforcement learning, which learns by trial and error) or by a
language model. They then tried 33 line-ups.

## What they found

- Language models in all three policy seats: output 1.98 billion units and inequality (Gini) 0.68, over after 7 years.
- One plain interest rate rule: 23.2 billion, Gini 0.37, 73 years.
- Best line-up: a published tax formula, a trained pension agent and a language model as central bank: 30.6 billion,
  Gini 0.32. With a second trained agent instead of the language model: 26.3 billion.
- For pensions alone the trained agent kept the fund solvent for 165 years, the longest of the four.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| output with language models in all policy seats | 1.98 | billion model units |  |  | US | 2025 | simulated; ended after 7 years |
| output with one plain interest rate rule | 23.2 | billion model units |  |  | US | 2025 | simulated; 73 years |
| time per step for 10,000 households, life-cycle version | 62 | milliseconds |  |  | world | 2025 | laptop with Apple M1 Pro |
| time per step for 100,000 households, life-cycle version | 5173 | milliseconds |  |  | world | 2025 | same laptop |

## Limits

One simulated economy with its own scoring; a different setup could rank the line-ups differently. One language model
(DeepSeek V3) was used. Trade, regions and insurance are missing. The authors say that policy reactions are not yet
fitted to real data.
