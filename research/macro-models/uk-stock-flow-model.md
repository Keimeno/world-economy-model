---
id: uk-stock-flow-model
title: A Bank of England model that tracks who owes what to whom fits UK sector balances with about 100 data series
topic: macro-models
questions: [build, accuracy]
level: [country]
places: [GB]
kind: model
result: Around 100 series instead of the 6,500 in the UK accounts are enough to follow the surplus or deficit of households, firms, government and the rest of the world closely, but less well for banks and pension funds.
meaning: Take the bookkeeping, not the behaviour. Every payment in our engine should have a payer and a receiver, with an automatic check that all balances add to zero at every step.
trust: C
trust_why: Careful central bank paper, but it checks how well the accounts are reproduced, not whether forecasts came true, and one of its own results is called implausible by the authors.
read: part
source: Burgess, Burrows, Godin, Kinsella and Millard, A Dynamic Model of Financial Balances for the United Kingdom, Bank of England Staff Working Paper 614
year: 2016
url: https://www.bankofengland.co.uk/-/media/boe/files/working-paper/2016/a-dynamic-model-of-financial-balances-for-the-uk
checked: 2026-12-25
tags: [debt, financial-balances, accounting, stock-flow, central-bank]
scope: one country (UK) with a rest-of-world sector
detail: quarterly; households, firms, government, banks, central bank, insurers and pension funds, rest of the world; no industries
open: partly (equations and estimates printed, no code release found)
language: not given
licence: not given
tested: only for fit to the accounts of 1998-2014; its ten-year forecast is described as an exercise and not expected to be accurate
---

## What they did

The team built the UK's matrix of payments between sectors and the matching balance sheets, wrote simple rules for
spending, borrowing and the choice of assets, estimated them one by one on 1998-2014 data, and ran scenarios.

## What they found

- A set of check variables flags at once if money appears or vanishes anywhere in a run.
- A 10% rise in government spending raised GDP by roughly the amount spent; debt rose modestly and yields on government
  bonds by about 0.5 points ([summary by the authors](https://bankunderground.co.uk/2016/10/26/a-dynamic-model-of-financial-balances-for-the-united-kingdom/)).
- A sudden stop of foreign lending came out slightly good for GDP. The authors do not believe it: the model lacks the
  fear and disruption of a real crisis.

## Limits

I found no public list of dated forecasts for this family. Supporters say the US model of the Levy Institute foresaw the
downturns of 2001 and 2008, but I saw that claim only in a search excerpt of a survey by two of its users. Behaviour
rules are simple and can break when policy changes. Free tools exist to write such models: sfcr for
[R](https://github.com/joaomacalos/sfcr), and [MacroStat](https://github.com/KarlNaumann/MacroStat) for Python (MIT
licence).

## Effects

| lever | change | outcome | effect | unit | low | high | place | horizon | note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| required capital of banks | +1 point | GDP | -0.1 | % |  |  | GB | largest effect within 10 years | loan volumes to firms about -4% |
| required capital of banks | +1 point | interest rate on loans to firms | 0.15 | points |  |  | GB | largest effect within 10 years |  |
