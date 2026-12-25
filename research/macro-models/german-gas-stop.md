---
id: german-gas-stop
title: In the German gas debate the 30-industry world model alone said a loss of 0.2 to 0.3%; the published 0.5 to 3% leaned on a much simpler model
topic: macro-models
questions: [accuracy, build, scale]
level: [country, sector]
places: [DE]
kind: backtest
result: For a stop of Russian energy in March 2022 a linked model of 40 countries and 30 industries gave a loss of 0.2 to 0.3% of German GDP, a simple model with gas as an input of its own gave 2.2%, and the authors published 0.5 to 3%; critics later counted a one-year loss of 4.1%.
meaning: Give every critical input its own line in our industry layer, because this table lumped gas with electricity and water and its answer was about a tenth of the simple model's; always run a simple formula next to the big model and add the fall in spending that both leave out.
trust: B
trust_why: A dated forecast with its settings printed and its gaps named by the authors, but what the stop really cost is still disputed.
read: part
source: Bachmann, Baqaee, Bayer, Kuhn, Löschel, Moll, Peichl, Pittel and Schularick, What if? The Economic Effects for Germany of a Stop of Energy Imports from Russia, ECONtribute Policy Brief 028
year: 2022
url: https://www.econtribute.de/RePEc/ajk/ajkpbs/ECONtribute_PB_028_2022.pdf
checked: 2026-12-25
tags: [energy, gas, germany, supply-chains, input-output, sanctions]
---

## What they did

Eleven days after the invasion of Ukraine nine economists estimated what a sudden stop of Russian energy would cost.
They took the model of Baqaee and Farhi as it was (see baqaee-farhi-network-model). Then they used a much simpler model
with low values for how easily energy can be replaced, once for 10% less oil, gas and coal and once for 30% less gas.
The outcome below comes from the [look back by three of them](https://www.brookings.edu/wp-content/uploads/2023/09/Moll-et-al_16820-BPEA-FA23_WEB.pdf)
in 2023 and from critics.

## What they found

- The big model has no gas industry. Gas shares one line with electricity and water, which cannot replace it in many
  factories. The authors themselves call the 0.2 to 0.3% likely too low.
- The upper end came from the simple model: 2.2% of GDP, or 2.3% of national spending, rounded up to 3% as a margin for
  what none of their models contain, above all the drop in spending that follows such a shock.
- Everything hangs on how easily gas can be replaced. In the look back, 20% less gas costs 20% of output if nothing can
  replace it, 2.7% with a value of 0.05 and 0.2% with a value of 1.
- Russia cut supplies in June 2022 and stopped them at the end of August. Industry used 26% less gas and households 17%
  less, close to the 26% and 16% the group had written down in August 2022. For power plants it expected 45% and got 2%.
- Chemicals and glass shrank by up to 20%, but total industrial output hardly moved, because firms imported the
  gas-heavy parts. The linked model had pointed to this way out, so it was better at the mechanism than at the size.

## Limits

The cost of the stop cannot be observed. GDP in 2022 was close to 2% higher than in 2021, but
[Krebs and Weber](https://docs.iza.org/dp17043.pdf) point out that this growth came before the second quarter. Against
the joint forecast of five institutes from spring 2022 they find a loss of 4.1% over the year to March 2023. Their count
holds everything the war changed, not only gas, and Krebs wrote one of the high forecasts himself. James Hamilton, who
discussed the look back, calls the group's prediction largely correct. The stop also came later and in steps, not at once
in March. The 2023 paper gives the forecast as 1 to 3%, the original says 0.5 to 3%. The forecasts of the Bundesbank,
unions and business groups (5.1 to 12.7%) are in germany-without-russian-gas-2022 under past-events.

## Effects

| lever | change | outcome | effect | unit | low | high | place | horizon | note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Russian energy imports | full stop | GDP | -0.25 | % | -0.3 | -0.2 | DE | first year | linked model with 30 industries, gas not separate, likely too low; middle of the range |
| supply of oil, gas and coal | -10% | GDP | -1.3 | % |  |  | DE | first year | simple model; the text of the paper says 8% less energy and 1.4 |
| gas supply | -30% | GDP | -2.2 | % |  |  | DE | first year | simple model with gas as an input of its own |

## Predicted and actual

| case | who | made | predicted | actual | unit | verdict |
| --- | --- | --- | --- | --- | --- | --- |
| end of Russian gas to Germany | Bachmann and others, linked industry model alone | 2022-03 | -0.3 to -0.2 | -4.1 to 0 | % GDP in the first year against no stop (outcome: critics' count, and no visible slump) | likely too small a loss, as the authors said |
| end of Russian gas to Germany | Bachmann and others, simple model with 30% less gas | 2022-03 | -2.2 | -4.1 to 0 | % GDP in the first year against no stop (outcome: critics' count, and no visible slump) | plausible, true cost disputed |

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| loss by a shortcut formula with gas as its own input | 0.72 | % of national spending |  |  | DE | first year | 30% less gas, share of gas in spending triples |
| industries in the linked model | 30 | count |  |  | world | 2022 | gas, electricity and water share one line |
