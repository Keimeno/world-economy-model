# Sources of the wave "ai"

All fetched on 26 December 2026 by `ai-fetch.py`. `ai-copies.csv` lists every raw file with day and checksum. `ai-build.py` makes the tables, `ai-check.py`
compares them with a second way to the same figures.

| Our table | Source and table | Edition | Years | Licence |
| --- | --- | --- | --- | --- |
| `ai-use.csv` | Eurostat [isoc_eb_ain2](https://ec.europa.eu/eurostat/databrowser/view/isoc_eb_ain2), firms that use at least one AI technology, NACE 2 | 10 Dec 2026 | 2021, 2023 to 2025 | CC BY 4.0 |
| `ai-use.csv` | Eurostat [isoc_e_aitn](https://ec.europa.eu/eurostat/databrowser/view/isoc_e_aitn), the same in NACE 2.1; years before 2026 are Eurostat's estimates | 15 Dec 2026 | 2021, 2023 to 2026 | CC BY 4.0 |
| `ai-outcomes.csv`, `ai-locked-outcomes.csv` | Eurostat [nama_10_a64_e](https://ec.europa.eu/eurostat/databrowser/view/nama_10_a64_e), people and hours | 2 Dec 2026 | 2010 to 2025 | CC BY 4.0 |
| the same | Eurostat [nama_10_a64](https://ec.europa.eu/eurostat/databrowser/view/nama_10_a64), pay of employees (D1) | 18 Dec 2026 | 2010 to 2025 | CC BY 4.0 |
| `ai-countries.csv` | World Bank NY.GDP.PCAP.PP.CD, from `data/model.db` | copy of 25 Dec 2026 | 2021 | CC BY 4.0 |
| `ai-description.csv` | Eurostat [lfsa_egai2d](https://ec.europa.eu/eurostat/databrowser/view/lfsa_egai2d), professions in two digits | 10 Dec 2026 | 2011 to 2025 | CC BY 4.0 |
| the same | Eurostat [lfsa_egaisedm](https://ec.europa.eu/eurostat/databrowser/view/lfsa_egaisedm), large groups of professions, ages 15 to 24 and 15 to 29 | 10 Dec 2026 | 2021 to 2025 | CC BY 4.0 |
| the same | Eurostat [lfsq_egais](https://ec.europa.eu/eurostat/databrowser/view/lfsq_egais), large groups by quarter, ages 15 to 24 and 15 to 39 | 11 Dec 2026 | 2015 to 3rd quarter 2026 | CC BY 4.0 |
| the same | Eurostat [isoc_sks_itspa](https://ec.europa.eu/eurostat/databrowser/view/isoc_sks_itspa), IT specialists aged 15 to 34 and 35 to 74 | 17 Apr 2026 | 2010 to 2025 | CC BY 4.0 |
| the same | Eurostat [jvs_a_isco3_r1](https://ec.europa.eu/eurostat/databrowser/view/jvs_a_isco3_r1), online job advertisements and vacancies, "under development" | 17 Dec 2026 | 2019 to 2025 | CC BY 4.0 |
| the same | US Bureau of Labor Statistics, [public data service](https://www.bls.gov/developers/), 10 series | 26 Dec 2026 | 2015 to Nov 2026 | public domain |
| the same | US Census Bureau, [American Community Survey](https://www2.census.gov/programs-surveys/acs/summary_file/), one-year table B24114 | yearly | 2018, 2019, 2021 to 2025 | public domain |
| `ai-world.csv` | Microsoft, [AI Diffusion data](https://github.com/microsoft/ai-diffusion-report), people aged 15 to 64 who used generative AI | 2nd quarter 2026 | 2025 to June 2026 | MIT |
| the same | Anthropic, [Economic Index](https://huggingface.co/datasets/Anthropic/EconomicIndex) v1.0, `claude_ai.csv`, lines on whole countries | release 2026-10 | Apr 2024 to Oct 2026 | CC BY (data notes) |
| the same | Eurostat isoc_e_aitn (firms) and [isoc_ai_iaiu](https://ec.europa.eu/eurostat/databrowser/view/isoc_ai_iaiu) (people aged 16 to 74) | 15 and 17 Dec 2026 | 2021 to 2026; 2025, 2026 | CC BY 4.0 |
| the same | OECD, [ICT use by firms and by people](https://data-explorer.oecd.org/), tables DSD_ICT_B 1.1 and DSD_ICT_HH_IND 1.2 | 26 Dec 2026 | 2017 to 2025; 2024, 2025 | CC BY 4.0 |
| the same | US Census Bureau, [Business Trends and Outlook Survey](https://www.census.gov/hfp/btos/), national file | round 202625 | Nov 2025 to Nov 2026 | public domain |
| the same | World Bank: income per person, internet (both from `data/model.db`), [electricity](https://data.worldbank.org/indicator/EG.ELC.ACCS.ZS) | 25 and 16 Dec 2026 | 2015 to 2025, electricity to 2024 | CC BY 4.0 |
| the same | Epoch AI, [falling prices of AI models](https://epoch.ai/data-insights/llm-inference-price-trends) | 26 Dec 2026 | 2021 to Feb 2025 | CC BY |
| the same | Price pages: [OpenAI, Go](https://openai.com/index/introducing-chatgpt-go/), [ChatGPT](https://chatgpt.com/pricing), [Claude](https://claude.com/pricing), [Claude for programs](https://platform.claude.com/docs/en/about-claude/pricing) | 26 Dec 2026 | Jan and Dec 2026 | single prices, quoted as facts |
| the same | TechCrunch on ChatGPT in [India](https://techcrunch.com/2025/08/18/openai-launches-a-sub-5-chatgpt-plan-in-india/) and [Indonesia](https://techcrunch.com/2025/09/22/after-india-openai-launches-its-affordable-chatgpt-go-plan-in-indonesia/) | Aug and Sep 2025 | 2025 | single prices, quoted as facts |

## How it was checked

- `ai-check.py`: 1,008 figures on people at work in the learning and choosing countries are the same through Eurostat's second data service. None differs.
- In all 432 country-years with every section filled, the sections add up to the total within 0.5%. Of the locked countries only this count was looked at.
- Use of AI in the EU in 2026 (32.5%) and in Denmark (58.8%) are those of Eurostat's news item of 15 December 2026.
- Microsoft's file has the same figures as the tables of its report for the countries we compared by eye (Germany, United Arab Emirates, United States).

## Good to know

- Flags are Eurostat's: `b` break, `e` estimate, `p` provisional, `u` unreliable, `d` definition differs, `@C` confidential.
- Microsoft's figures are a model built on Windows computers. Countries with too little data carry the average of their region and are not marked, which is
  why many African countries show the same value.
- The Claude index compares a country's share of chats with its share of people. It covers one company only.
- The US survey asks firms of any size about the last two weeks, Eurostat firms with ten or more people. Do not put them side by side. The US question was
  widened in late 2025; the file gives this question from round 202524.
- OECD figures for Japan, Canada, Korea, Australia, Switzerland and others come from different surveys and years; the column `note` says where the OECD marks
  this.
- The euro prices are those the page showed to our request; it names no country.

## Not found or refused

- The website of the Bureau of Labor Statistics (tables of professions, wage survey) refuses scripts. Its data service answers, but has software developers
  only until 2019. The Census survey stands in from 2018.
  It has no table for 2020 (pandemic). The data service of the Census Bureau now asks for a key, so its open files were used.
- No figure by country and age under 30 for IT professionals or office clerks, neither for Europe nor for the US.
- No official or openly licensed list of AI subscription prices by country. Private price trackers contradict each other and name no licence. App shops were
  not read.
- Eurostat has no vacancies for general office clerks (group 411): keyboard clerks (413) and client information clerks (422) are there.
