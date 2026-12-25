<!-- Built by tools/build-index.mjs. Do not edit: change the notes and build again. -->
# Research index

418 notes, each on one source: what was found, what it means for our engine, and how far to trust it.
Start with [WHAT-IT-MEANS.md](WHAT-IT-MEANS.md) for the short version. How to add a note: [HOW-TO-ADD.md](HOW-TO-ADD.md).

## Tables for code

| File | Rows | What is in it |
| --- | --- | --- |
| [effects.csv](effects.csv) | 1023 | Policy lever, change, outcome, size of the effect with its range. In a backtest leave out every row with a `source_year` after the event |
| [predicted-vs-actual.csv](predicted-vs-actual.csv) | 285 | What was predicted for an event and what happened |
| [numbers.csv](numbers.csv) | 1212 | Every other key figure |
| [datasets.csv](datasets.csv) | 43 | Data sources: coverage, detail, licence, access |
| [models.csv](models.csv) | 40 | Existing models: scope, open or closed, tested or not |
| [sources.csv](sources.csv) | 418 | Every source with its link |
| [index.json](index.json) | 418 | All notes without their text |

Effect sizes by area: who governs (275), AI (159), income tax (77), trade and tariffs (71), public spending and budgets (47), energy and climate (41), migration (30), interest rates, banks and money (29), business tax (28), minimum wage (27), robots and computers (27), housing and rents (26), unemployment benefits and cash (26), public investment (25), VAT and consumption taxes (20), places and firms (18), wealth, inheritance and property tax (18), family policy (16), rules and regulation (15), education and research (13), exchange rate (10), pensions and working time (10), job schemes and training (7), sanctions and bans (5), other (3).
Look one up with `node tools/find.mjs --effects "minimum wage"`.

## By topic

| Topic | Notes | What it adds up to |
| --- | --- | --- |
| [How good forecasts have been](forecast-record/_index.md) | 23 | [summary](forecast-record/_summary.md) |
| [Scoring party programmes and governments](party-platforms/_index.md) | 31 | [summary](party-platforms/_summary.md) |
| [Models of whole economies](macro-models/_index.md) | 24 | [summary](macro-models/_summary.md) |
| [Agent-based and household models](agent-and-household-models/_index.md) | 30 | [summary](agent-and-household-models/_summary.md) |
| [AI and growth: scenarios and limits](ai-growth/_index.md) | 31 | [summary](ai-growth/_summary.md) |
| [AI and jobs: what has been measured](ai-jobs/_index.md) | 33 | [summary](ai-jobs/_summary.md) |
| [Effect sizes: taxes, spending, work, pensions](policy-tax-work/_index.md) | 43 | [summary](policy-tax-work/_summary.md) |
| [Effect sizes: trade, energy, housing, migration, money](policy-trade-energy-housing/_index.md) | 42 | [summary](policy-trade-energy-housing/_summary.md) |
| [Past events: predicted against actual](past-events/_index.md) | 28 | [summary](past-events/_summary.md) |
| [Regions, cities and districts](local-effects/_index.md) | 29 | [summary](local-effects/_summary.md) |
| [Language models in forecasting and simulation](language-models/_index.md) | 33 | [summary](language-models/_summary.md) |
| [Data we could use](data-sources/_index.md) | 40 | [summary](data-sources/_summary.md) |
| [Lessons from other fields](other-fields/_index.md) | 31 | [summary](other-fields/_summary.md) |

## By question

### What would a party's policies do to the economy?

188 notes, mostly in [Scoring party programmes and governments](party-platforms/_index.md), [Effect sizes: taxes, spending, work, pensions](policy-tax-work/_index.md), [Effect sizes: trade, energy, housing, migration, money](policy-trade-energy-housing/_index.md), [Past events: predicted against actual](past-events/_index.md). To start with:

- [Governing parties in 12 countries at least partly kept 61% of their election promises](party-platforms/schneider-thomson-2026-promises-kept.md) _(A, 2026)_
- [The 2017 US corporate tax cut raised investment by about a tenth and wages by far less than promised](policy-tax-work/us-2017-corporate-tax-cut-results.md) _(A, 2024)_
- [Over 88 studies the effect of immigration on native wages is centred on zero, with a wide spread around it](policy-trade-energy-housing/immigration-wages-meta-analysis.md) _(A, 2025)_
- [The US business tax cut of 2017 raised investment by about 11%, but pay by about $750 a year instead of the promised $4,000 to $9,000](past-events/us-tax-reform-2017.md) _(A, 2024)_
- [Left-run Swedish municipalities spend about 2% more, but only under one definition of left-run](party-platforms/korpi-lakomaa-swedish-municipalities.md) _(B, 2026)_
- [Foreign top earners follow low taxes across borders, resident top earners hardly do](policy-tax-work/top-earners-move-mainly-when-foreign.md) _(A, 2020)_
- [Corrected for selective publishing, interest rate rises move output and prices far less than the average study says](policy-trade-energy-housing/interest-rates-output-prices-meta.md) _(A, 2025)_
- [The US tariffs of 2018-2019 raised import prices one for one and cost some factory jobs, but not the 400,000 jobs one model predicted](past-events/us-tariffs-2018.md) _(A, 2019)_
- [ZEW shows which tenth of German households gains or loses under seven party programmes](party-platforms/zew-2025-german-household-plans.md) _(B, 2025)_

