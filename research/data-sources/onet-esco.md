---
id: onet-esco
title: Two open job dictionaries describe what people do at work
topic: data-sources
questions: [data, ai]
level: [person, sector]
places: [US, EU]
kind: dataset
result: O*NET 31.1 describes 1,016 US occupations with 18,838 tasks under CC BY 4.0, and the EU's ESCO covers 3,039 occupations and 13,939 skills in 28 languages.
meaning: Treat the O*NET task as the unit that AI can or cannot do, and use ESCO to carry the result over to European job codes.
trust: B
trust_why: Two public bodies with open files and a long record of releases; O*NET is tied to US jobs.
read: part
source: US Department of Labor, O*NET 31.1 Database, and European Commission, ESCO 1.2.1
year: 2026
url: https://www.onetcenter.org/database.html
checked: 2026-12-25
tags: [occupations, tasks, skills, ai, open-data]
coverage: O*NET United States, ESCO European Union
detail: occupation, task, skill and knowledge, with ratings in O*NET
span: current state; O*NET releases since April 2003
updated: O*NET three to four times a year, ESCO last in December 2025
vintages: yes, 63 earlier O*NET releases and ten earlier ESCO versions
licence: O*NET CC BY 4.0; ESCO free for any purpose with a fixed credit line
access: api, file
key: no
---

## What they did

O*NET rates tasks, skills and working conditions for US occupations. ESCO lists occupations and skills in all EU languages, linked
to the international job code.

## What they found

- Most published scores of exposure to AI are built on O*NET tasks, so we can recompute them ourselves.
- Old O*NET releases show how the content of a job changed over time, for example before and after 2022.
- ESCO must be credited with a given sentence, and changed versions must be marked.

## Limits

O*NET describes jobs in the United States; the same title can mean other work in Germany. ESCO lists skills but gives no ratings of
how often they are used. The O*NET online service needs a sign-up, the files do not.
