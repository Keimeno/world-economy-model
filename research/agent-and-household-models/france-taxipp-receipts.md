---
id: france-taxipp-receipts
title: Fed with tax records instead of a survey, a French model misses income tax by only 1%
topic: agent-and-household-models
questions: [accuracy, parties, data]
level: [country, household]
places: [FR]
kind: model
result: Taxipp, which runs on the open rule engine OpenFisca-France, gives 78.3 billion euros of net income tax for 2018 against 77.6 billion published, and nearly all benefits land within 6%.
meaning: Spend effort on who the households are before spending it on finer rules; wherever tax tables by income are published, weight our households to them.
trust: B
trust_why: Open account of misses for each tax and benefit by a research institute; checked for one year, the year its data come from, and partly tuned to the totals.
read: full
source: Duchesne, Dutronc-Postel, Garbinti, Josseran and Reutzel, Note de validation du modele de microsimulation Taxipp, Institut des politiques publiques
year: 2026
url: https://www.ipp.eu/wp-content/uploads/2026/02/Note_de_Validation_TAXIPP.pdf
checked: 2026-12-25
tags: [microsimulation, openfisca, tax, benefits, france, receipts, take-up]
scope: Taxes, social contributions and cash benefits of households in France
detail: 67.1 million people from matched tax, housing and benefit records, base year 2018
open: partly
language: OpenFisca rule engine (version 43.3.5 of its core)
licence: rules open, data only inside a secure centre
tested: Against official totals for 2018, income tax +0.9%, housing tax -3.0%, contribution on wages -0.4%, minimum income -5.7%, in-work benefit +9.0%, housing aid -0.1%
---

## What they did

The Institut des politiques publiques in Paris matches several administrative files (tax returns, housing register, benefits)
into one population and runs it through OpenFisca, the open code of French tax and benefit law. The note compares numbers of
people and euros with official totals for 2018.

## What they found

- Net income tax +0.9%, housing tax -3.0%. The general social contribution (CSG) fits on wages (-0.4%) and capital income
  (-0.7%), but is 13% too low on pensions and unemployment pay.
- Benefits: housing aid -0.1%, family allowance -5.6%, minimum income (RSA) -5.7%, disability +3.3%, in-work benefit +9.0%,
  because the model applies a reform of autumn 2018 to everybody at once while offices recalculate every three months.
- The model assumes that only 59% of those entitled to the minimum income claim it.
- Taxable income per family share fits within 1% from the third to the ninth tenth, but is 20% too low in the poorest tenth.
- Pensioners are 6% short and the unemployed 7%.

## Limits

- Checked in detail for one year only. Later years are carried forward with growth rates.
- Claim rates were set so that totals match, which makes those benefits look better than an independent test would.
- The matched records sit in a secure data centre, so outsiders cannot rerun it.

## Predicted and actual

| case | who | made | predicted | actual | unit | verdict |
| --- | --- | --- | --- | --- | --- | --- |
| French net income tax 2018 | Taxipp on tax records | 2026-02, for 2018 | 78.3 | 77.6 | billion euros | hit |
| French minimum income (RSA) 2018 | Taxipp on tax records | 2026-02, for 2018 | 10.9 | 11.5 | billion euros | 6% too low |
| French in-work benefit 2018 | Taxipp on tax records | 2026-02, for 2018 | 6.1 | 5.6 | billion euros | 9% too high |
| French housing aid 2018 | Taxipp on tax records | 2026-02, for 2018 | 16.2 | 16.2 | billion euros | hit |

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Net income tax in the model against official total | 0.9 | % |  |  | FR | 2018 | households from tax records |
| Social contribution on pensions and unemployment pay against official total | -13.1 | % |  |  | FR | 2018 |  |
| Taxable income per family share, poorest tenth, against official figure | -19.8 | % |  |  | FR | 2018 | 1,764 against 2,200 euros |
| Share of entitled people who claim the minimum income | 59 | % |  |  | FR | 2018 | monthly, set to match totals |
