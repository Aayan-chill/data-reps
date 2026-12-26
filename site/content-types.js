/* Types of SQL. The lessons are written for SQLite. Where PostgreSQL or MySQL needs something else, the other version is here.
   learn, ex: the number of the block. do: the number of the question. Every query here was run in the real database it is for. */
const VARY = {
  'sql-4': {
    ex: { 0: { postgres: 'A date looks like 2026-10-05. [[to_char(order_date, \'YYYY-MM\')]] writes only its year and month.', mysql: 'A date looks like 2026-10-05. [[DATE_FORMAT(order_date, \'%Y-%m\')]] writes only its year and month.' },
      2: { postgres: 'sql:SELECT to_char(order_date, \'YYYY-MM\') AS month,\n  ROUND(100.0 * SUM(CASE WHEN status=\'returned\' THEN 1 ELSE 0 END) / COUNT(*), 1) AS return_pct\nFROM orders\nGROUP BY month;', mysql: 'sql:SELECT DATE_FORMAT(order_date, \'%Y-%m\') AS month,\n  ROUND(100.0 * SUM(CASE WHEN status=\'returned\' THEN 1 ELSE 0 END) / COUNT(*), 1) AS return_pct\nFROM orders\nGROUP BY month;' } }
  },
  'sql-dates': {
    learn: {
      3: { postgres: 'To get the month, use [[to_char(order_date, \'YYYY-MM\')]]. It writes the date in the pattern you give: YYYY is the year and MM is the month. It turns 2026-10-05 into 2026-10.', mysql: 'To get the month, use [[DATE_FORMAT(order_date, \'%Y-%m\')]]. It writes the date in the pattern you give: %Y is the year and %m is the month. It turns 2026-10-05 into 2026-10.' },
      4: { postgres: 'sql:SELECT to_char(order_date, \'YYYY-MM\') AS month,\n  COUNT(*) AS orders\nFROM orders\nGROUP BY month;', mysql: 'sql:SELECT DATE_FORMAT(order_date, \'%Y-%m\') AS month,\n  COUNT(*) AS orders\nFROM orders\nGROUP BY month;' },
      5: { postgres: 'For the days between two dates, subtract them. The later one goes first. The word [[DATE]] in front says that the text is a date. A date column doesn\'t need it.', mysql: 'For the days between two dates, use [[DATEDIFF]]. The later one goes first.' },
      6: { postgres: 'sql:SELECT DATE \'2026-10-12\' - DATE \'2026-10-05\' AS days;', mysql: 'sql:SELECT DATEDIFF(\'2026-10-12\', \'2026-10-05\') AS days;' }
    },
    do: { 1: { postgres: { sol: 'SELECT to_char(signup_date, \'YYYY-MM\') AS m, COUNT(*) FROM users GROUP BY m', why: 'Write the date as year and month, then group by it.', hint: 'to_char(signup_date, \'YYYY-MM\') gives the month.' }, mysql: { sol: 'SELECT DATE_FORMAT(signup_date, \'%Y-%m\') AS m, COUNT(*) FROM users GROUP BY m', why: 'Write the date as year and month, then group by it.', hint: 'DATE_FORMAT(signup_date, \'%Y-%m\') gives the month.' } } }
  },
  'sql-7': {
    ex: { 2: { postgres: 'sql:WITH firsts AS (\n  SELECT user_id, MIN(order_date) AS d FROM orders GROUP BY user_id\n)\nSELECT COUNT(*)\nFROM users u JOIN firsts f ON f.user_id = u.user_id\nWHERE f.d - u.signup_date <= 7;', mysql: 'sql:WITH firsts AS (\n  SELECT user_id, MIN(order_date) AS d FROM orders GROUP BY user_id\n)\nSELECT COUNT(*)\nFROM users u JOIN firsts f ON f.user_id = u.user_id\nWHERE DATEDIFF(f.d, u.signup_date) <= 7;' } },
    do: {
      0: { postgres: { sol: 'SELECT to_char(order_date, \'YYYY-MM\') AS m, COUNT(*) FROM orders GROUP BY m', why: 'Turn the date into a month and group.' }, mysql: { sol: 'SELECT DATE_FORMAT(order_date, \'%Y-%m\') AS m, COUNT(*) FROM orders GROUP BY m', why: 'Turn the date into a month and group.' } },
      3: { postgres: { sol: 'WITH f AS (SELECT user_id, MIN(order_date) AS d FROM orders GROUP BY user_id) SELECT ROUND(AVG(f.d - u.signup_date), 1) FROM f JOIN users u ON u.user_id=f.user_id' }, mysql: { sol: 'WITH f AS (SELECT user_id, MIN(order_date) AS d FROM orders GROUP BY user_id) SELECT ROUND(AVG(DATEDIFF(f.d, u.signup_date)), 1) FROM f JOIN users u ON u.user_id=f.user_id' } }
    }
  },
  'psql-2': {
    learn: { 4: { postgres: 'sql:WITH firsts AS (\n  SELECT user_id, MIN(order_date) AS first_order\n  FROM orders GROUP BY user_id\n)\nSELECT COUNT(DISTINCT o.user_id) AS came_back\nFROM firsts f\nJOIN orders o ON o.user_id = f.user_id\n  AND o.order_date > f.first_order\n  AND o.order_date - f.first_order <= 30;', mysql: 'sql:WITH firsts AS (\n  SELECT user_id, MIN(order_date) AS first_order\n  FROM orders GROUP BY user_id\n)\nSELECT COUNT(DISTINCT o.user_id) AS came_back\nFROM firsts f\nJOIN orders o ON o.user_id = f.user_id\n  AND o.order_date > f.first_order\n  AND DATEDIFF(o.order_date, f.first_order) <= 30;' } },
    ex: { 2: { postgres: 'sql:WITH firsts AS (\n  SELECT user_id, MIN(order_date) AS d FROM orders GROUP BY user_id\n)\nSELECT ROUND(100.0 * COUNT(DISTINCT o.user_id) / COUNT(DISTINCT f.user_id), 1) AS pct\nFROM firsts f\nLEFT JOIN orders o ON o.user_id = f.user_id\n  AND o.order_date > f.d\n  AND o.order_date - f.d <= 30;', mysql: 'sql:WITH firsts AS (\n  SELECT user_id, MIN(order_date) AS d FROM orders GROUP BY user_id\n)\nSELECT ROUND(100.0 * COUNT(DISTINCT o.user_id) / COUNT(DISTINCT f.user_id), 1) AS pct\nFROM firsts f\nLEFT JOIN orders o ON o.user_id = f.user_id\n  AND o.order_date > f.d\n  AND DATEDIFF(o.order_date, f.d) <= 30;' } },
    do: {
      0: { postgres: { sol: 'SELECT to_char(signup_date, \'YYYY-MM\') AS m, COUNT(*) FROM users GROUP BY m' }, mysql: { sol: 'SELECT DATE_FORMAT(signup_date, \'%Y-%m\') AS m, COUNT(*) FROM users GROUP BY m' } },
      1: { postgres: { sol: 'SELECT to_char(u.signup_date, \'YYYY-MM\') AS m, COUNT(DISTINCT u.user_id), COUNT(DISTINCT o.user_id) FROM users u LEFT JOIN orders o ON o.user_id=u.user_id GROUP BY m' }, mysql: { sol: 'SELECT DATE_FORMAT(u.signup_date, \'%Y-%m\') AS m, COUNT(DISTINCT u.user_id), COUNT(DISTINCT o.user_id) FROM users u LEFT JOIN orders o ON o.user_id=u.user_id GROUP BY m' } },
      2: { postgres: { sol: 'SELECT to_char(u.signup_date, \'YYYY-MM\') AS m, ROUND(100.0*COUNT(DISTINCT o.user_id)/COUNT(DISTINCT u.user_id),1) FROM users u LEFT JOIN orders o ON o.user_id=u.user_id AND o.order_date-u.signup_date<=14 GROUP BY m' }, mysql: { sol: 'SELECT DATE_FORMAT(u.signup_date, \'%Y-%m\') AS m, ROUND(100.0*COUNT(DISTINCT o.user_id)/COUNT(DISTINCT u.user_id),1) FROM users u LEFT JOIN orders o ON o.user_id=u.user_id AND DATEDIFF(o.order_date, u.signup_date)<=14 GROUP BY m' } },
      3: { postgres: { sol: 'WITH f AS (SELECT user_id, MIN(order_date) AS d FROM orders GROUP BY user_id) SELECT COUNT(DISTINCT o.user_id) FROM f JOIN orders o ON o.user_id=f.user_id AND o.order_date>f.d AND o.order_date-f.d<=30' }, mysql: { sol: 'WITH f AS (SELECT user_id, MIN(order_date) AS d FROM orders GROUP BY user_id) SELECT COUNT(DISTINCT o.user_id) FROM f JOIN orders o ON o.user_id=f.user_id AND o.order_date>f.d AND DATEDIFF(o.order_date, f.d)<=30' } }
    }
  },
  'psql-3': { months: { learn: [2, 4], ex: [1], do: [0, 1, 2] } },
  'psql-6': {
    months: { do: [1] },
    do: { 3: { postgres: { sol: 'WITH r AS (SELECT user_id, order_date, ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY order_date, order_id) AS n FROM orders) SELECT ROUND(AVG(b.order_date - a.order_date), 1) FROM r a JOIN r b ON b.user_id=a.user_id AND a.n=1 AND b.n=2' }, mysql: { sol: 'WITH r AS (SELECT user_id, order_date, ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY order_date, order_id) AS n FROM orders) SELECT ROUND(AVG(DATEDIFF(b.order_date, a.order_date)), 1) FROM r a JOIN r b ON b.user_id=a.user_id AND a.n=1 AND b.n=2' } } }
  },
  'psql-8': {
    months: { do: [0] },
    ex: { 0: { postgres: '[[date_trunc(\'week\', event_date)]] gives the Monday of the week a date is in. It adds a time, and [[::date]] at the end takes that off again. Group by it and count people.', mysql: '[[WEEKDAY(event_date)]] is 0 on a Monday, 1 on a Tuesday, and so on. Take that many days off the date and you get the Monday of its week. Group by it and count people.' },
      1: { postgres: 'sql:SELECT date_trunc(\'week\', event_date)::date AS week,\n  COUNT(DISTINCT user_id) AS wau\nFROM events\nWHERE event_name <> \'signup\'\nGROUP BY week;', mysql: 'sql:SELECT DATE_SUB(event_date,\n    INTERVAL WEEKDAY(event_date) DAY) AS week,\n  COUNT(DISTINCT user_id) AS wau\nFROM events\nWHERE event_name <> \'signup\'\nGROUP BY week;' } }
  },
  'psql-9': { months: { do: [0] } },
  'psql-10': {
    learn: { 6: { mysql: '[[CONCAT]] joins pieces of text. Put a comma between the pieces, and quotes around your own words. Two lines, [[||]], do this in other types of SQL, but in MySQL they mean OR.' }, 7: { mysql: 'sql:SELECT CONCAT(name, \' from \', city) AS label\nFROM users;' } },
    ex: { 0: { postgres: '[[split_part(name, \' \', 1)]] cuts the name at every space and gives you part 1.', mysql: '[[SUBSTRING_INDEX(name, \' \', 1)]] gives everything before the first space.' },
      1: { postgres: 'sql:SELECT name,\n  split_part(name, \' \', 1) AS first_name\nFROM users;', mysql: 'sql:SELECT name,\n  SUBSTRING_INDEX(name, \' \', 1) AS first_name\nFROM users;' } },
    do: { 3: { mysql: { sol: 'SELECT CONCAT(UPPER(name), \', \', city) FROM users', why: 'UPPER for capitals, CONCAT to join.' } } }
  }
};
/* "months" lists the blocks where only the month is written differently */
const MONTH = { postgres: c => `to_char(${c}, 'YYYY-MM')`, mysql: c => `DATE_FORMAT(${c}, '%Y-%m')` };
const inMonth = (q, t) => q.replace(/substr\(([\w.]+),\s*1,\s*7\)/g, (_, c) => MONTH[t](c));

