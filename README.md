# Data Reps

Learn SQL, Google Sheets and Excel by doing. 42 short lessons, starting from zero, each with practice that checks your answer.

- SQL runs in the browser on a made-up shop database (sql.js). Answers are checked against two different data sets.
- Spreadsheet formulas run on a small formula engine written for this site (`engine.js`).
- Progress is saved in the browser. Logging in is optional and syncs it through Supabase, where row-level security keeps each person's progress private.

No build step: open `site/index.html` through any web server. Lessons are in `site/content-start.js` (introductions), `content-data.js` and `content-deep.js`, the labeled pictures in `pics.js` (real screenshots in `shots/`, practice files to download in `files/`), the pages in `app.js`, the database rules and the account function in `supabase/`.

Lesson ids (such as `sql-3`) must not change, and new questions go at the end of a lesson, so that saved progress stays right.

Made by Aayan Nadeem, built with AI tools. `sql-asm.js` is [sql.js](https://github.com/sql-js/sql.js) 1.13.0, MIT licence.
