---
id: macro-model-data-base
title: More than 160 published models can be run side by side, and the same spending can come out positive or negative after a year
topic: macro-models
questions: [build, accuracy, parties]
level: [country]
places: [EU, US]
kind: model
result: In two models of the same family under three central-bank rules, each extra euro of government purchases changed GDP by 0.62 to 1.38 euros at once and by -0.37 to 1.57 euros over the first year.
meaning: Never report one number from one model. Run each policy through several models and several central-bank rules, show the range, and use the average as the central value.
trust: B
trust_why: Built by the team that runs the public archive; the range comes from a small illustration with two models, the wider pattern from many.
read: part
source: Binder, Lieberknecht, Quintana and Wieland, Model Uncertainty in Macroeconomics - On the Implications of Financial Frictions, IMFS Working Paper 114
year: 2017
url: https://macromodelbase.com/files/articles%20and%20papers/Other%20Articles/imfs-wp-114.pdf
checked: 2026-12-25
tags: [model-comparison, multipliers, open-source, central-bank, uncertainty]
scope: more than 160 published models, mainly for the US and the euro area, some for other countries and a few for groups of countries
detail: mostly quarterly, whole economy, no industries; some have banks and lending
open: yes
language: MATLAB or GNU Octave with Dynare
licence: source code on GitHub, no licence named; a separate replication set is GPL 3.0
tested: the archive checks that each model reproduces its published results; the paper reports that no single model forecasts best and that the average of several usually beats each one
---

## What they did

The [archive](https://www.macromodelbase.com/) rewrites published models so that they share the same variables and can
take the same policy rule and the same shock. Release 3.4.1 is from December 2025. The paper uses it to compare older
models with newer ones that include banks and lending.

## What they found

- The rule the central bank follows afterwards changes the effect of a spending package a lot, even within one model.
- A surprise rate rise cuts output and inflation about twice as much at first in models with lending problems as in
  older ones.
- For three well-known US models of ordinary size the answers were nearly the same: output about 0.3% lower three to
  four quarters after a 1 point rate rise ([Taylor and Wieland](https://www.ecb.europa.eu/pub/pdf/scpwps/ecbwp1261.pdf)).
  Agreement among cousins is not proof.
- Models used by euro area central banks gave 0.7 to 0.9 for government purchases, and 1.3 if rates are stuck at zero
  for two years.
- The [replication files](https://github.com/IMFS-MMB/mmb-rep) include open versions of closed official models: the
  European Commission's QUEST III, the ECB's NAWM, the Fed's SIGMA and the IMF's six-region projection model.

## Limits

Most models describe one economy without industries or household groups. Models share ideas and data, so the spread
between them understates what we do not know.

## Effects

| lever | change | outcome | effect | unit | low | high | place | horizon | note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| government purchases | +1% of GDP | GDP | 1.0 | % | 0.62 | 1.38 | EU | at once | two models, three central-bank rules, rates at zero for 6 quarters; middle of the range |
| government purchases | +1% of GDP | GDP | 0.6 | % | -0.37 | 1.57 | EU | first year | same runs; middle of the range |
| government purchases | +1% of GDP | GDP | 0.8 | % | 0.7 | 0.9 | EU | not given | euro area central bank models, normal times, cited in the paper |
| government purchases | +1% of GDP | GDP | 1.3 | % |  |  | EU | not given | same models, rates stuck at zero for two years |

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| models in the public archive | 160 | count |  |  | world | 2025 | more than |
