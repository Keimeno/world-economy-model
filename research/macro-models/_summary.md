# Models of whole economies: what it adds up to

No existing model does what we want, but most parts are free to take. Models are weak at predicting the path of an
economy and useful for the effect of a policy if the conditions are stated. A model that knows who buys from whom came
within a point of Britain's lockdown slump, but a similar one was likely far too low for the end of Russian gas, because
gas was not a line of its own. Trade by industry is the weakest spot of forecasts made before the event. The same policy
can change sign from one model to the next, so the engine should run several settings and show the range.

## What has held up

| Task | Result | Note |
| --- | --- | --- |
| Growth and inflation a year ahead | Theory-based, statistical and staff forecasts for the US were equally poor; the longest public record misses growth by 1.24 points | dsge-models-vs-simple-forecasts, fair-mc-model |
| Same, UK 2015-2025 | A large model left alone was as good as a one-line rule; good starting data mattered more | bank-of-england-model-race |
| UK lockdown, second quarter of 2020 | A 55-industry model said -21.5%, the outcome was -22.1%; one case, with some luck in the inputs | uk-lockdown-input-output-forecast |
| End of Russian gas to Germany | A 30-industry world model alone said 0.2 to 0.3% loss, a simple model 2.2%, the published range was 0.5 to 3%; critics count 4.1% | german-gas-stop |
| Output of 500 industries after 7 years | 42% closer than trends, still 19% off on average | usage-500-industry-forecast |
| Trade by industry after a trade deal | No match (-0.12) for a 1992 NAFTA model; a replay with GTAP got the pattern (0.86) but too little growth; tax revenue in Spain matched well (0.99) | nafta-models-vs-outcome, gtap-model-and-data |
| Income 24 to 44 years ahead | From 22% too high to 65% too low for Korea | ltgm |

## How far models differ on one policy

- Two years of public investment worth 1% of GDP: 1.1 to 2.2% more GDP in the US if interest rates are held, 0.9 to 1.3%
  for one year in normal times (seven-models-one-stimulus).
- One spending package in two related models under three central-bank rules: -0.37 to 1.57% in the first year
  (macro-model-data-base).
- EU climate target: -0.39 to +0.50% of GDP (eu-climate-target-three-models). US tax bill of 2025: -2.9 to +0.8% in the
  long run (us-tax-bill-seven-modellers).
- One model over ten years of its own versions: a factor of two (frb-us-effects-moved-between-versions).

Three assumptions explain most of this, as I read the sources: how the central bank reacts, whether there is spare
capacity, and whether public debt pushes up interest rates. They must be visible switches in our engine.

## Where sources disagree

- **How to test.** Kehoe compares predictions with raw outcomes and finds failure. Adao, Costinot and Donaldson say this
  mixes the policy with everything else; their test does not reject a model whose raw match was only 0.04. We need both.
- **The gas stop.** The authors and an outside discussant see their 0.5 to 3% confirmed. Krebs and Weber compare GDP with the
  forecast made before and count 4.1%, which holds everything the war changed.
- **Trade by industry.** Kehoe finds no match for the models of 1992. A 2015 replay with GTAP and data from before the deal
  matched the pattern (0.86), but its authors knew the result, and total trade grew far too little in it.
- **How poor forecasts are.** Edge and Gürkaynak call them poor. Sims answers that nothing available at the time did
  better.
- **How much theory.** Fair's data-driven model clearly beat a theory-based one in his own comparison. Tests by others
  put theory-based and statistical models level. In practice 18 of 24 European central banks mix theory and fit (ecb-mc).

## What to reuse or copy first

1. **ModelFlow and the World Bank's open country models** (Python, free licences) as solver and template for countries.
2. **PyFRB/US** as the check for the US, and the printed equations of **ECB-MC** as the blueprint for Europe.
3. **GTAP 10 tables** (free, 141 regions, 65 industries) with the step-by-step method of **Baqaee and Farhi** for the
   linked core, with critical inputs such as gas split out. Take the table-loading code of the **BIS model** for OECD
   tables.
4. **Macro Model Data Base** to get a range of answers; it holds open versions of QUEST III, NAWM and SIGMA.
5. The **Bank of England's test package**, a public list of dated forecasts as Fair keeps it, and the split test of Adao
   and others for our backtests.
6. **OG-Core** only in advance and offline (over two hours per run) for pensions and debt.

## Models asked for that have no note of their own

| Model | Size | Open? | Where |
| --- | --- | --- | --- |
| GIMF (IMF) | several world regions; goods split into traded and not traded | documented, no public code; the small G3MOD is fully public | seven-models-one-stimulus |
| QUEST, E-QUEST (European Commission) | versions with 1 to many countries | no; an older euro area version is in the Macro Model Data Base | eu-climate-target-three-models |
| GEM-E3 | 46 countries and regions, 51 products | no; OPEN-GEM is (AGPL) but needs GAMS and GTAP 11 | eu-climate-target-three-models |
| E3ME | 61 regions, 44 industries (70 in Europe) | no | eu-climate-target-three-models |
| METRO (OECD) | 64 regions, 65 industries | made public, needs GAMS; licence not checked at the source | gtap-model-and-data |
| Oxford Economics | 87 economies and 6 blocs | no | nigem |
| Penn Wharton | US, households by age, income and health | documented, no public code | og-core |
| International Futures | 188 countries, 10 linked topics, up to 2150 | called open source by its makers | covered under another topic |

## What is missing

- No independent error record for NiGEM, Oxford, GIMF, QUEST, E3ME, OG-Core or the BIS model.
- No test of any of these models for regions, districts or household groups.
- I found no open model that joins many countries, industries, households and time. That gap is ours to fill, and to prove.
- Not opened: Kehoe's 2005 study and the 2017 review with Pujolàs and Rossbach (access refused), the OECD's METRO pages
  (access refused), the EU's model inventory (offline), and the survey of stock-flow models (access refused).
