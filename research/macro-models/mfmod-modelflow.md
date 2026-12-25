---
id: mfmod-modelflow
title: The World Bank's country models run in free Python code, and six of them can be downloaded today
topic: macro-models
questions: [build, scale, data]
level: [world, country]
places: [world, BO, HR, IQ, NP, PK, TR]
kind: model
result: One model template is estimated separately for about 184 countries; the models for Bolivia, Croatia, Iraq, Nepal, Pakistan and Türkiye, and the Python engine that solves them, are published with free licences.
meaning: Start here. Use ModelFlow (or its idea) as our solver for country blocks, load the six open models first, and copy the template for the rest; it already runs the Fed's, Japan's and Denmark's models too.
trust: B
trust_why: Used by the World Bank for its twice-yearly forecasts and openly documented; the full linked world version and most country models are not public.
read: part
source: Burns and Hansen, The World Bank's MFMod Framework in Python with ModelFlow, World Bank (with Burns and others, Policy Research Working Paper 8965, 2019)
year: 2025
url: https://github.com/worldbank/MFMod-ModelFlow
checked: 2026-12-25
tags: [world-bank, open-source, python, semi-structural, developing-countries, solver]
scope: about 184 countries, each on its own or linked through trade, remittances and prices
detail: yearly; national accounts, budget, balance of payments, prices, a few broad sectors; size depends on each country's data; a climate version exists for 70 countries
open: partly (solver and six country models yes, the linked world model no)
language: Python (ModelFlow); built originally in EViews
licence: CC0 1.0 for the World Bank repository, an MIT-type licence for ModelFlow
tested: not as a model; the World Bank's January growth forecasts were on average 1.3 points above the outcome for the same year in 2010-2020, and 0.4 without 2020
---

## What they did

The World Bank gives each country the same set of equations: long-run relations from theory, short-run reactions
estimated on that country's data. Models used to run only in paid software. The Bank worked with the author of ModelFlow,
a free Python package started at Denmark's central bank, so that ministries can run them at no cost.

## What they found

- The template needs little data: it works for countries that publish only production-side accounts (around 10% of them).
- In a linked run, a country's export market grows with the imports of its partners, weighted by trade.
- [ModelFlow](https://github.com/IbHansen/Modelflow2) keeps the equations as text, turns them into fast code, traces
  which input caused which change in the result, and can solve backwards for the policy that reaches a target. Its
  documentation says a million formulas are not a problem.
- Its examples also hold FRB/US (US), Q-JEM (Bank of Japan) and ADAM (Danish statistics office). One engine for many
  published models saves us rewriting them.

## Limits

No industries beyond a few broad sectors, no household groups. The authors list weak spots: little feedback from debt to
interest rates and simple rules for budgets. The forecast errors come from a [separate study](https://documents1.worldbank.org/curated/en/099410204122333916/pdf/IDU059a788530925704a0b08f7e0c3e8b9e9d753.pdf)
and include staff judgement, not only the model.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| country models in MFMod | 184 | count | 181 | 186 | world | 2019-2026 | figure differs between World Bank pages |
| country models open for download | 6 | count |  |  | world | 2026 | BO, HR, IQ, NP, PK, TR |
| average January forecast minus outcome, GDP growth same year | 1.3 | points |  |  | world | 2010-2020 | 0.4 without 2020; too optimistic; IMF 1.5 and 0.7 |
