---
id: agent-framework-speeds
title: The same small model runs up to 160 times slower in plain Python than in compiled code
topic: agent-and-household-models
questions: [build]
level: [person]
places: [world]
kind: tool
result: Against Julia's Agents.jl, Python's Mesa takes 3 to 159 times and NetLogo 5 to 19 times as long, Java's MASON 0.6 to 7.8 times, and a newer Julia library with data in columns only 0.17 to 0.99 times.
meaning: Write the inner loops in a compiled language and keep data in columns; Rust or Julia are both fine, and the layout of the data matters as much as the language.
trust: B
trust_why: Open and automatically repeated tests, 100 random starts each, run by the makers of one contender; models are tiny.
read: full
source: JuliaDynamics, ABM Framework Comparisons, results table
year: 2026
url: https://github.com/JuliaDynamics/ABM_Framework_Comparisons
checked: 2026-12-25
tags: [speed, julia, python, rust, netlogo, java, agent-based]
---

## What they did

Three classic models (flocking birds, neighbourhood sorting after Schelling, wolves and sheep) are written in five frameworks
and timed by a server at every change. The figures are middle values over 100 random starts, relative to Agents.jl.

## What they found

| Model | Agents | Agents.jl (Julia) | Ark.jl (Julia) | MASON (Java) | NetLogo | Mesa (Python) |
| --- | --- | --- | --- | --- | --- | --- |
| Birds, small | 200 | 1 | 0.74 | 1.42 | 15.4 | 159 |
| Birds, large | 400 | 1 | 0.36 | 0.61 | 19.1 | 59.5 |
| Sorting, small | 1,000 | 1 | 0.85 | 1.19 | 11.4 | 29.7 |
| Sorting, large | 8,000 | 1 | 0.99 | 1.51 | 14.3 | 26.7 |
| Wolves and sheep, small | 100 | 1 | 0.36 | 5.29 | 9.9 | 9.4 |
| Wolves and sheep, large | 1,500 | 1 | 0.17 | 7.80 | 4.8 | 3.3 |

- Code length: 26 to 73 lines in Agents.jl, 33 to 118 in Mesa, 78 to 149 in Ark.jl, 129 to 202 in MASON.

## Limits

- No Rust framework is in the table. The makers of krABMaga, the best known one, report the shortest times of six frameworks
  for up to 128,000 agents, with Agents.jl level in one case, but print only charts. Their stronger result is about many
  runs: 5 million runs for fitting a disease model took 45 hours on 16 rented machines instead of about 172 days on one core
  ([Antelmi and others 2024](https://www.jasss.org/27/2/4.html)).
- At most 8,000 agents. Real economies have thousands of times more, where memory decides.
- Hardware is not named; only the ratios count.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Time of Python's Mesa against Julia's Agents.jl | 28 | times | 3.3 | 159.3 | world | 2026 | middle of six tests, our calculation |
| Time of NetLogo against Julia's Agents.jl | 13 | times | 4.8 | 19.1 | world | 2026 | middle of six tests, our calculation |
| Time of Java's MASON against Julia's Agents.jl | 1.5 | times | 0.6 | 7.8 | world | 2026 | middle of six tests, our calculation |
| Time of Ark.jl against Agents.jl, both Julia | 0.55 | times | 0.17 | 0.99 | world | 2026 | middle of six tests, our calculation |