### What happens to the economy and to jobs as AI grows?

87 notes, mostly in [AI and jobs: what has been measured](ai-jobs/_index.md), [AI and growth: scenarios and limits](ai-growth/_index.md). To start with:

- [AI use in EU firms jumped from 20% to 32.5% in one year, with 47 points between first and last country](ai-jobs/ai-use-eu-firms.md) _(A, 2026)_
- [By late 2026 AI shows up clearly in US investment and some prices, but hardly in productivity or jobs](ai-growth/ai-effect-on-us-economy-so-far-fed.md) _(B, 2026)_
- [US official job projections get the direction right four times in five but barely beat assuming that nothing shifts](ai-jobs/us-job-projections-checked.md) _(A, 2026)_
- [The same task formula with other published inputs gives ten times the AI gain](ai-growth/aghion-bunel-ai-growth-range.md) _(B, 2024)_
- [18% of US firms used AI around the turn of 2026, 32% weighted by staff, and only 2% of users cut jobs over it](ai-jobs/ai-use-us-firms.md) _(A, 2026)_
- [Electric power raised factory productivity only 40 years after the first power station](ai-growth/electricity-took-40-years.md) _(B, 1990)_
- [US places hit by Chinese imports regained their jobs after 2010, the workers who were hit did not regain their pay](ai-jobs/china-shock-places-and-people.md) _(A, 2025)_
- [Half a point more growth from AI slows the rise of US debt but does not stop it](ai-growth/ai-and-government-debt-furman.md) _(B, 2026)_
- [Five years after losing a steady job people earn about 10% less in Denmark and Sweden, about 30% less in Southern Europe](ai-jobs/job-loss-costs-by-country.md) _(A, 2023)_

### How close can predictions get?

251 notes, mostly in [Past events: predicted against actual](past-events/_index.md), [How good forecasts have been](forecast-record/_index.md), [Models of whole economies](macro-models/_index.md). To start with:

