# Who predicts better: a simple rule, our model or AI?

Three answers to every dated question, written down on the same day and scored alike. The scores decide how much each method counts, by kind of question and by how far ahead
([decisions 21 and 22](../../DECISIONS.md)).

| Answer | Where it comes from |
| --- | --- |
| **Simple rule** | the last known figure stays as it is |
| **Our model** | the best of a few plain rules, chosen on 2017 to 2021 and tested once on 2022 to 2026. Where none beats the simple rule, our answer is the simple rule |
| **AI** | three independent runs that see the questions and past figures but not the other answers ([what they are told](ai/prompt.md)); the middle of the three counts |

Every answer has a low, a middle and a high value. The range should hold in 80% of the cases.

## Topics

Diesel price with taxes (weekly), consumer prices and unemployment (monthly), in Austria, France, Germany, Italy, the Netherlands, Poland and Spain, each at three distances. All settle by themselves from
official figures.

How our model did on 2022 to 2026, simple rule = 1, smaller is better:

| Topic | Near | Middle | Far |
| --- | --- | --- | --- |
| Diesel, 4, 13 and 52 weeks | 1.00 | 0.99 | 1.01 |
| Consumer prices, 1, 3 and 12 months | **0.79** | **0.81** | **0.92** |
| Unemployment, 2, 4 and 13 months | 1.00 | 1.00 | 0.93 |

- **Diesel:** nothing we tried beats "the price stays", except tax changes that are already law. Germany's tax cut ends on 31 December 2026, so our model expects about 17 cents more per litre in January.
- **Consumer prices:** last year's price jumps drop out of the yearly rate on known dates. That is worth about 20%.
- **Ranges were too narrow in 2022 to 2026** for prices and diesel (45 to 68% inside instead of 80%), because that time had larger shocks than the years before. Today's ranges include those years.

## First round, 25 December 2026: where the three disagree

| Germany | Simple rule | Our model | AI |
| --- | --- | --- | --- |
| Diesel on 18 January 2027, euros per litre | 2.08 | 2.25 | 2.21 |
| Diesel on 20 December 2027 | 2.08 | 2.24 | 1.99 |
| Inflation in February 2027 | 2.7% | 2.8% | 3.3% |
| Inflation in November 2027 | 2.7% | 2.0% | 2.7% |

- **The AI is much surer of itself.** A year ahead its ranges for inflation and unemployment are about 0.4 times as wide as those of the simple rule. Either it knows more, or it will be punished for it.
- **It sees what our rules cannot:** the end of the fuel tax cut also raises inflation in January, a higher climate quota makes diesel dearer, Poland decides on its tax cut on 29 December. The first of these our
  model could learn from the timeline.

## Every month

```bash
python3 predictions/log/fetch.py          # today's official figures, a new file each time
node predictions/log/log.mjs score        # what has come out, and who is ahead
node predictions/log/log.mjs ask          # new questions with two answers
                                          # then three AI runs with a new sheet (ai/prompt.md)
node predictions/log/log.mjs ai <model> run1/answers.csv run2/answers.csv run3/answers.csv
node predictions/log/log.mjs check && node --test predictions/log/log.test.mjs
```

## Rules

- `questions.csv`, `answers.csv`, `answers-ai.csv` and `outcomes.csv` are only added to.
- **The first official figure counts** that is in our file and not marked as an estimate. Later corrections do not change a score.
- **Score:** distance from the middle and width of the range together (weighted interval score), divided by the score of the simple rule. A range that always holds because it is huge loses.
- **Seven countries in one month are not seven tests.** One oil shock moves them all. So `score` shows the number of different dates, and a weight moves only when at least about ten dates are settled for that kind
  of question and distance.
- Weights start equal. Until then the log only watches.

## Limits

- Our model knows tax changes only for Germany, because only Germany is in the timeline. The change of the national CO2 price in 2027 is not in it.
- The simple rule and our model use figures that were revised since; the backtest is therefore a little too kind, mostly for unemployment.
- Three topics are a start. What matters most for the project, jobs and AI, settles only once a year.
