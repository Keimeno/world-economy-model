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
