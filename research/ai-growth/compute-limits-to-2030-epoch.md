---
id: compute-limits-to-2030-epoch
title: Power and chips, not data, are the first limits to bigger AI models before 2030
topic: ai-growth
questions: [ai]
level: [world]
places: [world, US]
kind: forecast
result: Training runs could still grow about 10,000-fold from GPT-4 to 2030 (to about 2 x 10^29 operations), with electric power the limit most likely to bind first.
meaning: Give the capability dial a ceiling set by power, chips and money per year, so that a user can ask what happens if one of them stops growing.
trust: C
trust_why: Open and detailed method with wide ranges, but from an AI research group in 2024 and not yet checked against what was built.
read: part
source: Sevilla, Besiroglu, Cottier, You, Roldan, Villalobos and Erdil, Can AI Scaling Continue Through 2030?, Epoch AI
year: 2024
url: https://epoch.ai/publications/can-ai-scaling-continue-through-2030
checked: 2026-12-25
tags: [ai, compute, chips, electricity, data, limits]
---

## What they did

Computing power used to train the largest models has grown about four times a year. The authors ask how far four limits
would let this go by 2030: electric power, chip production, training data and the delay between chips.

## What they found

- Power: a single site of 1 to 5 gigawatts allows 10^28 to 3 x 10^29 operations. Sites spread over a country allow up to
  2 x 10^30. A run on trend needs about 6 gigawatts, against 0.027 for Llama 3.1.
- Chips: about 100 million units like Nvidia's H100 (20 to 400 million) could be available, enough for 9 x 10^29.
- Data: 6 x 10^28 to 2 x 10^32, the widest range. Images, video and data made by AI decide where it ends.
- Delay between chips: no limit before 3 x 10^30.
- A run on trend would cost hundreds of billions of dollars. Whether anyone pays is left open.

## Limits

This is about training one model, not about running AI for the whole economy, which now takes much of the computing power.
Since then the International Energy Agency has reported slow grid connections and a memory-chip shortage until at least
the end of 2027, so power and chips do bind. A bigger model does not mean the same gain in output.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| growth of computing power for the largest training runs | 4 | times per year |  |  | world | to 2024 | about |
| largest training run possible, limited by power at one site |  | 10^28 operations | 1 | 30 | world | 2030 | 1 to 5 gigawatts |
| largest training run possible, limited by chips | 90 | 10^28 operations | 10 | 500 | world | 2030 | about 100 million chips |
| largest training run possible, limited by data |  | 10^28 operations | 6 | 20000 | world | 2030 |  |
| power needed for a training run on trend | 6 | gigawatts |  |  | world | 2030 |  |
| yearly growth of chip production |  | % | 30 | 100 | world | 2024-2030 |  |
