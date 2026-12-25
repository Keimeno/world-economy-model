# World Economy Model

Working title. A calculator for questions like "where does Germany's pension system lead?", "what would this programme change for my household?" and
"what happens to work as AI takes over more of it?". Rules and people come first, the economy and the world follow as experiments. There is only a first
sketch so far: this folder holds the research, the first backtests, dated predictions and the plan.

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
| [predictions](predictions/README.md) | Dated predictions about AI with ranges, to be scored later |
| [engine](engine/README.md) | First working sketch: blocks, questions as data, tests |
| [prototypes/ai-dials](prototypes/ai-dials/README.md) | A published AI model, rebuilt and checked |
| [prototypes/standards-trial](prototypes/standards-trial/README.md) | The rules for money and records, tried with planted mistakes |

```bash
node engine/run.mjs engine/questions/ai-2030.json   # answer one question
node --test engine/test.mjs               # the known results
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
- The German household test and the engine sketch use the tax code of a neighbouring project that is not part of this repository.

