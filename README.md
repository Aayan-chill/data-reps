# Data Reps

A free website for learning SQL, Google Sheets and Excel by doing. It's for people starting from zero: no experience, installation or account needed.

**Try it: [data-reps.pages.dev](https://data-reps.pages.dev)**

![The home page: four books on a shelf, with the first lesson ready to open](docs/home.png)

## What you do on it

- Work through 42 short lessons in order. Each one says what you're trying to do and why before it shows a command.
- Answer more than 170 practice questions, including writing real SQL queries and spreadsheet formulas. The site checks each answer.
- Choose which type of SQL to learn: SQLite, PostgreSQL, MySQL, or several together. Where a query is written differently, you see the versions together and practise each one.
- After the lessons, try 18 harder questions on real data: IPL cricket and the orders of an online shop. You see the result to reach and work out the query.
- Get to know the real software through labeled screenshots. If you like, [practise on your own laptop](https://data-reps.pages.dev/#tools) with the same data.
- Follow a plan and a daily streak, and get questions back for review.

![A practice question, with a SQL query and its result](docs/practice.png)

## How it works

- **SQL** runs in the real databases, inside the browser: [sql.js](https://github.com/sql-js/sql.js) for SQLite, [PGlite](https://github.com/electric-sql/pglite) for PostgreSQL and [mysql-wasm](https://github.com/benmerckx/mysql-wasm) for MySQL. Each one loads only when it's needed, with a made-up shop database. Queries are checked against two different data sets, so a lucky answer doesn't pass.
- **Real data** loads only when you open it. [`site/data/README.txt`](site/data/README.txt) says where it comes from and what was left out, and `tools/make-data.py` makes the files.
- **Spreadsheet formulas** run on a small formula engine written for this site.
- **Progress** is saved in the browser. Logging in is optional and only makes progress follow you to other devices. It uses Supabase, with row-level security so that each account can read only its own progress.
- **Login** is with Google (OAuth with PKCE, through Supabase, so the site never sees the Google password) or with a username and password. New passwords are checked against known leaks, and sign-ups are rate-limited.
- **Visitor numbers** are daily totals without any id, name or address: see `Count` in `site/app.js`, `track()` in `supabase/migrations/` and the [privacy page](https://data-reps.pages.dev/privacy). They can be switched off there, and "Do Not Track" is respected.
- **The site** is plain HTML, CSS and JavaScript with no build step, hosted on Cloudflare Pages. A push to `main` publishes it.

## Run it yourself

```
cd site
python3 -m http.server
```

Then open http://localhost:8000. The lessons and practice need no setup, except MySQL: it needs the two `Cross-Origin` headers in `site/_headers`, which this simple server doesn't send.

| Where | What |
| --- | --- |
| `site/content-*.js` | Lessons and questions |
| `site/app.js` | Pages, plan, progress and answer checking |
| `site/content-types.js` | What is different in PostgreSQL and MySQL |
| `site/content-real.js`, `site/real-data.js`, `site/data/` | Real datasets and their questions |
| `site/engine.js` | Formula engine and practice data |
| `site/sql-engines.js`, `site/engines/` | The three databases |
| `site/pics.js`, `site/shots/` | Labeled pictures and screenshots |
| `site/files/` | Practice files to download |
| `supabase/` | Database rules and the sign-up function |

Lesson ids (such as `sql-3`) must not change, and new questions go at the end of a lesson, so that saved progress stays right.

## Credits

Planned and directed by Aayan Nadeem, built with AI tools.

sql.js 1.13.0 is included under the [MIT licence](site/sql-asm.LICENSE.txt), PGlite 0.6.4 under [Apache 2.0](site/engines/postgres/LICENSE) and mysql-wasm 0.4.0 under [GPL 2.0](site/engines/mysql/licenses/mysql-server.txt), with its source at [benmerckx/mysql-wasm](https://github.com/benmerckx/mysql-wasm). The Excel screenshot is used with permission from Microsoft. All people and orders in the lessons are made up.

Real data: this site contains information from [Cricsheet](https://cricsheet.org/), which is made available under the [Open Data Commons Attribution License](https://opendatacommons.org/licenses/by/1-0/), and a sample of [Online Retail II](https://doi.org/10.24432/C5CG6D) by D. Chen, shared under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Data Reps is not part of Kaggle, Cricsheet or UCI.
