"""Cuts the two real datasets down to the parts the playground uses. No value is changed, only rows and columns are left out.

MATCHES.csv   csv/Match_Info.csv from https://github.com/ritesh-ojha/IPL-DATASET, made from Cricsheet's files
JSON          a folder with Cricsheet's own file for each match of 2025 and 2026 (json/ipl_match in the same place)
RETAIL.pkl    the 1,067,371 rows of https://doi.org/10.24432/C5CG6D, saved with pandas

python3 tools/make-data.py MATCHES.csv JSON RETAIL.pkl site/data
"""
import json
from pathlib import Path
import sys
import pandas as pd

matches, games, retail, out = sys.argv[1:]

m = pd.read_csv(matches)
m = m.sort_values(['match_date', 'match_number'])
recent = m[m.match_date >= '2025-01-01'].match_number
rows = []
for i in sorted(recent):
    # the super over that decides a tie is a separate innings in Cricsheet's file, and is left out
    innings = [x for x in json.loads(Path(games, f'{i}.json').read_text())['innings'] if not x.get('super_over')]
    for n, inn in enumerate(innings, 1):
        for over in inn['overs']:
            for k, d in enumerate(over['deliveries'], 1):
                r, w = d['runs'], d.get('wickets', [])
                assert len(w) < 2
                rows.append([i, n, over['over'], k, inn['team'], r['batter'], r['extras'], r['total'],
                             ','.join(d.get('extras', {})) or None, len(w), w[0]['kind'] if w else None])
b = pd.DataFrame(rows, columns=['match_id', 'innings', 'over_no', 'ball_no', 'batting_team', 'bat_runs', 'extra_runs',
                                'total_runs', 'extra_type', 'is_wicket', 'wicket_kind'])
m = m[['match_number', 'match_date', 'city', 'venue', 'team1', 'team2', 'toss_winner', 'toss_decision', 'result', 'winner']]
m.columns = ['match_id', 'match_date', 'city', 'venue', 'team1', 'team2', 'toss_winner', 'toss_decision', 'result', 'winner']
m.to_csv(f'{out}/ipl-matches.csv', index=False)
b.to_csv(f'{out}/ipl-balls.csv', index=False)

# every row of 150 customers picked at random, and of 1 in 30 of the invoices that have no customer number
d = pd.read_pickle(retail)
who = d.CustomerID.dropna().drop_duplicates().sort_values().sample(150, random_state=7)
none = d[d.CustomerID.isna()].Invoice.drop_duplicates().sort_values().sample(frac=1 / 30, random_state=7)
d = d[d.CustomerID.isin(who) | d.CustomerID.isna() & d.Invoice.isin(none)].copy()
d['CustomerID'] = d.CustomerID.astype('Int64')
d['Quantity'] = d.Quantity.astype(int)
d['InvoiceDate'] = d.InvoiceDate.dt.strftime('%Y-%m-%d %H:%M:%S')
d.columns = ['invoice', 'stock_code', 'description', 'quantity', 'invoice_date', 'price', 'customer_id', 'country']
d.to_csv(f'{out}/shop-sales.csv', index=False)
for name, t in (('matches', m), ('balls', b), ('sales', d)):
    print(name, len(t))
