# People, deaths and births by sex and single age

One file per place, from Eurostat, read on 25 December 2026 with `fetch.py`. 49 files for 48 countries: France is there with (`FR`) and without (`FX`) its overseas areas. Used by
[blocks/people](../../../blocks/people/README.md).

| In the file | What | Table |
| --- | --- | --- |
| `population` | people on 1 January | `demo_pjan` |
| `deaths` | deaths during the year, by age at death | `demo_magec` |
| `births`, `totals` | live births; people, deaths and net migration of all ages | `demo_gind` |
| `immigration`, `emigration` | Germany only, registered moves from 1995 on, by the age reached in the year | `migr_imm8`, `migr_emi2` |
| `breaks` | first years of a new way of counting, as marked by Eurostat | `demo_pjan` |
| `tables`, `read`, `mark` | edition of each table, day of reading, `revised since` | |

A row starts at age 0. **Its last number is the open group**, so its length says where that begins: 101 numbers end with "100 and older", 86 with "85 and older".

All figures are today's. Eurostat overwrites old ones, so a replay does not see exactly what was known then.

## Germany

- `DE` at Eurostat is only the West before 1991. The file takes `DE_TOT`, today's area, before 1991 and `DE` from then on.
- People from 1960, deaths from 1960, both to the end of 2024. The open group begins at 99 up to 1998 and in 2000, at 95 in 1999, 2001 to 2004 and 2006 to 2010, at 90 in 2005, at 100 from 2011 on.
- **Breaks in 2011 and 2023**, each the first year after a census. Compared with the year before, deaths and registered moves, 1 January 2011 has about 2.3% fewer people at 20 to 64, 1.2% at 65 to 84
  and 4% at 85 and older; 2023 has 1.5%, 0.9% and 1.1% fewer.
- Not marked: at the turn of 1987 to 1988 a quarter of those aged 95 and older disappear.

## Gaps

- **No file:** Bosnia and Herzegovina, because Eurostat has no people by single age.
- **Too short for a forecast with a test:** Andorra, Albania, Armenia, Belarus, Monaco, Russia, San Marino, Ukraine, Kosovo. Monaco has no deaths at all.
- **Years missing in people by age:** Poland 1961 to 1989 (there only every fifth year), Cyprus 1983 to 1992, Malta 1983 to 1994, Luxembourg 1962 to 1970, Turkey 2001 to 2007, Liechtenstein 1970 and
  1972, single years elsewhere.
- **Open group too early to be used:** Italy up to 1981 (from 80), Turkey 1991 to 2000 (from 75).
- **Deaths by age start late:** Spain 1975, Finland 1980, Italy and the Netherlands 1985, Poland 1990, the United Kingdom 1993, France 1998 (without overseas areas 1986), Latvia 2002.
- The United Kingdom ends in 2019.

## Figures that do not fit together

- **People by age against the total:** Moldova is 19 to 20% lower in 2014 and 2015, Albania 1% lower in 2013 and 12% in 2023, Malta about 2% lower from 1995 to 2000.
- **Deaths without an age:** Ireland up to 10% (2008), Turkey 6% (2009), Cyprus up to 4%. `history.ts` spreads them over all ages.
- **Jumps that no birth, death or usual migration explains and that Eurostat does not mark:** Moldova 2014 (-19%), Andorra 2011 (-8%), Bulgaria 2002 (-3%), Romania 2002 and 2008 (-2 to -3%), Lithuania 2011
  (-2.5%). The forecast takes them for people who left. Not corrected, because no source we opened says so.
- **Marked breaks with large jumps:** Georgia 2015 (-17%), North Macedonia 2022 (-11%), Ukraine 2015 (-5%), Poland 2021 (-2%).

`fetch.py` reads all again and overwrites the files. A place whose figures changed then shows as changed lines, one line per year.
