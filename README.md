# Data Reps

A free website for learning SQL, Google Sheets and Excel by doing. It's for people starting from zero: no experience, installation or account needed.

**Try it: [data-reps.pages.dev](https://data-reps.pages.dev)**

![The home page, with the first lesson, "What SQL is", ready to start](docs/home.png)

## What you do on it

- Work through 42 short lessons in order. Each one says what you're trying to do and why before it shows a command.
- Answer 172 practice questions, including writing real SQL queries and spreadsheet formulas. The site checks each answer.
- Get to know the real software through labeled screenshots. If you like, [practise on your own laptop](https://data-reps.pages.dev/#tools) with the same data.
- Follow a plan and a daily streak, and get questions back for review.

![A practice question, with a SQL query and its result](docs/practice.png)

## How it works

- **SQL** runs in the browser with [sql.js](https://github.com/sql-js/sql.js), on a made-up shop database. Queries are checked against two different data sets, so a lucky answer doesn't pass.
- **Spreadsheet formulas** run on a small formula engine written for this site.
- **Progress** is saved in the browser. Logging in is optional and only makes progress follow you to other devices. It uses Supabase, with row-level security so that each account can read only its own progress.
- **The site** is plain HTML, CSS and JavaScript with no build step, hosted on Cloudflare Pages. A push to `main` publishes it.

## Run it yourself

```
cd site
python3 -m http.server
```

Then open http://localhost:8000. The lessons and practice need no setup.

| Where | What |
| --- | --- |
| `site/content-*.js` | Lessons and questions |
| `site/app.js` | Pages, plan, progress and answer checking |
| `site/engine.js` | Formula engine and practice data |
| `site/pics.js`, `site/shots/` | Labeled pictures and screenshots |
| `site/files/` | Practice files to download |
| `supabase/` | Database rules and the sign-up function |

Lesson ids (such as `sql-3`) must not change, and new questions go at the end of a lesson, so that saved progress stays right.

## Credits

Planned and directed by Aayan Nadeem, built with AI tools.

sql.js 1.13.0 is included under the [MIT licence](site/sql-asm.LICENSE.txt). The Excel screenshot is used with permission from Microsoft. All people and orders in the practice data are made up.
