# Data we could use: what the notes add up to

**Do we have to collect every share price, every law and every country's GDP? No.** Seven free sources are enough for a first version.
The hard part is not the amount of data. It is keeping dated copies, and turning party programmes into measures with a size and a date.

## The smallest useful set (first version)

| Source | What we take | Why this one |
| --- | --- | --- |
| [World Bank](world-bank-wdi.md) | people, income, prices and trade for 217 economies | clear open licence, more than 120 dated editions |
| [OECD service](oecd-data-api.md) | national accounts, jobs, [tax rates](tax-rates-and-reforms.md), work and market rules, house prices, share prices, interest rates | one door without a key for most policy levers |
| [OECD trade tables](oecd-icio.md) | flows between 80 economies and 50 industries | core of the world and sector links |
| [Eurostat](eurostat-database.md) | Europe by sector, [district](regional-accounts.md) and income group, plus [use of AI by firms](ai-adoption-surveys.md) | covers the country, regional and household levels |
| [Old IMF forecasts](imf-weo-editions.md) (through [DBnomics](dbnomics.md)) and [old OECD figures](oecd-revisions.md) | what was forecast and what was known at the time | no honest backtest without them |
| [UN population](un-population-prospects.md) | people by age up to 2100 | common path for all countries |
| [Exposure scores](ai-exposure-scores.md) and the [IMF list of budget changes](fiscal-change-records.md) | which jobs AI can touch; 324 test cases for tax and spending effects | inputs that no statistics office provides |

Only the IMF items need written permission for commercial reuse. The two notes on the OECD and Eurostat services list the table codes to load.

## Later versions

- **Second version, mostly open:** German districts ([INKAR](germany-regional-statistics.md), [employment agency](germany-employment-agency.md)),
  [US counties](us-county-data.md), [British areas](uk-nomis.md), [FIGARO](figaro.md) for 2023 and 2024, [BACI](un-comtrade-baci.md) for trade by
  product, [minimum wages](minimum-wages-labour-rules.md), [governments](parlgov-cpds.md), [credit and house prices](bis-statistics.md),
  [climate scores](policy-trackers-climate-ai.md), [jobs outside the rich countries](ilostat.md), [job tasks](onet-esco.md),
  [AI models and chips](epoch-ai.md).
- **Third version, needs a contract or a partner:** [Global Trade Alert](global-trade-alert.md), household records through a university
  ([EU-SILC](eu-silc.md)), written terms for [WID](world-inequality-database.md) and the [Manifesto Project](manifesto-project.md).

## What not to collect

- **Single share prices and paid market feeds.** Share returns helped one year ahead in 7 of 12 countries, later in only 2 to 3
  ([study](stock-prices-and-growth.md)). [Monthly country indices](free-market-data.md) are free.
- **Company accounts.** One public [Orbis](orbis.md) contract costs about 75,000 pounds a year for five users, and Orbis covers 58% of German factory output.
- **Scores without a size:** [left-right positions of parties](party-expert-scores.md), counts of AI laws, the World Bank's young
  [score for business rules](business-rules.md). Use them as a check, not as an input.
- **Household records.** We may not use them. Published tables are enough to tune the household model.

## Licence problems

| Source | Problem |
| --- | --- |
| IMF | permission needed for commercial reuse and automated bulk downloads; no training of language models |
| [FRED and ALFRED](fred-alfred.md) | storing, caching and AI use forbidden |
| Eurostat, also FIGARO | rows for countries outside Europe are not for commercial use |
| BIS | a product may not charge extra for its figures |
| UN Comtrade | raw records may not be passed on freely; BACI may |
| [Global Macro Database](global-macro-database.md), [EXIOBASE](exiobase.md) | closed to companies without a paid licence |
| [LIS, SOEP, IPUMS International](research-only-microdata.md), EU-SILC | research only; SOEP bans any AI use |
| Global Trade Alert, Digital Policy Alert | free only for non-commercial use |
| WID, LABREF, WSI wages, CPDS, Chapel Hill, V-Party | no terms found; ask in writing |

## Who keeps old editions

- **Yes:** IMF (all since April 1999, key figures since 1990), World Bank (files since 2005, query tool since 1989), OECD short-term figures
  (335 editions since February 1999), OECD forecasts (last seven), official UK forecasts at the budget office OBR (since 1970), ALFRED (see its
  licence), [Penn World Table](penn-world-table.md), O*NET, EXIOBASE.
- **Partly:** Eurostat, only for GDP of the EU and the euro area, unemployment and industrial output.
- **No, as far as the pages say:** regional, income and FIGARO tables of Eurostat, German and British regional collections. Start our own dated
  copies on day one, or regional backtests will stay impossible.

## Where sources disagree

- **The "actual" value moves.** German growth in early 2009 was first -3.80%, today it is -4.70%. Fix the edition before scoring.
- **AI use depends on who is asked:** 19.8% of US firms, 41% of US workers, 32.5% of EU firms with ten or more staff.
- **Exposure scores** agree on which jobs are touched and differ on how much.

## Still missing

- A dated list of past policy measures with their size. The IMF's tax list could not be downloaded, the EU's labour list ends in 2018, and only
  the UK was found to publish the expected cost of each tax measure since 1970. For the countries we backtest we must build this ourselves.
- Terms for the sources marked "no terms found", and how completely the OECD tables are filled for our 38 countries.
- The Manifesto Project site was closed when we checked. The OECD, UN, ILOSTAT, NBER and OBR sites refused automated reading, so some limits and
  licences come from their data services, second-hand pages or search results. Each note says so.
