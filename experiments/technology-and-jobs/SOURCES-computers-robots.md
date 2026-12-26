# Sources for the waves "computers" and "robots"

All read on 26 December 2026. Raw files are in `data/` (not in git); `computers-robots-copies.csv` lists each with size and checksum. No figure was typed.

| What | Source and table | Edition | Years used | Licence |
| --- | --- | --- | --- | --- |
| Computers, people, pay, hours by industry | EU KLEMS, `09I_output.csv` (doi 10.34894/8AWC3R, DataverseNL, University of Groningen) | November 2009 release, record 1.1 | 1995, 2000, 2005 | CC BY 4.0 |
| Robots bought and sold abroad | UN Comtrade, public preview, customs code 8479.50, all partners together, dollars of the year | as online on that day | 1997 to 2011 | raw figures not republished (see below) |
| Which years a country reported, and in which customs list | UN Comtrade, `getDA` | as online on that day | 1997 to 2011 | the same |
| People at work in factories and in all jobs | ILOSTAT, `EMP_2EMP_SEX_ECO_NB_A`, ILO modelled estimates | November 2026 | 1996, 2001, 2006, 2011, 2016 | CC BY 4.0 |
| Years in which a country reported a survey | ILOSTAT, `EMP_TEMP_SEX_ECO_NB_A` | as online on that day | 1994 to 2018 | CC BY 4.0 |
| Output per person; output; people | World Bank, `NY_GDP_PCAP_PP_CD`, `NY_GDP_MKTP_CN`, `SP_POP_TOTL`, through `data/model.db` | copy of 25 December 2026 (`data/copies.csv`) | 1995, 1996 | CC BY 4.0 |

**Credit.** EU KLEMS: O'Mahony and Timmer (2009), "Output, Input and Productivity Measures at the Industry Level: the EU KLEMS Database", Economic Journal
119(538). ILO, ILOSTAT. UN Comtrade. World Bank, World Development Indicators.

**UN Comtrade.** Its help pages forbid passing on unchanged figures without permission and allow newly worked out ones. So the dollars stay in `data/`;
`robots-use.csv` holds five-year sums per 1,000 factory workers.

## Tables

| File | Rows | Content |
| --- | --- | --- |
| `computers-countries.csv` | 18 | part, output per person 1995, richer half |
| `computers-use.csv` | 540 | computers, software and communication equipment per hour worked, 1995 and 2000, and the rise |
| `computers-outcomes.csv` | 420 | people at work (thousands), their yearly growth and that of pay per hour, before and after (learning and choosing countries) |
| `computers-locked-outcomes.csv` | 120 | the same for the locked countries. **Read by the scoring script only** |
| `robots-countries.csv` | 111 | part, output per person 1996 (Montenegro: 1997), richer half |
| `robots-use.csv` | 257 | robots bought less sold abroad, dollars per 1,000 factory workers of the first year, over five years |
| `robots-outcomes.csv` | 194 | people at work in factories and in all jobs (thousands), and their yearly growth, before and after |
| `robots-locked-outcomes.csv` | 63 | the same for the locked countries. **Read by the scoring script only** |

Countries have codes of three letters. Growth is in logs per year (0.01 is about 1%).

## Run again

```bash
sh experiments/technology-and-jobs/computers-fetch.sh
node experiments/technology-and-jobs/computers-build.ts
python3 -I experiments/technology-and-jobs/robots-fetch.py
node experiments/technology-and-jobs/robots-build.ts
```

## Checks

Outcomes were checked in learning and choosing countries only.

- **Industries add up:** the 30 industries and private households give all jobs of EU KLEMS, gap below 0.001%.
- **What "use" is:** `CAPIT_QPH` is described only as "ICT capital services per hour worked, 1995 reference". In 1995 it equals the yearly cost of this
  equipment divided by hours worked in all 14 open countries. So it is an amount in own currency at prices of 1995, not an index.
- **Trade answers are complete:** each has fewer than the 500 rows at which the public part stops, and no country appears twice in one direction.
- **ILO estimates against surveys of the same year** (factory workers): middle gap 4.6% in 1,693 pairs, but above 30% in one of ten. Five-year growth: middle
  gap 0.35 points a year in 1,164 pairs, above 2.5 in one of ten.

## Refused or not used

- **OECD national accounts** (people at work and pay by industry): the service answered the script with error 1010, "browser signature blocked". This was not
  worked around. The ILO's table stands in.
- **EUKLEMS and INTANProd (LUISS):** no licence found on its pages, and it starts in 1995 too.
- **EU KLEMS 2018 (CC BY 4.0):** figures for all three kinds of equipment in most industries of about 13 countries only, without Japan and Australia.
- **EU KLEMS March 2011:** no capital file in that record.
