---
id: flame-gpu-speed
title: A graphics card moves a million simple agents in three thousandths of a second
topic: agent-and-household-models
questions: [build, scale]
level: [person]
places: [world]
kind: tool
result: FLAME GPU 2 needs about 0.003 seconds per step for 1 million agents that react to their neighbours and about 1 second for a social model on 16 million fields, on one NVIDIA V100 card.
meaning: Leave graphics cards out of the first version; our household and industry sums are plain table work that a normal processor finishes in time, and cards pay off only for millions of people who meet each other.
trust: B
trust_why: Peer-reviewed with public benchmark code, but measured by the makers of the tool on models made for graphics cards.
read: part
source: Richmond, Chisholm, Heywood, Chimeh and Leach, FLAME GPU 2 - A framework for flexible and performant agent based simulation on GPUs, Software - Practice and Experience 53 (2023)
year: 2023
url: https://eprints.whiterose.ac.uk/199416/
checked: 2026-12-25
tags: [speed, gpu, agent-based, open-source]
---

## What they did

FLAME GPU 2 lets modellers write rules in C++ or Python and runs them on NVIDIA graphics cards, where thousands of small
processors work at once. The paper times moving circles, flocking birds and Sugarscape, a classic model in which people look
for food on a grid.

## What they found

- 1 million agents: about 0.003 seconds a step, or some 300 million agents a second (our division). Up to 200 million fit on
  a card with 32 gigabytes.
- Sugarscape with 16 million fields: about 1 second a step.
- Small models waste the card. Running many copies at once makes better use of it, 3.5 times faster in their test.
- A test on NVIDIA's own blog: 250,000 agents that sort into neighbourhoods finish a run in about 0.07 seconds, 18 times
  faster than Julia's Agents.jl and over 1,000 times faster than Python's Mesa and NetLogo
  ([link](https://developer.nvidia.com/blog/?p=60478)).

## Limits

- These models have no accounts. Our view: an economy in which every euro paid is a euro received needs buyers and sellers
  matched one after another, which suits such cards badly.
- Needs NVIDIA hardware, so it cannot run in a visitor's browser.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Time per step, 1 million agents on a graphics card | 0.003 | seconds |  |  | world | 2023 | NVIDIA V100, moving circles |
| Time per step, social model on 16 million fields on a graphics card | 1 | seconds |  |  | world | 2023 | NVIDIA V100, Sugarscape |
| Largest number of agents on one card | 200000000 | agents |  |  | world | 2023 | 32 gigabytes of memory |
