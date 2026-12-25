# Predictions with a date

> **Every month:** the [three-way log](log/README.md) asks a simple rule, our model and an AI the same questions about diesel, prices and unemployment in seven countries, and scores them alike.

A prediction counts only if it was written down before the outcome, with a range, next to a simple rule, and is scored
later. This is our record. **Rows in [predictions.csv](predictions.csv) are never changed after the day they were made**; only
the column `outcome` is filled in. New predictions get new rows. The ranges are meant to hold in 80% of cases.

## First set, 25 December 2026: how AI spreads, and whether work shows it

| What | Now | 2027 | Range | Known by |
| --- | --- | --- | --- | --- |
| EU firms using AI | 32.5% (2026) | **48%** | 40 to 56% | December 2027 |
| German firms using AI | 37% (2026) | **50%** | 42 to 58% | December 2027 |
| People in the EU using generative AI | 47.9% (2026) | **63%** | 56 to 70% | December 2027 |
| People in Germany using generative AI | 41.9% (2026) | **52%** | 45 to 59% | December 2027 |
| People in the EU using it for work | 22.6% (2026) | **32%** | 26 to 38% | December 2027 |
| EU general office clerks | 8.15 million (2025) | **8.1 million** | 7.6 to 8.5 | spring 2028 |
| EU IT professionals | 5.49 million (2025) | **5.9 million** | 5.5 to 6.2 | spring 2028 |
| EU unemployment | 6.0% (2025) | **6.0%** | 4.3 to 7.7% | spring 2028 |
| EU: unemployment of the young against older people | 2.98 times (2025) | **2.98** | 2.81 to 3.15 | spring 2028 |
| Germany: the same | 2.03 times (2025) | **2.03** | 1.79 to 2.27 | spring 2028 |

No language model chose a number. Every value comes from a simple rule that was first tested on the past
([adoption_test.py](adoption_test.py), [jobs_test.py](jobs_test.py), [unemployment_test.py](unemployment_test.py)).

## What the tests showed

- **AI spreads faster among firms than any earlier technology in these statistics.** Its yearly step on the S-curve in the EU
  was 0.47 to 0.66. The best year of cloud accounting was 0.35, of cloud services 0.29, of social media 0.24.
- **Our rules have been too slow so far.** For 2025 the best rule missed by 2.6 points on average, for 2026 every rule was too
  low, by 5 to 7 points. If we are wrong again, the figure will probably be higher.
- **Jobs:** general office clerks in the EU fell from 8.6 to 8.2 million since 2022, about 2% a year. IT professionals still
  grew by 5.7% a year, almost as fast as before ChatGPT. All jobs together grew by 1%.
- **Young people** in the EU have fallen behind older ones every year since 2022 (from 2.70 to 2.98 times their unemployment,
  the highest since the series starts in 2009). In Germany they have not. Neither proves that AI is the reason.

## What would tell us that something new has begun

A figure outside its range on the bad side: fewer than 7.6 million office clerks, fewer than 5.5 million IT professionals,
EU unemployment above 7.7%, or young people at more than 3.15 times. Two of these together would mean that AI is changing
work faster than anything in the past data, and the fast scenarios need more weight.

## Limits

- These rules know nothing about AI's abilities, laws or a recession. They carry the recent past forward.
- For people's use there are only two years of data, so the rule itself could not be tested.
- The labour force survey changed in 2021; the test for jobs uses 2014 to 2017.
- Spread is not effect. What AI does to pay, learning, trust, health or politics needs its own measures, and for most of them
  no yearly official figure exists yet.
