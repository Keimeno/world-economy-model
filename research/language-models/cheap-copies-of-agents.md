---
id: cheap-copies-of-agents
title: A twelve-number rule can stand in for language model households, and a coin flip already gives one of their famous results
topic: language-models
questions: [build, scale, language-models]
level: [household, country]
places: [world]
kind: method
result: A twelve-number rule fitted to a model's household decisions reproduced EconAgent's link between unemployment and wages (-0.67 against the published -0.62), while random work decisions gave its link between unemployment and output even more strongly than the model did (-0.998 against -0.918).
meaning: If a model's judgement is ever used for behaviour, ask it once offline, fit a small rule, inspect it and run the rule; and first check whether random behaviour gives the same pattern.
trust: C
trust_why: Single independent author, not yet reviewed, but the tests were fixed in advance and two failed predictions are reported.
read: part
source: Itkin, Poor Man's Agentic Modeling - Simulating Large LLM-Agent Societies on a Laptop, arXiv 2608.11215
year: 2026
url: https://arxiv.org/abs/2608.11215
checked: 2026-12-25
tags: [agents, simulation, speed, cost, validation]
---

## What they did

The author rebuilt EconAgent (see `econagent`) and seven other simulations with language model agents. He asked a model
a few thousand times how a household would decide, fitted a rule with twelve numbers to the answers, and ran the society
with that rule on a laptop at any size. He also ran each pattern with random behaviour to see whether it says anything
about behaviour at all.

## What they found

- In EconAgent output is nearly a straight function of how many people work, so the link between unemployment and output
  holds whatever people do.
- The link between unemployment and wages is real behaviour, and it hangs on one number: how willingly people work when
  prices rise.
- That link depends on the prompt and the model: -0.43 without and -0.73 with an order to reason first; two sister
  models gave -0.78 and -0.84. The published value is a fingerprint of one setup.
- Copying works when all agents react to the same national figure. It fails when they react to neighbours or local news.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| cost of 3,000 household decisions | 0.44 | US dollars |  |  | world | 2026 | DeepSeek chat model; 6,000 decisions cost 0.67 |
| link between unemployment and wage growth, rule fitted to model decisions | -0.665 | correlation | -0.785 | -0.545 | world | 2026 | plus or minus 0.12; published -0.619; -0.569 when fitted to a hand-written rule |
| link between unemployment and output, random work decisions | -0.998 | correlation |  |  | world | 2026 | published model result -0.918 |

## Limits

The yardstick is another simulation, not real data. The copy came from a different model than the original (DeepSeek
instead of GPT-3.5). The error the author treats as his method's resolution is about 15%.
