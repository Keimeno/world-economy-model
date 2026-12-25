# AI dials

A first small brick for the AI question, made to see whether a published model can be rebuilt and checked. It can: about
30 lines give the same results as the paper.

Source: Korinek, Jones, Sacher, Cotter and McCrory, *Economic Scenarios for Transformative AI* (Anthropic Institute Working
Paper 2026-02). The publisher is an AI company; the authors call the scenarios neither forecasts nor equally likely.
Run it with `node model.mjs`.

| By 2030, against a world without AI | Output, here | Output, paper | Average pay, here | Paper | Labour share, here | Paper |
| --- | --- | --- | --- | --- | --- | --- |
| Modest | 1.5% | 1.6% | 0.6% | 0.7% | 59.4% | 59.4% |
| Substantial | 8.1% | 8.3% | 1.9% | 2.1% | 56.1% | 56.1% |
| Extreme | 33.0% | 32.4% | 9.3% | 9.7% | 45.2% | 45.2% |

Unemployment is taken from the paper here (3.9%, 4.6% and 11.9%); its job-search part is not rebuilt.

What the dials do, starting from the middle scenario and moving one at a time between its modest and extreme value:

| Dial | Output | Average pay |
| --- | --- | --- |
| Reach: share of work AI can do (20 to 50%) | 5.8 to 15.5% | 1.2 to 2.7% |
| Use: share of it really done with AI (20 to 60%) | 4.3 to 13.8% | 0.9 to 2.5% |
| Gain per task (0.30 to 0.80 log points) | 7.8 to 11.1% | 0.1 to 5.1% |
| Automation instead of help (50 to 90%) | 7.4 to 9.8% | 2.6 to 1.2% |
| New human tasks per automated one (0.5 to 0) | 6.9 to 10.9% | 2.9 to 0.5% |

- **How much the economy grows** depends mostly on what AI can do and how fast it is really used.
- **Who gets it** depends on whether AI replaces or helps, and on how quickly investment follows. In the extreme case with
  slow investment, output rises 29% and average pay falls 14%.

Missing: job search, separate pay for office and other work, regions, countries, people's spending, politics.
