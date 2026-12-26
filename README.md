# World Economy Model

Working title. A calculator for questions like "where does Germany's pension system lead?", "what would this programme change for my household?" and
"what happens to work as AI takes over more of it?". Rules and people come first, the economy and the world follow as experiments. Built so
far: German pensions, tested against 22 years of official figures, with a [dated prediction](predictions/de-pensions/README.md); reforms; five
other countries; taxes and benefits of households. Tests that were not passed are named as such.

| Where | What |
| --- | --- |
| [PLAN.md](PLAN.md) | The goal, the two calculators, the build order with pass marks |
| [QUESTIONS.md](QUESTIONS.md) | What it should answer first: where does Germany's pension system lead? |
| [EXPERIMENTS.md](EXPERIMENTS.md) | What we tested on the past, and what comes next |
| [STANDARDS.md](STANDARDS.md) | Rules for code, money, ranges and records, and what checks each of them |
| [DECISIONS.md](DECISIONS.md) | Every decision with its reason and evidence; only added to |
| [research/INDEX.md](research/INDEX.md) | What others found: one note per source, by topic and by question, plus tables for code |
| [timeline](timeline/README.md) | What was decided, when, by how much, and what people expected; places with old and new borders |
| [data](data/README.md) | Official figures as dated copies, fetched by script |
| [backtests/README.md](backtests/README.md) | Our own checks with real data |
| [predictions/de-pensions](predictions/de-pensions/README.md) | **German pensions: what we predict, and how good such forecasts were** |
| [views/LONG-RUN.md](views/LONG-RUN.md) | Today's pension law until 2070, and [whether the pension is enough](views/PENSION-LIVES.md) |
| [views/WHAT-IF.md](views/WHAT-IF.md) | What reforms would change, the government's draft of November 2026 first, next to 49 official estimates |
| [views/COUNTRIES.md](views/COUNTRIES.md) | The same people under the pension rules of six countries |
| [views/HOUSEHOLDS.md](views/HOUSEHOLDS.md) | Taxes and benefits of one household, today and under a programme |
| [views/PROGRAMMES.md](views/PROGRAMMES.md) | Seven party programmes of 2025, read by two blind readers each |
| [views/answers](views/answers/README.md) | **AI, a US slump, war and closed trade routes: short answers in scenarios** |
| [replays/de-pensions](replays/de-pensions/README.md) | The test: rules fixed first, locked years scored once. Others: [work](replays/work/RULES.md), [2009](replays/downturn-2009/RESULT.md) |
| [experiments](experiments/README.md) | Budget changes, technology and jobs, shocks across borders: split, locked, scored once |
| `rules`, `blocks`, `cases`, `packages` | The calculator: law, mechanisms, joined for one country, shared tools ([contract](BUILD.md)) |
| [predictions](predictions/README.md) | Dated predictions about AI with ranges, to be scored later |
| [questions](questions/README.md) | What would change it? Questions as data, answers in `views/what-if/`: pension law, and the seven German programmes of 2025 for households |
| [experiments/ai-output](experiments/ai-output/README.md) | AI and output by 2030, a sketch |
| [prototypes/ai-dials](prototypes/ai-dials/README.md) | A published AI model, rebuilt and checked |
| [prototypes/standards-trial](prototypes/standards-trial/README.md) | The rules for money and records, tried with planted mistakes |

```bash
npm run check                             # everything: types, structure, facts, tests
node predictions/de-pensions/make.ts      # the pension prediction
node views/what-if.ts questions/de/retirement-age-68.json   # answer one question
node views/household.ts '{"adults":1,"pay":2100,"rent":520,"heating":90}'   # one household: taxes, benefits, what is left
node tools/find.mjs minimum wage          # search the notes (add --place DE, --trust A,B, --effects)
node tools/build-index.mjs                # rebuild the index after adding or changing a note
node tools/check-links.mjs                # do all source links still answer?
```

## Data and credits

- Eurostat: jobs by region and occupation, use of AI and other technologies, population, unemployment (`backtests/*/data`,
  `predictions/data`), free to reuse with credit.
- International Monetary Fund, World Economic Outlook Database, editions April 2008 to April 2025, through DBnomics. The raw files
  are not included; `python3 backtests/imf-forecasts/fetch.py` reads them. The results in `accuracy.csv` and `policy_effect.csv` are
  our own calculations.
- The research notes describe other people's work in our own words. Every note names and links its source.
- German pension papers: Bundestag, Bundesrat, Deutsche Rentenversicherung, Statistisches Bundesamt and Bundesagentur für Arbeit; every figure in `data/facts` names its paper and page.
- The German tax and pension points rules were taken over from Zenarios with the owner's agreement.

