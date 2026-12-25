---
id: seven-models-one-stimulus
title: Seven official models agree on a short stimulus but differ by a factor of two once interest rates are held down
topic: macro-models
questions: [parties, accuracy, build]
level: [country]
places: [US, EU]
kind: review
result: One year of extra public investment worth 1% of GDP raised US GDP by 0.9 to 1.3% in six models, but two years of it with interest rates held still gave anything from 1.1% (the Fed's FRB/US) to 2.2% (the IMF's GIMF).
meaning: Store effect sizes with their conditions (how long, which central-bank reaction, which kind of spending). Without those three labels a multiplier is not usable in our engine.
trust: B
trust_why: Seventeen authors from six institutions ran identical tests; the models share many ideas, so agreement among them is not independent proof.
read: part
source: Coenen and others, Effects of Fiscal Stimulus in Structural Models, IMF Working Paper 10/73
year: 2010
url: https://www.imf.org/external/pubs/ft/wp/2010/wp1073.pdf
checked: 2026-12-25
tags: [multipliers, stimulus, model-comparison, interest-rates, imf, european-commission]
---

## What they did

The European Commission (QUEST), IMF (GIMF), Fed (FRB/US and SIGMA), Bank of Canada (BoC-GEM), ECB (NAWM) and OECD ran
the same seven measures, each worth 1% of GDP, for one or two years, with the central bank reacting as usual or holding
its rate for one or two years.

## What they found

- Public investment and purchases had the largest effect, transfers to households without savings came close, and
  general transfers and cuts in income or company tax had small effects in all models.
- The spread comes from prices: where prices react more, a fixed rate means a lower real rate and a bigger boost.
- A lasting increase works much less well than a temporary one, because people expect later taxes: 0.7% instead of
  about 1.05% in the first year in GIMF, 0.3% instead of 0.8% in QUEST. This matters for us, since party programmes are mostly lasting measures.
- Effects are smaller in Europe than in the US, mainly because prices move more slowly, less because of trade.
- In the long run, 10% of GDP more US debt lowers US GDP by 0.30 to 0.71% in GIMF, depending on whether lower transfers
  or higher company tax pay for it, and GDP elsewhere by about 0.2%.

## Limits

These are model results, not tests against events. GIMF, QUEST and the others are official tools without public code.
GIMF is [documented by the IMF](https://www.imf.org/external/pubs/ft/wp/2010/wp1034.pdf) and written for the TROLL
program. The IMF's small newer world model [G3MOD](https://www.imf.org/en/publications/wp/issues/2024/12/14/g3mod-a-multi-country-global-forecasting-model-559489/index.md)
(US, euro area, China, rest) does come with all its code.

## Effects

| lever | change | outcome | effect | unit | low | high | place | horizon | note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| public investment | +1% of GDP for 1 year | GDP | 1.1 | % | 0.9 | 1.3 | US | first year | six models, central bank reacts as usual; middle of the range |
| public investment | +1% of GDP for 2 years | GDP | 1.65 | % | 1.1 | 2.2 | US | during the stimulus | interest rate held for two years; middle of the range |
| public investment | +1% of GDP for 1 year | GDP | 1.0 | % |  |  | EU | first year | four models, all close to 1 |
| public investment | +1% of GDP for 2 years | GDP | 1.35 | % | 1.1 | 1.6 | EU | during the stimulus | interest rate held for two years; middle of the range |
| government purchases, lasting | +1% of GDP | GDP | 0.5 | % | 0.3 | 0.7 | US | first year | QUEST 0.3, GIMF 0.7; both below 0 in the long run |
| government purchases, one year | +1% of GDP | GDP | 0.9 | % | 0.8 | 1.05 | US | first year | QUEST 0.8, GIMF 1.05 |
