---
id: jobs-network-automation
title: How easily people can change occupation decides who is hurt by automation, not only how exposed their job is
topic: agent-and-household-models
questions: [ai, build, scale]
level: [country, person]
places: [US]
kind: model
result: With the number of jobs held constant, a strong automation wave lifts US unemployment from 5.3% to a peak of 6.7%, against 4.1% to 4.7% if everybody could move to any job.
meaning: Let displaced workers move along the observed network of job changes instead of using one rate for all, report winners and losers by occupation, and treat the total as an answer to the scenario we feed in.
trust: B
trust_why: Peer-reviewed with open code and data and a clear mechanism, but fitted to one business cycle and never tested on real automation.
read: part
source: del Rio-Chanona, Mealy, Beguerisse-Diaz, Lafond and Farmer, Occupational mobility and automation - a data-driven network model, Journal of the Royal Society Interface 18 (2021)
year: 2021
url: https://ora.ox.ac.uk/objects/uuid:6f3348bd-d558-4ada-96e8-75288fdfa838/files/rw0892b24t
checked: 2026-12-25
tags: [automation, jobs, unemployment, occupations, retraining, agent-based]
scope: US labour market with 464 occupations linked by observed job changes; no wages, no regions
detail: Single workers (1.5 million in the runs) or a fast equation version, by time step
open: yes
language: unknown
licence: article CC BY 4.0, code on Zenodo with unknown licence
tested: Fitted to the link between vacancies and unemployment from 2007 to 2018; the automation results themselves are untested
---

## What they did

They built a network of 464 US occupations from job changes seen between 2010 and 2017. Each step, jobs open and close, people
out of work apply to occupations they can reach, and one vacancy goes to one applicant. Two automation scenarios change how
many people each occupation needs, mostly within ten years, while the total number of jobs stays the same. A copy of the
model in which anyone can take any job shows what the network adds.

## What they found

- The network alone explains 1.2 points of unemployment: 5.3% with it, 4.1% without.
- Under the first scenario (Frey and Osborne, very uneven across jobs) unemployment peaks at 6.7% and long-term unemployment
  goes from 2.1% to 2.6%. Without the network the peak is 4.7%.
- Under the second scenario (Brynjolfsson and others, even across jobs) total unemployment hardly moves.
- Two jobs with the same automation risk of 0.72 end up far apart: long-term unemployment rises 21% for dispatchers and falls
  17% for pharmacy aides. Childcare workers and electricians, seen as safe, get worse because others move in.
- Low-paid occupations are more likely to be hurt by the network. Adding retraining links between similar jobs softens it.

## Limits

- Wages, regions and buying between firms are left out, and total demand for work is fixed. If AI also cuts or raises total
  demand, the result changes.
- The risk scores say what is technically possible; the model reads them as the share of jobs lost.
- The authors say the exact numbers move with the settings. An earlier draft had 25% instead of 29% for the network effect.

## Effects

| lever | change | outcome | effect | unit | low | high | place | horizon | note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| automation of occupations | Frey and Osborne risks turned into job losses, total jobs constant | unemployment rate | 1.4 | percentage points |  |  | US | peak within about 10 years | model result, from 5.3% to 6.7% |
| automation of occupations | Frey and Osborne risks turned into job losses, total jobs constant | long-term unemployment rate | 0.5 | percentage points |  |  | US | peak within about 10 years | model result, from 2.1% to 2.6% |
| automation of occupations | Brynjolfsson and others, similar change in most jobs | unemployment rate | 0 | percentage points |  |  | US | 30 years | no noticeable change |
| difficulty of changing occupation | observed network instead of free movement | unemployment rate | 1.2 | percentage points |  |  | US | steady state | 5.3% against 4.1% |

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Occupations in the network | 464 | occupations |  |  | US | 2010-2017 |  |
| Change in long-term unemployment of dispatchers | 21 | % |  |  | US | automation scenario | automation risk 0.72 |
| Change in long-term unemployment of pharmacy aides | -17 | % |  |  | US | automation scenario | automation risk 0.72 |
