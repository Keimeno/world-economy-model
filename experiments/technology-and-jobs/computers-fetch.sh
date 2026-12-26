#!/bin/sh
# Loads the November 2009 release of EU KLEMS from the University of Groningen (DataverseNL, CC BY 4.0) into data/euklems-2009.
#   sh experiments/technology-and-jobs/computers-fetch.sh
cd "$(dirname "$0")" && mkdir -p data/euklems-2009 && cd data/euklems-2009 || exit 1
base=https://dataverse.nl/api
[ -s record.json ] || curl -sfL "$base/datasets/:persistentId/?persistentId=doi:10.34894/8AWC3R" -o record.json
for pair in 357063:09I_capital_meta.xlsx 357061:09I_output_meta.xlsx 357060:Contents_09I_release.pdf 357062:EUKLEMS_November2009_Changes.pdf \
  357065:09I_capital.csv 357059:09I_output.csv; do
  file=${pair#*:}
  [ -s "$file" ] || { curl -sfL "$base/access/datafile/${pair%%:*}?format=original" -o "$file.part" && mv "$file.part" "$file"; sleep 2; }
done
ls -l; shasum -a 256 *
