#!/bin/bash
# Fetches the big open files, one by one. Existing files are kept: delete data/raw/<name> to read one again.
#   bash fetch-files.sh census | batis | cepii | iea | owid | destatis
cd "$(dirname "$0")" && mkdir -p data/raw && cd data/raw || exit 1
get() { [ -s "$2" ] || curl -sSfL --retry 3 --retry-delay 10 -m 1500 -o "$2.part" "$1" && { [ -f "$2.part" ] && mv "$2.part" "$2"; ls -l "$2"; }; sleep 2; }
case "$1" in
  census) # US Census Bureau: imports by country since 1985; all imports by product and country with the duties worked out (one zip a month)
    get https://www.census.gov/foreign-trade/balance/country.xlsx country.xlsx
    get https://www.census.gov/trade/downloads/2024/Merch/im_m/IMDB2412.ZIP IMDB2412.ZIP
    get https://www.census.gov/trade/downloads/2025/Merch/im_m/IMDB2508.ZIP IMDB2508.ZIP
    get https://www.census.gov/foreign-trade/schedules/c/country.txt schedule-c.txt ;;
  batis) # OECD and WTO, balanced trade in services: 1995 to 2012 (older handbook), 2005 onwards (newer handbook)
    get https://www.wto.org/english/res_e/statis_e/daily_update_e/OECD-WTO_BATIS_data.zip batis-old.zip
    get https://www.wto.org/english/res_e/statis_e/daily_update_e/OECD-WTO_BATIS_codes.zip batis-old-codes.zip
    get https://www.wto.org/english/res_e/statis_e/daily_update_e/OECD-WTO_BATIS_data_BPM6-1.zip batis-new.zip
    get https://www.wto.org/english/res_e/statis_e/daily_update_e/OECD-WTO_BATIS_codes_BPM6-1.zip batis-new-codes.zip ;;
  cepii) # CEPII: US tariffs by product, country and day
    get https://www.cepii.fr/DATA_DOWNLOAD/usa_tariffs/usa_tariffs_20260907.zip cepii-tariffs.zip ;;
  iea) # International Energy Agency: the figures behind the charts of "National Reliance on Russian Fossil Fuel Imports"
    get https://iea.blob.core.windows.net/scripts/russia-energy-reliance/russia.umd.min.js iea-russia.js ;;
  owid) # Our World in Data: all energy used by country (from the Energy Institute and the US Energy Information Administration)
    get https://owid-public.owid.io/data/energy/owid-energy-data.csv owid-energy.csv
    get https://raw.githubusercontent.com/owid/energy-data/master/owid-energy-codebook.csv owid-codebook.csv ;;
  destatis) # Federal Statistical Office: Germany's trade with every country, by origin and destination
    at=https://www.destatis.de/DE/Themen/Wirtschaft/Aussenhandel/Publikationen/Downloads-Aussenhandel
    get "$at/statistischer-bericht-aussenhandel-rangfolgen-5510007.xlsx?__blob=publicationFile" destatis-ranks.xlsx ;;
  *) echo "census, batis, cepii, iea, owid or destatis" ;;
esac
