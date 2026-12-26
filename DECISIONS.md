# Decisions

Add only. A decision is never edited; a new one replaces it and says so. **Owner** means asked for or agreed by the project's owner. **Proposed** means it came with the plan and is
open to objection.

## 25 December 2026

**1. Questions are data, the runner has no special cases.** Proposed.
Why: many questions must not mean much code. Evidence: eight questions run through a runner of 58 lines. What would change our mind: a question that is neither a number, a table nor
a variant of a rule.

**2. No growth forecast as a product.** Proposed.
Why: there is little to win. Evidence: the IMF beats a ten-year average by 7 to 12% ([backtest 1](backtests/README.md)). What would change our mind: a rule that beats the IMF on new years.

**3. Weights are not tuned.** Proposed.
Evidence: the best mix of forecasts for 2008 to 2014 brought nothing on 2015 to 2022 ([backtest 7](backtests/README.md)).

**4. The first question is where Germany's pension system leads.** Owner.
Why it fits: the law is exact, people are fairly well known, and much of the code exists.

**5. Raw IMF files stay out of the public repository.** Proposed, done.
Why: the terms allow use with credit but are unclear on republishing complete files. A script fetches them.

**6. Amounts are stored at the prices of their year.** Proposed.
Why: laws, debts and budgets are written that way, and there is one truth per figure. Values without inflation are always worked out.

**7. Records like in a bank.** Owner.
Figures, decisions, predictions and run records are only added to. Why: a replay with wrong inputs proves the wrong thing, and we want to understand later how we decided. Evidence: in
35 rich countries growth figures moved by 0.7 points on average after two years ([check 8](backtests/README.md)); a provisional pay figure made a pension test look 3 points wrong.

**8. Two calculators, joined in one direction.** Owner. Replaces one shared world that all blocks change.
Evidence: [block order](backtests/design-checks/block_order.mjs) changed results and left the books up to 5% off; with the same path in both runs an uncertain economy hardly touches a
household result ([paired runs](backtests/design-checks/paired_runs.mjs)). What would change our mind: a replay in which feedback makes results better. Then the blocks concerned are repeated
within the year until nothing moves.

**9. Ranges: 10% and 90% points, shown separately and linked, same draws for both runs.** Owner. Replaces the sketch's separate draws with hard limits.
Evidence: AI's effect on output by 2030 is 2.6 to 12.6% in the sketch and 1.5 to 33% if the uncertain values move together ([linked draws](backtests/design-checks/linked_draws.mjs)).