- [The US business tax cut of 2017 raised investment by about 11%, but pay by about $750 a year instead of the promised $4,000 to $9,000](past-events/us-tax-reform-2017.md) _(A, 2024)_
- [Growth forecasts are close to right on average in normal years and 4 to 7 points too high in recession years](forecast-record/recessions-missed.md) _(A, 2014)_
- [Theory-based models forecast the US economy as well as the Fed's staff, and both are poor beyond the current quarter](macro-models/dsge-models-vs-simple-forecasts.md) _(A, 2010)_
- [The US tariffs of 2018-2019 raised import prices one for one and cost some factory jobs, but not the 400,000 jobs one model predicted](past-events/us-tariffs-2018.md) _(A, 2019)_
- [Every central bank missed the 2021 to 2023 inflation surge by 3 to 5 points, and private forecasters missed it just as badly](forecast-record/central-banks-missed-inflation-surge.md) _(A, 2024)_
- [Models made before NAFTA got its effect on trade by industry wrong, while a similar model got the revenue from Spain's tax reform right](macro-models/nafta-models-vs-outcome.md) _(B, 2014)_
- [Germany's first national minimum wage cost far fewer jobs than the 425,000 to 910,000 that a leading forecast expected](past-events/germany-minimum-wage-2015.md) _(A, 2018)_
- [A plain average of several forecasts is hard to beat, and clever weights usually add nothing](forecast-record/simple-average-of-forecasts.md) _(A, 2023)_
- [Left alone, the Bank of England's model predicts inflation about as well as a one-line statistical rule](macro-models/bank-of-england-model-race.md) _(B, 2026)_

### How fine can it go: world, country, region, household?

129 notes, mostly in [Regions, cities and districts](local-effects/_index.md), [Agent-based and household models](agent-and-household-models/_index.md). To start with:

- [Places hit by Chinese imports had not recovered nine years after the shock peaked](local-effects/china-shock-losses-last.md) _(A, 2021)_
- [Comparable household files exist for 52 countries, but commercial use is forbidden](agent-and-household-models/lis-household-files.md) _(A, 2026)_
- [A dollar of outside money raises local output by about 1.80 dollars, and a job-year costs about 50,000 dollars](local-effects/local-spending-multiplier.md) _(A, 2018)_
- [An agent-based model of Austria beats a small statistical model on GDP, but not reliably](agent-and-household-models/austria-agent-model-forecasts.md) _(B, 2026)_
- [Official German forecasts get about 60% of the differences in job growth between districts right](local-effects/iab-district-forecasts-tested.md) _(B, 2026)_
- [The Bank of Italy's open agent-based model is fast, but a one-line rule forecasts GDP better in 20 of 25 EU countries](agent-and-household-models/eu-agent-model-beforeit.md) _(B, 2026)_
- [Germany's coal exit is expected to cost the most affected region about 2% of its output, and little shows in the job figures so far](local-effects/coal-exit-german-regions.md) _(B, 2025)_
- [An open life-course model follows UK households for eight years with incomes about 10% too high](agent-and-household-models/simpaths-life-course.md) _(B, 2025)_
- [The EU's regional model finds large gains from cohesion funds, without a check against what the regions really did](local-effects/rhomolo-eu-regional-model.md) _(B, 2024)_

### How do we build it, and how fast can it run?

176 notes, mostly in [Models of whole economies](macro-models/_index.md), [Agent-based and household models](agent-and-household-models/_index.md), [Lessons from other fields](other-fields/_index.md). To start with:

- [Theory-based models forecast the US economy as well as the Fed's staff, and both are poor beyond the current quarter](macro-models/dsge-models-vs-simple-forecasts.md) _(A, 2010)_
- [The same small model runs up to 160 times slower in plain Python than in compiled code](agent-and-household-models/agent-framework-speeds.md) _(B, 2026)_
- [NASA grades every important simulation on eleven separate points and warns against adding them up](other-fields/nasa-grades-its-simulations.md) _(A, 2024)_
- [Left alone, the Bank of England's model predicts inflation about as well as a one-line statistical rule](macro-models/bank-of-england-model-race.md) _(B, 2026)_
- [An agent-based model of Austria beats a small statistical model on GDP, but not reliably](agent-and-household-models/austria-agent-model-forecasts.md) _(B, 2026)_
- [The plain middle value of many COVID-19 forecasts was more reliable than any single model](other-fields/middle-of-many-models-beats-each-one.md) _(A, 2022)_
- [Ray Fair's free 37-country model has published every forecast since 1983, with an average miss of 1.24 points for growth](macro-models/fair-mc-model.md) _(B, 2026)_
- [The Bank of Italy's open agent-based model is fast, but a one-line rule forecasts GDP better in 20 of 25 EU countries](agent-and-household-models/eu-agent-model-beforeit.md) _(B, 2026)_
- [Weather forecasts gained about one day of range per decade, and every forecast was scored](other-fields/weather-one-day-per-decade.md) _(A, 2015)_

### Which data do we need?

86 notes, mostly in [Data we could use](data-sources/_index.md). To start with:

- [Official surveys put AI use at a third of EU firms and a fifth of US firms](data-sources/ai-adoption-surveys.md) _(A, 2026)_
- [The BIS fills the gaps on credit, house prices and central bank rates](data-sources/bis-statistics.md) _(A, 2026)_
- [European household records are open only to recognised research bodies](data-sources/eu-silc.md) _(A, 2026)_
- [Eurostat is rich and open, but it overwrites its own past](data-sources/eurostat-database.md) _(A, 2026)_
- [Eurostat's trade tables are two years fresher than the OECD's](data-sources/figaro.md) _(A, 2026)_
- [The best archive of old US figures forbids storing them and using them for AI](data-sources/fred-alfred.md) _(A, 2026)_
- [Jobs by occupation and district come from the German employment agency](data-sources/germany-employment-agency.md) _(A, 2026)_
- [The IMF's old country forecasts can still be read as they were at the time](data-sources/imf-weo-editions.md) _(A, 2026)_
- [One open OECD service holds most inputs for rich countries, from tax rates to share prices](data-sources/oecd-data-api.md) _(A, 2026)_

### Where do language models belong, and where not?

41 notes, mostly in [Language models in forecasting and simulation](language-models/_index.md). To start with:

- [AI stand-ins for real survey members missed the true answers by 12 points on average](language-models/pew-synthetic-polls.md) _(A, 2026)_
- [Language models remember past economic data, so backtests inside their training period prove nothing](language-models/memorization-problem.md) _(A, 2025)_
- [ChatGPT looked good at US inflation in a simulated past and poor in a live test](language-models/chatmacro-live-inflation.md) _(B, 2026)_
- [Language models predict household decisions worse than a small statistical model and overstate how households react](language-models/householdbench.md) _(B, 2026)_
- [A language model that only fills in the form and explains the result made an economic model usable in two minutes; the same language model without it often failed](language-models/ifpri-model-assistant.md) _(B, 2026)_
- [The price of a given level of model ability has fallen about thirteenfold a year](language-models/price-of-thought.md) _(B, 2026)_
- [With current data in the prompt, GPT-4o forecast the euro area about as well as the ECB's professional panel, but 2,368 personas all said the same](language-models/ecb-survey-llm-panel.md) _(B, 2025)_
- [Restricting a web search to old dates does not keep the future out of a backtest](language-models/dated-web-search-leaks.md) _(B, 2026)_
- [Models know the usual direction of economic effects but hardly ever recognise "no effect" or a direction that flips with the setting](language-models/econcausal-signs.md) _(B, 2026)_

