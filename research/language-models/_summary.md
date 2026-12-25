# Language models in forecasting and simulation

33 notes, checked on 25 December 2026. In short: language models are good readers and a good front door to a model. They
are fair forecasters of dated yes/no questions. They are poor stand-ins for people, for effect sizes and for an economic
model. And they remember what happened, so a backtest inside their training period proves nothing, whatever the prompt
says.

## Where they help and where they fool us

| Task | Helps? | Evidence |
| --- | --- | --- |
| Turn a question into model inputs, explain the result | yes, the best use | Kenya's economic model with an assistant: sound in 76 of 76 scenarios in 2 minutes each; the same language model alone in 60.5% ([ifpri-model-assistant](ifpri-model-assistant.md)) |
| Find, date and sign policy measures in documents | yes | direction right in 87.5% to 95% of cases, unchanged in 51 repeats; no sizes ([imf-spending-actions](imf-spending-actions.md)) |
| Place a party programme on a scale | yes | match with experts 0.87 on the economy, two halves of an expert panel 0.88 ([manifesto-positions](manifesto-positions.md)) |
| Copy effect sizes out of papers | as a draft | at best 76% found, 81% to 95% of those right ([extraction-from-trials](extraction-from-trials.md)) |
| Forecast dated yes/no questions | as a second opinion | level with superforecasters on [ForecastBench](forecastbench-parity.md), well behind professionals on [Metaculus](metaculus-pros-still-ahead.md); economics was a weak spot in [2024](halawi-near-the-crowd.md) |
| Forecast growth and inflation | no gain over professionals | level with the ECB's panel when the prompt holds current data ([ECB survey](ecb-survey-llm-panel.md)); without it 7.3 times the squared error of the Cleveland Fed ([live test](chatmacro-live-inflation.md)) |
| Backtest on known years | no | right in 96% of quarters before the training cutoff, 40% after ([memorization-problem](memorization-problem.md), [fed-total-recall](fed-total-recall.md)) |
| Rank measures by likely effect | partly | correlation 0.85 in US survey experiments, 0.34 in very large ones ([nature-experiment-effects](nature-experiment-effects.md)) |
| Give the size of an effect | no | 4.9 to 8.2 times too large in five experiments ([Stanford](stanford-1052-people.md)); -5 to +45 points for a payment that brought 4.7 ([field trials](field-trials-ghana-sweden.md)) |
| Notice that there is no effect, or that it flips elsewhere | no | right in 9.5% and 41% of cases ([econcausal-signs](econcausal-signs.md)) |
| Stand in for voters or households | no | 12.4 points off on average ([Pew](pew-synthetic-polls.md)); worse than a small statistical model, spending reactions six to eight times too high ([householdbench](householdbench.md)) |
| Drive agents in a simulated economy | no better than simple rules | a twelve-number rule copies them ([cheap-copies-of-agents](cheap-copies-of-agents.md)); in charge of all policy they ruined the economy ([econgym](econgym.md)); asking per group did help once ([agenttorch-archetypes](agenttorch-archetypes.md)) |
| Play a central bank | not needed | good in a backtest, but debate adds nothing and the first two live calls missed ([fomc-in-silico](fomc-in-silico.md)) |
| Work out taxes and benefits | nearly, but slower and dearer than a tax model | 98.3% right against 80.5% for always saying zero ([policybench-taxes](policybench-taxes.md)) |

## Where the sources disagree

- **As good as the best human forecasters?** ForecastBench says about level (July 2026), Metaculus says 15.6 against
  24.4 points (December 2026). ForecastBench projects human scores from 2024; Metaculus professionals answer live.
- **How strong is the memory effect?** Strong for national figures and share indexes (four teams). Called modest for the
  tone of news and next-day share prices ([models-with-a-real-cutoff](models-with-a-real-cutoff.md)), although another
  test finds it there too ([lookahead-propensity-test](lookahead-propensity-test.md)). None seen for single households.
- **Backtest or live?** The simulated Fed named the right direction in 91% of past meetings and missed both live ones;
  ChatGPT's inflation forecasts fell apart in the same way. We count only live results.
