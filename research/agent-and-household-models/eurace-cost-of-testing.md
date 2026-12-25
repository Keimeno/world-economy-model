---
id: eurace-cost-of-testing
title: Checking one heavy agent-based model against data took 13 years of processor time and left many settings equally good
topic: agent-and-household-models
questions: [build, accuracy]
level: [country, firm, household]
places: [world]
kind: model
result: Trying 513 settings of 8 of the 33 parameters of Eurace@Unibi took 114,000 processor hours, about 13 minutes per run, for an economy of only 1,600 households and 80 firms.
meaning: Keep every block fast enough to run thousands of times on one computer, because a model that cannot be tested often cannot be trusted.
trust: B
trust_why: Open code and data and a precise account of cost and method; the test covers three monthly series and says little about forecasts.
read: part
source: Barde and van der Hoog, An empirical validation protocol for large-scale agent-based models, Bielefeld Working Papers in Economics and Management 04-2017
year: 2017
url: https://epflicht.ulb.uni-muenster.de/download/pdf/654890
checked: 2026-12-25
tags: [agent-based, calibration, speed, eurace, validation]
scope: Artificial economy with markets for goods, machines, work, credit and shares; not built from one country's accounts
detail: 1,600 households and 80 consumer goods firms, results by month
open: yes
language: C with the FLAME framework, MATLAB for analysis
licence: framework LGPL 3, model licence unknown
tested: Fit to monthly unemployment, output and inflation of 30 OECD countries and the euro area; two settings were best for 15 of 31 series; no forecast test
---

## What they did

Eurace@Unibi is a well-known artificial economy from Bielefeld University. The authors wanted to know which settings come
closest to real data. They ran 513 combinations of eight settings, about 1,000 runs each, on a computer cluster, scored every
combination against three monthly series for 31 economies, and used a statistical stand-in (a cheap formula fitted to the
scores) to guess good settings in between.

## What they found

- Cost: 513,000 runs, 114,000 processor hours. That is about 13 minutes per run (our division).
- The stand-in works: its guesses and the real scores agree closely (0.93 on a scale where 1 is perfect).
- Many settings cannot be told apart. For inflation in Spain 216 of 513 fit equally well, for US inflation 188, for German
  inflation 53. Unemployment is stricter: often fewer than five remain.
- One and the same setting is best for ten countries, among them Germany and the UK, although their economies differ.

## Limits

- 25 of the 33 settings were left at default, so the true uncertainty is larger.
- The best settings are odd in places: firms repay debt within 10 months in one group and 24 months in the other.
- The paper names two totals for the computing effort, 114,000 and 128,250 hours.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Processor time to test one agent-based model | 114000 | hours |  |  | world | 2017 | 513 settings, about 1,000 runs each |
| Processor time per run | 13 | minutes |  |  | world | 2017 | our division, 1,600 households and 80 firms |
| Settings that fit US inflation equally well | 188 | of 513 |  |  | US | to 2017 | at 90% confidence |
| Settings that fit German inflation equally well | 53 | of 513 |  |  | DE | to 2017 | at 90% confidence |
