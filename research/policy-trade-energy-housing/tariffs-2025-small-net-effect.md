---
id: tariffs-2025-small-net-effect
title: The 2025 US tariffs moved large sums between groups but changed total welfare by about a tenth of a percent of GDP
topic: policy-trade-energy-housing
questions: [parties, accuracy, build]
level: [country, sector]
places: [US]
kind: estimate
result: Raising the average US tariff from 2.4% to 9.6% changed total US real consumption by between -0.13% and +0.10% of GDP, while US importers paid about 90% of the tariffs.
meaning: Our trade part should report consumer losses, producer gains, tariff revenue and the net separately, and run both cases (foreign prices fixed, foreign prices react), because the sign of the net depends on that choice.
trust: B
trust_why: Full method and data to December 2025, but it is a conference draft about the first year only, and its discussant gets a far wider range.
read: part
source: Pablo Fajgelbaum and Amit Khandelwal, Tariffs in 2025 - Short-Run Impacts on the U.S. Economy, Brookings Papers on Economic Activity, conference draft March 2026
year: 2026
url: https://www.brookings.edu/articles/tariffs-in-2025-short-run-impacts-on-the-us-economy
checked: 2026-12-25
tags: [tariffs, trade, prices, welfare, tax-revenue]
---

## What they did

They used monthly US customs data to December 2025. They first compared goods hit by higher tariffs with goods hit less,
then put the measured reactions into a trade model with many sectors linked by input-output tables. The model is a
before-and-after picture: no investment, no uncertainty, no central bank.

## What they found

- The average applied tariff rose 7.3 points, less than the headlines, because 57% of imports still entered free of duty.
- Importers paid 90% of the tariffs. The range is 80% to 100%, depending on controls and time span.
- A 1% rise in the tariff-inclusive cost cut the import value of a targeted good by 1.81% after one quarter.
- Dearer imports cost buyers 0.85% of GDP and dearer home-made goods another 1.69%. Revenue (1.37%) and higher wages and
  profits (1.08%) offset nearly all of both.
- If every partner had answered in kind, the net would have been a loss of 0.34% of GDP.
- With workers free to change sector (closer to the long run), the range widens to -0.50% to +0.28%.
- Customs revenue was 264 billion dollars, 4.9% of federal receipts.
- US factory employment fell 0.53% in 2025 despite the tariffs.

## Effects

| lever | change | outcome | effect | unit | low | high | place | horizon | note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| average tariff rate | +7.3 points | real consumption (net welfare) | -0.02 | % GDP | -0.13 | 0.10 | US | first year | midpoint is ours; low if foreign prices stay fixed, high if they react |
| average tariff rate | +7.3 points, all partners retaliate in kind | real consumption (net welfare) | -0.34 | % GDP |  |  | US | first year | only in the case where foreign prices react |
| average tariff rate | +7.3 points, workers can change sector | real consumption (net welfare) | -0.11 | % GDP | -0.50 | 0.28 | US | longer run | midpoint is ours |
| average tariff rate | +7.3 points | consumer loss from dearer imports alone | -0.85 | % GDP | -0.88 | -0.85 | US | first year | before revenue and income gains |
| tariff on a good | each 1% of tariff cost | price paid by importers | 0.90 | % | 0.80 | 1.00 | US | 1 quarter | 90% paid by the US side |
| tariff on a good | each 1% of tariff cost | import value of that good | -1.81 | % | -2.79 | -0.83 | US | 1 quarter | 95% range computed from the standard error of 0.50 |

## Predicted and actual

| case | who | made | predicted | actual | unit | verdict |
| --- | --- | --- | --- | --- | --- | --- |
| US consumer prices after the 2025 tariffs | trade model in this paper | 2026-03 | 2.6 to 6.2 | 2.8 | % change, 2024q4 to 2025q4 | not a clean test, actual includes all other causes; the authors expect the model to overstate shop prices |
| US goods trade as a share of GDP | trade model in this paper | 2026-03 | -1.4 to -1.2 | -1.1 | points of GDP, 2024q4 to 2025q4 | close, but computed after the fact |

## Limits

The authors cannot tell from the data which case (foreign prices fixed or reacting) is right. The discussant Nitya
Pandalai-Nayar shows that a simple dynamic formula gives anything from -2.7% to +2.8% and that letting capital adjust at
least doubles the losses (https://www.brookings.edu/wp-content/uploads/2025/12/1c_Brookings_discussion.pdf). Much larger
output losses are found in tariffs-contractionary-us-1840-2024.