- **Do simulated people work?** In US survey experiments with text the order of effects is right. Levels, sizes, real
  behaviour and other countries fail ([Taiwan](taiwan-cross-survey.md), [Ghana and
  Sweden](field-trials-ghana-sweden.md)). Matching once is no warrant for the next time
  ([validating-simulated-subjects](validating-simulated-subjects.md)).
- **Do personas help?** A US study of forecasters says a little, its euro area counterpart says no. For ordinary people,
  background traits add nothing over the most common answer (60.4% against 59.3%); a two-hour interview plus surveys
  adds 12 points.
- **EconAgent** reports realistic patterns; its critics show that one follows from the bookkeeping and that its
  households react wrongly by income ([econagent](econagent.md)).

## Rules for our engine

1. No number in a result comes from a language model: no effect size, no direction, no past figure.
2. Three jobs only: fill in the input form, find and quote passages, explain finished numbers. The user confirms the
   form before the run. A check rejects any number in the explanation that is not in the result file.
3. Every extracted pledge or estimate carries page, quote, amount and date. One pass extracts, a second looks for gaps
   (missing entries are 88% of the errors), a person confirms the numbers. "Not stated" is a valid answer.
4. If no study covers a lever in a comparable country, the engine says "unknown". Null results are stored as results,
   and every estimate is compared with "no effect".
5. Backtests run without a language model. If one must read old documents: only archived copies with a proven date, no
   live search ([41% of questions leak](dated-web-search-leaks.md)), and a model whose training ended before the period
   or a test of how familiar the texts are to it.
6. Start a dated live log now, with the engine, one or two models and the simple rules side by side.
7. Never read the spread between personas or repeated answers as uncertainty; it was a fifth of the spread between
   people.
8. Households and central banks are formulas or small models fitted to surveys. Should a model's judgement ever be used,
   ask it offline and per group, fit a small rule, compare it with random behaviour and with survey data, and let it run
   over the full horizon ([centaur-cannot-act](centaur-cannot-act.md)).
9. Fix the model version, store prompts and answers, average several runs, and repeat our own tests when the version
   changes.

## Cost and speed in published systems

| System | Cost | Time |
| --- | --- | --- |
| Assistant on Kenya's economic model, one scenario | 0.025 dollars for the economic model, up to 0.85 for the rest | about 2 minutes |
| EconAgent, 100 households over 20 years | about 30 dollars | about 2 hours |
| 3,000 household decisions, asked once to fit a rule | 0.44 dollars | not given |
| New York City, 8.4 million residents asked by group | about 400 questions per weekly decision | 95% less than asking individuals |
| Taxes and benefits of one US household | under 0.01 to 0.47 dollars | not given |
| [Forecasting agent](https://arxiv.org/abs/2604.18576), 400 questions, five tries each | about 230 dollars | 1 to 3 hours |
| For comparison: plain code, 10,000 households, one step (EconGym) | none | 0.06 seconds on a laptop |

Prices for a fixed level of ability fall about 13 times a year ([price-of-thought](price-of-thought.md)).

## What is missing

- No published test in which a model lists and costs the single measures of a party programme. We need our own before we
  rely on this step; the Dutch answer key in the plan (ten parties, about 1,030 measures) can serve.
- No separate score for economic questions on either forecasting board.
- No test of extracting effect sizes from economics papers; the best one is on medical trials.
- No live record of a model, or of an assistant with an economic model, predicting what a policy later did.
- Almost all work on simulated people is American. Behaviour with real money is hardly tested.
- We found no assistant from the World Bank on top of its own model, and from the IMF only tests of reading. The Bank
  for International Settlements has one for statistical models ([Working Paper
  1395](https://www.bis.org/publications/working-paper-1395-marcobis-ai-agentic-econometric-analysis-central-bankers.pdf),
  November 2026). Its lesson for us: a model working alone added a term that the original paper rules out, and since the
  main result barely changed, only a check against a verified list of settings caught it.
- No vendor's accuracy has been checked by outsiders ([Simile](vendor-simile.md), [Aaru](vendor-aaru.md),
  [Permutable](vendor-permutable.md)).
- Not opened: the Nature article on experiments (only its abstract), ForecastBench's own table for December 2026, and
  the NBER site.
