---
id: korinek-suh-agi-wage-collapse
title: In a model where AI can do every task, wages rise first and collapse before the last task is automated
topic: ai-growth
questions: [ai]
level: [country, person]
places: [US]
kind: scenario
result: If all tasks are automated within five years, wages collapse after about three; growth ends up near 18% a year instead of 2%.
meaning: Do not extend a rising wage path in a straight line; add a tipping point that depends on how fast tasks are automated compared with how fast capital is built.
trust: C
trust_why: Careful theory from two economists, but a numerical illustration with round inputs, not an estimate or forecast.
read: part
source: Anton Korinek and Donghyun Suh, Scenarios for the Transition to AGI, NBER Working Paper 32255
year: 2024
url: https://arxiv.org/pdf/2403.12107v1.pdf
checked: 2026-12-25
tags: [ai, agi, wages, automation, capital, theory]
---

## What they did

Work is a long list of tasks of rising difficulty, and AI climbs the list. Output needs all tasks (elasticity 0.5, so
they only partly replace each other). People save and build capital in the usual textbook way. Four speeds of climbing are
compared.

## What they found

- Business as usual (1% of the remaining tasks automated each year): output grows about 2% a year, wages roughly keep up.
- All tasks automated in 20 years: wages rise a little, then collapse before the end. Growth settles at 18% a year.
- All tasks automated in five years: the wage collapse comes after about three years.
- A burst of automation that then stops: wages collapse too, but recover from about year nine, once enough capital exists.
- Slowing automation down can help workers a lot for a small loss of output. If land or another fixed input matters, wages
  peak earlier, after about ten years even in the slow case.

## Limits

It assumes that machines can do every task and that nobody pays extra for human work, except in one variant. There are no
countries, sectors, unemployment or policy. The two AGI timings come from a public remark by the AI researcher Geoffrey
Hinton. Jones and Tonetti, with measured data, find a far slower path.

## Effects

| lever | change | outcome | effect | unit | low | high | place | horizon | note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| full automation of tasks | within 20 years | output growth | 18 | % per year |  |  | US | after full automation | illustration, baseline 2 |

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| years until wages collapse if all tasks are automated in five years | 3 | years |  |  | US | illustration | about 3 |
| elasticity between tasks | 0.5 | elasticity |  |  | US | model input |  |
| tasks newly automated each year in the normal case | 1 | % of remaining tasks |  |  | US | model input |  |
| labour share at the start | 66 | % |  |  | US | model input |  |
