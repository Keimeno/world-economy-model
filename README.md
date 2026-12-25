# Economy sim

Working title. An engine for questions like "what would this party's programme do to jobs, prices and incomes?" and "what
happens to work as AI takes over more of it?", from the world down to the household. There is only a first sketch of the
engine so far: this folder holds the research, the first backtests, dated predictions and the plan.

| Where | What |
| --- | --- |
| [PLAN.md](PLAN.md) | What to build, in which order, and the pass marks |
| [research/INDEX.md](research/INDEX.md) | What others found: one note per source, by topic and by question, plus tables for code |
| [backtests/README.md](backtests/README.md) | Our own checks with real data |
| [predictions](predictions/README.md) | Dated predictions about AI with ranges, to be scored later |
| [engine](engine/README.md) | First working sketch: blocks, questions as data, tests |
| [prototypes/ai-dials](prototypes/ai-dials/README.md) | A published AI model, rebuilt and checked |

```bash
node engine/run.mjs engine/questions/ai-2030.json   # answer one question
node --test engine/test.mjs               # the known results
node tools/find.mjs minimum wage          # search the notes (add --place DE, --trust A,B, --effects)
node tools/build-index.mjs                # rebuild the index after adding or changing a note
node tools/check-links.mjs                # do all source links still answer?
```
