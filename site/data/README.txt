Real data used on https://data-reps.pages.dev

ipl-matches.csv, ipl-balls.csv
  Contains information from Cricsheet (https://cricsheet.org/), which is made available
  under the Open Data Commons Attribution License (https://opendatacommons.org/licenses/by/1-0/).
  Taken from https://github.com/ritesh-ojha/IPL-DATASET (MIT License, Copyright (c) 2022 Ritesh Ojha).
  Changes: only some columns are kept, player names are left out, balls are from 2025 and 2026 only,
  and super overs are left out. No value was changed.

shop-sales.csv
  Chen, D. (2012). Online Retail II [Dataset]. UCI Machine Learning Repository.
  https://doi.org/10.24432/C5CG6D
  Licensed under CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/).
  Taken from https://github.com/allanvc/onlineretail2, which holds all 1,067,371 rows.
  Changes: columns are renamed, and only a sample of 30,568 rows is kept: every row of 150 customers
  picked at random, and 1 in 30 of the invoices without a customer. No value was changed.

tools/make-data.py in the repository makes these files.
Data Reps is not part of Kaggle, Cricsheet or UCI, and none of them has checked or approved it.