/* a lesson for one type only. It is part of the course when that type is chosen */
const SQLC = COURSES.find(c => c.id === 'sql');
SQLC.lessons.push(
  { id: 'sql-pg', type: 'postgres', t: 'PostgreSQL\'s own ways', why: 'Four small things that work differently in PostgreSQL. They cause most of the errors at first.',
    learn: ['**PostgreSQL** is used by many startups. Most of what you know works in it without a change. It is stricter, though, so it stops you where another type would guess.',
      'Capitals matter when you search. [[LIKE \'%levi%\']] doesn\'t find "Levi". [[ILIKE]] does, because it ignores capitals.', 'sql:SELECT title\nFROM products\nWHERE title ILIKE \'%levi%\';',
      'Quotes have two meanings. Single quotes are for text: [[\'Delhi\']]. Double quotes are for the name of a column or table. Write [["Delhi"]] and it looks for a column called Delhi.',
      'Dates are real dates, not text. So [[substr]] doesn\'t work on them. Use [[to_char]] to write a date your way, and a minus sign to count days.', 'sql:SELECT order_id,\n  to_char(order_date, \'DD Mon YYYY\') AS day\nFROM orders;',
      'Two colons change the kind of a value. [[\'2026-10-05\'::date]] makes a date out of text. You will see this often in other people\'s queries.'],
    do: [
      sql('Show the title and price of every product with "denim" in its title, whatever the capitals. Use the PostgreSQL word for it.', 'SELECT title, price FROM products WHERE title ILIKE \'%denim%\'', 'ILIKE is LIKE that ignores capitals.', { hint: 'WHERE title ILIKE \'%...%\'' }),
      sql('Show order_id and the order date written like 05-10-2026: day, month, year.', 'SELECT order_id, to_char(order_date, \'DD-MM-YYYY\') FROM orders', 'to_char follows the pattern you give it.', { hint: 'The pattern is \'DD-MM-YYYY\'.' }),
      sql('How many days before 31 December 2026 did each user sign up? Show user_id and the days.', 'SELECT user_id, DATE \'2026-12-31\' - signup_date FROM users', 'One date minus another gives whole days.', { hint: 'DATE \'2026-12-31\' minus the column.' }),
      mc('SELECT name FROM users WHERE city = "Delhi"; gives an error in PostgreSQL. Why?', ['Double quotes mean a column name, and there is no column called Delhi', 'Text always has to be written in small letters', 'You can only compare numbers with an equals sign', 'The query needs GROUP BY city at the end'], 'Use single quotes for text. That is right in every type of SQL.'),
      mc('SELECT city, name, COUNT(*) FROM users GROUP BY city; runs in SQLite. What happens in PostgreSQL?', ['An error, because name is not in GROUP BY or inside a function', 'It gives the same rows, only in a different order', 'It shows every name of the city in one long cell', 'It leaves out the count and shows only city and name'], 'SQLite picks one name without telling you. PostgreSQL refuses, which saves you from a wrong answer.')] },
  { id: 'sql-my', type: 'mysql', t: 'MySQL\'s own ways', why: 'Four small things that work differently in MySQL. One of them gives a wrong answer with no error.',
    learn: ['**MySQL** runs behind many websites. Most of what you know works in it without a change. These are the parts that catch people out.',
      'To join pieces of text, use [[CONCAT]]. In other types you can write two lines, [[||]]. In MySQL those mean OR, so you get a 0 or a 1 and no error.', 'sql:SELECT CONCAT(title, \', ₹\', price) AS label\nFROM products;',
      'Dates have their own functions. [[DATE_FORMAT]] writes a date your way, and [[DATEDIFF]] counts the days from the second date to the first.', 'sql:SELECT order_id,\n  DATE_FORMAT(order_date, \'%d-%m-%Y\') AS day\nFROM orders;',
      'Capitals don\'t matter when you compare text. [[city = \'delhi\']] also finds Delhi. In SQLite and PostgreSQL it finds nothing.',
      'When a name is also an SQL word, such as order, put it in backticks: [[`order`]]. Other types use double quotes for this.'],
    do: [
      sql('Show each user in one column, written like "Aditi Sharma (reels)": the name, then the source in brackets.', 'SELECT CONCAT(name, \' (\', source, \')\') FROM users', 'CONCAT takes as many pieces as you like.', { hint: 'CONCAT(name, \' (\', source, \')\')' }),
      sql('Show order_id and the order date written like 05-10-2026: day, month, year.', 'SELECT order_id, DATE_FORMAT(order_date, \'%d-%m-%Y\') FROM orders', 'Each % letter stands for one part of the date.', { hint: '%d is the day, %m the month and %Y the year.' }),
      sql('How many days before 31 December 2026 did each user sign up? Show user_id and the days.', 'SELECT user_id, DATEDIFF(\'2026-12-31\', signup_date) FROM users', 'The later date goes first.', { hint: 'DATEDIFF(later date, earlier date)' }),
      mc('SELECT name || city FROM users; gives a column of zeros in MySQL. Why?', ['In MySQL, || means OR and does not join text', 'The names are too long to fit in one column', 'The two columns are stored in different tables', 'The query needs DISTINCT to show the text'], 'No error, only a wrong result. Use CONCAT.'),
      mc('There are users in "Delhi". What does WHERE city = \'delhi\' find in MySQL?', ['The users from Delhi, because capitals don\'t matter here', 'Nothing, because the capitals are different', 'An error, because delhi is not a column', 'Every user, because the condition is skipped'], 'SQLite and PostgreSQL would find nothing. Write it with the right capitals and it works everywhere.')] }
);
TRACKS[0].all.splice(TRACKS[0].all.indexOf('sql-7'), 0, 'sql-pg', 'sql-my');