**10. Tests that prove little are out.** Owner. Replaces the pass marks of the first plan for pensions, households and the economy.
The contribution rate of 2025 is one number, and a law of 2018 made 18.6% the minimum ([Bundestag 19/16954](https://dserver.bundestag.de/btd/19/169/1916954.pdf)). ZEW's results by income tenth rest
on household records that we may not use commercially. The famous cases shaped our design. Instead: the pension formula against every year since 2005, typical households, and locked cases.

**11. Life expectancy is a range, and people over 84 are counted.** Owner. Replaces "ageing is nearly exact".
Evidence: the simple rule is on average 8% too low for people aged 65 to 84 after 20 years. Letting people live longer lowers the average miss from 9.0 to 7.1%
([longevity](backtests/design-checks/longevity.py)). In Germany 3 million people are 85 or older.

**12. A programme counts as written.** Proposed. Replaces the layers "as a likely coalition would change it" and "what is likely to be carried out".
Why: promises are not dropped evenly. In [two cases we checked](research/party-platforms/_summary.md) households ended up paying about 0.5% of GDP more than promised. And guessing coalitions is
politics, not arithmetic.

**13. Effects come from a short checked list.** Owner. Replaces looking them up in `research/effects.csv`.
Evidence: 74% of its 1,023 rows have no range, and they use 54 units and 396 names for outcomes. It stays the evidence behind the list.

**14. A language model may prepare a reading, a person decides it.** Proposed. Replaces "never supplies a number".
Why: turning a vague promise into low, middle and high is supplying a number. Unchecked readings carry the lowest grade.

**15. The French election of 2027 is not part of this plan.** Owner.
Why: both cannot be done before 18 April 2027, and pensions are the first question.

**16. Step 0 contains only what pensions need.** Owner. Replaces the larger step 0.
Postponed with a trigger each: converting currencies, a store for results, automatic reruns, an invented test country, answers calculated in advance ([STANDARDS.md](STANDARDS.md), section 3).

**17. Not taken over from the reviews.** Proposed.
Everything in Rust: a full trade solver was 4 times slower than the simple version in our test, not 10 to 50 times, and one file per question replaces 100,000 calls. Fitted statistical models for how
uncertain values hang together: there is no data to fit them yet, so the answer shows both ends. Ranks instead of straight lines for "what matters most": adopted because it costs nothing, but in our
one case both named the same main assumption.

**18. Three answers for every dated prediction: simple rule, our model, AI.** Owner. Set up after the German timeline is finished.
AI may not put numbers into the model, but it may compete with it, in a file of its own. Why: an AI remembers the past, so it can only be tested on what has not happened yet, and that record starts on
the day we begin. One model was right about US growth in 96% of the quarters before its training ended and in 40% after ([note](research/language-models/memorization-problem.md)). Many small questions
that are settled within weeks teach faster than a few for 2030. What would change our mind: after 100 settled questions no kind of question where the order of the three is clear.

**19. Weights are measured, not chosen.** Owner asked for the weights, the method is proposed. Replaces decision 3.
There is no single set of weights. They differ by kind of question and by how far ahead we look, and "how much does it count" is three questions with one test each:
numbers or judgement (the three answers of decision 18, scored alike), which inputs (put in the true value afterwards and see how much of the miss disappears), and how we read things (several readers who do
not see each other's work; how far apart are they). Evidence that the three differ a lot: with the true oil price and other outside values the ECB's miss for inflation two years ahead would have been 40%
smaller ([note](research/forecast-record/ecb-inflation-errors-and-assumptions.md)); four institutes read the plans of one German party as anything between +4 and -199 billion euros a year
([summary](research/party-platforms/_summary.md)). Every start is equal weights, and a weight moves only as far as the number of settled cases supports, because tuned weights failed on new years
([backtest 7](backtests/README.md)). What would change our mind: equal weights that win on new cases, too. Then they stay.

**18. Official tables get a second home in a private repository.** Owner.
Why: offices overwrite old figures, so our dated copies are often the only record, and one Mac is not enough. Private, because the IMF's terms are unclear on republishing complete files. New files are only
added, each with its checksum. The papers (about 800 MB of PDFs) stay out: most can be downloaded again. What would change our mind: more than a few gigabytes of tables; then a storage service with
write protection.

**19. The pension calculator is written in TypeScript only.** Owner.
Why: the German tax and pension rules exist in it, they handle 2.6 million people a second, and one language needs no bridge. Rust comes with the experiments on world trade, where it was 11 times faster.

**20. German rules from Zenarios move into this public repository.** Owner.

**21 and 22. Two numbers corrected.** The numbers 18 and 19 were given twice on this day. From now on the three answers for every prediction are decision 21, and the measured weights are decision 22. The texts above stay as they are.
The log runs since 25 December 2026: [predictions/log](predictions/log/README.md).

## 26 December 2026

**21. The pension forecast is published as "not better than the government's".** Follows the rule fixed before the test.
Evidence: on the reports of 2015 to 2025, scored once, our average miss was 0.96 of the government's, 1.05 if every pair of years counts the same; the ranges held in 53% and 31% of cases instead of 80%
([result](replays/de-pensions/results/locked.md), [audit](replays/de-pensions/AUDIT.md)). What would change our mind: new outcomes, the first by May 2027.

**22. Ranges for pensions come from real past misses.** Proposed. Replaces ranges from draws for this forecast (part of decision 9).
They are widened until they hold in 80% of the cases left out: 1.1 times for the pension value, 1.5 times for the costs. With only the misses known at the time they would have held in 74% and 80%. The way was chosen
with all outcomes known, so it is untested until new ones arrive.

**23. The range of the contribution rate follows from the costs.** Proposed.
Costs miss as they did before, then the law sets the rate from the reserve. Why: past misses of the rate itself say little, because a law held it at 18.6% or above from 2018 to 2025. The first version of the
range left out the government's own forecast for 2028.

**24. Two middle cases for the number of people.** Proposed.
The prediction until 2040 uses our own population path, because that is the method that was tested. The view until 2070 uses the statistics office's middle assumption of 250,000 migrants a year; our own path of
497,000 a year stands there as one scenario, because nobody has tested it over more than 20 years. That is why the rate for 2040 is 20.6% in one and 21.0% in the other.

**25. Correction to decision 23.** The law held the contribution rate at 18.6% or above from 2019 to 2025, not from 2018. The rate was already 18.6% in 2018. Found by the final reviewer.

**26. The prediction is recorded with two paths of migration.** Proposed.
The tested method counts on 497,000 more people coming than leaving every year, probably too many: in 2025 it was 235,000, and the statistics office expects 250,000. The rows of the tested method stay, because
it is the one that was tested. The same calculation with the office's number stands next to them, without a range. The outcomes will decide.

**27 and 28. Two numbers corrected.** The numbers 21 and 22 were given again on 26 December, after they had gone to the three answers and the measured weights the day before. From now on "The pension forecast is
published as not better than the government's" is decision 27, and "Ranges for pensions come from real past misses" is decision 28. The texts above stay as they are. The next free number is 29.

**29. Tighter checks, unified runner in `engine/`, and paired pension reforms.** Proposed.
Why: `npm run check` previously left out `predictions/` and `extract/` tests, left locked replay results and published prediction CSVs outside `add-only`, and `engine/run.mjs` still used the first sketch's narrow independent draws without cross-lever validation.
Changes: `npm run check` now covers `predictions/**` and `data/facts/**/extract/*.test.ts` tests, type-checks and structure-checks `predictions/de-pensions/`, and enforces `add-only` on `replays/de-pensions/results/` and `predictions/**/*.csv` (allowing only an empty trailing `outcome` cell to be filled once); `cases/de/facts.ts` uses an RFC-4180 CSV parser and `cases/de/work.ts` reads regulations through `openLedger()`; `engine/run.mjs` uses `packages/runner` for keyed order-invariant separate and linked draws, rank sensitivity, and block-level `validate()`; and `cases/de/reforms.ts` + `views/PENSION-REFORMS.md` run German pension policy levers paired via `pair()` with `packages/money` real-euro household diffs.
Evidence: 26 December 2026 platform review and planted-mistake tests in `tools/check.test.mjs`, `engine/test.mjs`, `cases/de/facts.test.ts`, `cases/de/reforms.test.ts`, and `views/pension-reforms.test.ts`. What would change our mind: moving all of `rules/` and `blocks/` onto `packages/money` types once the second country (outside the euro area) is added.
