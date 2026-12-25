---
id: ifpri-model-assistant
title: A language model that only fills in the form and explains the result made an economic model usable in two minutes; the same language model without it often failed
topic: language-models
questions: [build, accuracy, language-models]
level: [country, sector, household]
places: [KE]
kind: tool
result: Working on top of Kenya's economic model, the assistant's answers were graded sound in all 76 scenarios, the experts' in 93.3% and those of the same language model on its own in 60.5% (38.2% for depth).
meaning: Copy this design - the model turns the question into inputs, the user confirms them, plain code calculates, and the model may only describe numbers that the code produced.
trust: B
trust_why: Unanimous grading by three senior economists and a statistical test, but the institute tested its own tool on simple, clearly stated shocks.
read: full
source: Mukashov, Kim, Fang, Diao, Thurlow, Proctor and Rennison, An Agentic AI Assistant for Country-Level Economic Modeling, IFPRI Discussion Paper 2424
year: 2026
url: https://cgspace.cgiar.org/server/api/core/bitstreams/8d0bc66e-cb84-4f06-be87-4d7abd0b5fda/content
checked: 2026-12-25
tags: [general-equilibrium, interface, kenya, cost, speed, evaluation]
---

## What they did

RIAPA-AI puts a language model (Gemini 3 Pro) in front of a standard economic model of Kenya with 46 sectors, 10
household groups and 8 kinds of labour, land and capital. One part turns the question into inputs and asks back if
something is unclear. After the user's yes, the model is solved in the cloud. A last part writes the report and may use
only the solved numbers. The test had 80 scenarios (shocks of 10% or 20% to productivity, world prices, tariffs, taxes
and more). Eight modellers of the institute and the bare language model answered them too.

## What they found

- The bare language model did best on trade, where textbooks give the direction, and worst on supply and fiscal
  questions. It forgot that a tax also changes public spending, and that a good harvest lowers farm prices.
- For a 20% fall in cereal productivity it guessed 1 to 2 points less output (economic model: 0.83%) and named farmers
  as the main losers; in the model the urban poor lose most, since rural households sell food at higher prices.
- It filled gaps with invented stories, such as parents taking children out of school.
- Experts slipped in 4 of 60 cases by leaving something out, after up to 75 minutes per scenario. The assistant took
  about two.
- Every input file, program and result can be downloaded and run again without the assistant.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| answers graded sound, assistant with economic model | 100 | % | 95.3 | 100 | KE | 2026 | 76 scenarios |
| answers graded sound, human modellers | 93.3 | % | 83.8 | 98.2 | KE | 2026 | 60 scenarios |
| answers graded sound, same language model alone | 60.5 | % | 48.6 | 71.6 | KE | 2026 | 76 scenarios; depth 38.2, objectivity 59.2 |
| time per scenario, assistant | 2 | minutes |  |  | KE | 2026 | including a 10 to 12 page report; experts up to 75 |
| cost of solving the economic model once | 0.025 | US dollars |  |  | KE | 2026 | cloud |
| cost of the language model and cloud per scenario | 0.85 | US dollars |  | 0.85 | KE | 2026 | upper limit |

## Limits

Graded for economic sense against the model's own logic, not against what later happened. The authors warn that the
result holds for clearly stated standard shocks, that the assistant may drift when the language model is updated, and
that choosing a realistic scenario still needs an economist. A plan for 40 countries exists.
