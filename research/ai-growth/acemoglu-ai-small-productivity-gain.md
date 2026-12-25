---
id: acemoglu-ai-small-productivity-gain
title: Counted task by task, AI adds at most about 0.7% to US productivity in ten years
topic: ai-growth
questions: [ai, build]
level: [country, sector, person]
places: [US]
kind: estimate
result: AI touches about 4.6% of US tasks profitably within ten years, which raises total productivity by 0.53% to 0.66% in total and GDP by 0.93% to 1.56%.
meaning: Use this formula (tasks AI can do x share where it pays x saving x labour share) as the base of our AI module, and these inputs as the low setting of each dial.
trust: B
trust_why: Peer-reviewed, every input is public and can be redone, but the share where AI pays comes from one study of computer vision.
read: part
source: Daron Acemoglu, The Simple Macroeconomics of AI, Economic Policy 40(121) (read in the MIT version of May 2024)
year: 2025
url: https://shapingwork.mit.edu/wp-content/uploads/2024/05/Acemoglu_Macroeconomics-of-AI_May-2024.pdf
checked: 2026-12-25
tags: [ai, productivity, tasks, wages, low-case]
---

## What they did

The paper multiplies four published numbers for the United States. Total factor productivity (TFP, output from the same
labour and machines) rises by the share of tasks AI takes on times the average cost saved on them. The inputs: 20% of
work, weighted by pay, can be done by AI; it pays to use AI on 23% of that; labour cost on those tasks falls by 27% (the
average of two experiments); labour is 53.5% of the cost of those tasks.

## What they found

- 0.20 x 0.23 = 4.6% of tasks. Cost falls 14.4% on them. TFP is 0.66% higher after ten years, about 0.064 points a year.
- 72.6% of the exposed tasks are easy to learn for AI. With a saving of only 7% on the hard ones, the gain drops to 0.53%.
- Adding a coding experiment with a much larger gain lifts the total to 0.89%. The paper itself never combines its most generous readings; together they would give about 1.2%.
- GDP rises more than TFP because firms invest: 0.93% to 1.16%, or 1.4% to 1.56% with a full investment response.
- The share of income going to capital rises by about 0.31 points. Pay gaps between groups barely change.
- Some new products can raise GDP and lower welfare: his rough example is GDP 2% higher and welfare 0.72% lower.

## Limits

It leaves out new products, new tasks for people and faster research, which he expects to matter later. The 23% is held
fixed although computing gets cheaper. Aghion and Bunel put other published inputs into the same formula and get ten
times as much. He himself calls 0.66% an upper bound, because reorganising firms takes time.

## Effects

| lever | change | outcome | effect | unit | low | high | place | horizon | note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| AI adoption | AI used on 4.6% of tasks | total factor productivity | 0.66 | % in total | 0.53 | 0.89 | US | 10 years | low value counts hard tasks at a quarter of the saving |
| AI adoption | AI used on 4.6% of tasks | GDP | 1.16 | % in total | 0.93 | 1.56 | US | 10 years | high value assumes a full investment response |
| AI adoption | AI used on 4.6% of tasks | capital share of income | 0.31 | percentage points |  |  | US | 10 years | case with full investment response (GDP +1.4 to 1.56%) |

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| tasks AI can do, weighted by pay | 20 | % |  |  | US | 2019-2022 | exposure by occupation, counted in wages |
| share of those tasks where AI pays | 23 | % |  | 30 | US | within 10 years | from computer vision; 30 if costs fall 10% a year |
| labour cost saved per task | 27 | % | 7 | 36 | US | experiments 2023 | 7 for hard tasks, 36 with the coding study |
| labour share of cost in exposed tasks | 53.5 | % |  |  | US | 2018-2022 |  |
| exposed tasks that are easy to learn | 72.6 | % |  |  | US | 2024 | weighted by pay |
