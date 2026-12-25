# Agent-based and household models: what it adds up to

30 notes, checked on 25 December 2026. Names in brackets are note ids.

## In short

1. **Simulating single people and firms does not make GDP forecasts better.** The best known model beats a small statistical
   model for Austria by 26% one year ahead, but the gain is not reliable (`austria-agent-model-forecasts`). For Canada the edge
   over a one-line rule is 7% after one year and 18% after three (`canada-agent-model-canvas`). The widest open test finds the
   one-line rule better in 20 of 25 EU countries (`eu-agent-model-beforeit`). For inflation only the tuned Oxford model claims
   an edge. At the start of the 2008 crisis the detailed model was the worse one (`euro-area-agent-model-crises`).
2. **Detail pays when the first blow is known and the question is who gets hit.** An industry model with stocks put Britain's
   slump of spring 2020 at 21.5%; it was 22.1% (`uk-covid-input-output-forecast`). A network of job changes shows two
   occupations with the same automation risk going opposite ways (`jobs-network-automation`).
3. **For taxes and benefits the rules are the easy part, the households are the hard part.** The same US rules give 20% less
   income tax with survey households than with tax records (`us-tax-calculator-two-files`). The UK model on a survey is 12% short
   (`ukmod-vs-receipts`), the French one on tax records 1% over (`france-taxipp-receipts`). Given perfect facts, German rules hit
   real payments within 2% (`germany-gettsim-vs-records`).
4. **Pure rules make incomes too equal,** in 27 of 28 European countries, by 1.6 points of the Gini index on average
   (`euromod-vs-eurostat`). Reasons: unclaimed benefits (only 59% to 69% claim some large ones) and surveys that find 95% of wages but
   often less than a tenth of capital income (`eu-silc-income-coverage`).
5. **Responses to normal tax changes are small, except for mothers and second earners.** A Dutch income tax cut of 1.5 billion
   euros moves hours worked by at most 0.1%, a basic income by -5.5% (`dutch-work-model-vs-reforms`). Through the whole economy a
   cut for workers pays back 6% to 13% of its cost, one for employers about half (`euromod-quest-tax-feedback`).
6. **Speed is not the problem, testing is.** A quarter with 8,000 agents takes 0.02 seconds, with 8 million 47 seconds, on one core.
   One heavy model needed 114,000 processor hours just to be checked (`eurace-cost-of-testing`).

## Where the sources disagree

- **Does the Austrian model beat simple rules?** Its authors say it competes; Oxford finds it 3% to 12% worse than a one-line rule;
  the Bank of Italy's test finds it clearly worse for Austria itself. The rival, the size of the model and the way of scoring
  differ. Our reading: no dependable edge without tuning.
- **Does tuning save it?** Oxford reports errors 43% smaller after fitting seven settings (`oecd-agent-model-38-countries`), in an
  unreviewed paper that scores single random runs. Another study finds a setting that no method can recover in 10 of 21
  such models (`agent-model-parameters-unidentified`).
- **Can a model be shrunk?** For whole economies one study says yes (abstract only). For a housing market a tenth of the people
  gives a different market (`hungary-housing-model-size`).
- **Do language models make better agents?** One preprint says yes for groups of people, without testing a simple forecast and with
  a model that knew the outcome (`agenttorch-language-model-groups`).

## What to reuse or copy first

1. The test itself: fixed start dates, horizons of 1, 4 and 12 quarters, all countries, a one-line rule and "no effect" as rivals.
   BeforeIT (Apache 2.0) ships such a script, with start files for 27 EU countries.
2. EUROMOD's coded rules for the missing benefits. The program is open; the country rules seem to be free for any use, which has to
   be confirmed once the Commission's site is back. UKMOD must not go into a commercial product.
3. One household file per country with weights, plus one set of weights per region (`policyengine-uk-local-weights`), raised to
   national accounts by kind of income, with a tenth of the figures held back to measure the error.
4. Shares of people who claim each benefit, and Dutch work responses per group, both with ranges.
5. For shocks, the British industry model: stocks as buffers, only essential inputs stop production.
6. Compiled code with data in columns. Rust and Julia are both fine, a browser costs about half as much time again
   (`webassembly-vs-native`), graphics cards are not needed.

## What is missing

- All agent-based tests of GDP forecasts use revised data, none the figures known at the time, and none covers the inflation of
  2021 to 2023.
- No agent-based model here was checked against a real change of policy. Only the Dutch work model was.
- Household files that a commercial tool may use. LIS and Eurostat allow research only (`lis-household-files`).
- Any measured error for local results outside British income (`synthetic-gb-small-areas`).
- Not opened: the EUROMOD site (down, so no newer reports and no totals per tax and country), the journal version of the Austrian
  paper, the Italian study on model size (abstract only), the supercomputer paper by Gill and others.
- Read but left without a note: a 2026 draft that forecasts from one input-output table alone
  ([arXiv 2603.12412](https://arxiv.org/abs/2603.12412)). It looks good for Austria in five years picked afterwards, where a constant
  2% does nearly as well, and is 3.7 points too high for Germany on average.
