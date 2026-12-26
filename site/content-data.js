/* SQL, Sheets and Excel. The deeper SQL and Excel courses are in content-deep.js.
   In text: [[x]] is code, **x** is bold. A learn block starting "f:" is a formula, "sql:" is a query. */
const COURSES = [];
const mc = (q, opts, why, x) => ({ k: 'mc', q, opts, why, ...x });            // first option is the right one; the page shuffles them
const num = (q, a, why, x) => ({ k: 'num', q, a, why, ...x });
const sheet = (q, g, cell, sol, why, x) => ({ k: 'sheet', q, g, cell, sol, why, ...x });
const pivot = (q, g, want, why, x) => ({ k: 'pivot', q, g, want, why, ...x });
const sql = (q, sol, why, x) => ({ k: 'sql', q, sol, why, ...x });
const order = (q, steps, why, x) => ({ k: 'order', q, steps, why, ...x });


const G = {
  orders: [['Order', 'Category', 'City', 'Status', 'Sale'],
    ['R1', 'Jeans', 'Delhi', 'Delivered', 1200], ['R2', 'Jackets', 'Mumbai', 'Delivered', 1500], ['R3', 'T-shirts', 'Delhi', 'Delivered', 800],
    ['R4', 'Jeans', 'Pune', 'Returned', 1100], ['R5', 'T-shirts', 'Mumbai', 'Delivered', 900], ['R6', 'Jackets', 'Delhi', 'Delivered', 1400],
    ['R7', 'Jeans', 'Mumbai', 'Delivered', 1300], ['R8', 'T-shirts', 'Pune', 'Returned', 850], ['R9', 'Jeans', 'Delhi', 'Delivered', 1000]],
  drops: [['Drop', 'Items', 'Sold', 'Sales'], ['Week 1', 10, 8, 9200], ['Week 2', 12, 12, 13800], ['Week 3', 11, 9, 10350], ['Week 4', 12, 11, 12900]],
  channels: [['Channel', 'Spend', 'Visits', 'Orders'], ['Reels', 0, 1800, 36], ['Meta ads', 5000, 1250, 10], ['Referral', 600, 240, 12], ['Search', 1500, 600, 15]],
  price: [['Item', 'Bulk price', '', 'Order item', 'Qty'], ['Jeans', 300, '', 'Jackets', 20], ['Jackets', 520, '', 'Jeans', 50], ['T-shirts', 140, '', 'T-shirts', 80], ['Shirts', 210, '', 'Scarves', 30]],
  weeks: [['Week', 'Signups', 'Orders'], ['W1', 200, 20], ['W2', 250, 20], ['W3', 240, 24], ['W4', 300, 27]]
};

COURSES.push({
  id: 'sql', name: 'SQL', line: '#0b62c4', goal: 'Write your own queries against a real database.',
  lessons: [
    { t: 'SELECT and WHERE', why: 'Choose the columns you want, then keep only the rows you want.',
      learn: ['This practice database belongs to an invented second-hand clothing app. Its main tables are [[users]], [[products]] and [[orders]]. Open **Tables and columns** in any question to see what is in them.',
        'You know SELECT and FROM. [[WHERE]] comes next. It keeps only the rows that match.', 'sql:SELECT name, city\nFROM users\nWHERE city = \'Delhi\';',
        'Read it as: "Show the name and city, from users, but only the ones from Delhi."',
        'Words you compare with go in **single quotes**: [[\'Delhi\']]. Numbers don\'t: [[500]].',
        'You can compare with [[=]] equal, [[>]] more than, [[<]] less than, [[>=]] this or more, and [[<=]] this or less.',
        'Two conditions? [[AND]] means both must be true. [[OR]] means one is enough.', 'sql:SELECT title, price\nFROM products\nWHERE category = \'Jackets\'\n  AND price < 2000;',
        '[[IN]] matches any item in a list, so you don\'t have to repeat OR.', 'sql:SELECT name, city\nFROM users\nWHERE city IN (\'Delhi\', \'Pune\');',
        '[[LIKE]] finds a word inside a longer text. The [[%]] stands for "anything here". This finds every title with "jeans" in it:', 'sql:SELECT title\nFROM products\nWHERE title LIKE \'%jeans%\';',
        'For a range, use [[BETWEEN 500 AND 1000]]. It includes 500 and 1000 themselves.'],
      ex: { q: 'Orders worth ₹1,500 or more that were returned', s: ['Which table? [[orders]].', 'Which columns? The number of the order and what it cost: [[order_id]] and [[amount]].', 'Which rows? [[amount >= 1500]] and [[status = \'returned\']].', 'sql:SELECT order_id, amount\nFROM orders\nWHERE amount >= 1500\n  AND status = \'returned\';'] },
      do: [
        sql('Show the name and city of every user from Mumbai.', "SELECT name, city FROM users WHERE city='Mumbai'", 'Two columns, one condition.', { hint: "SELECT name, city FROM users WHERE ..." }),
        sql('Show order_id and amount for delivered orders above ₹2,000.', "SELECT order_id, amount FROM orders WHERE status='delivered' AND amount>2000", 'Both conditions must be true, so AND.', { hint: "The status column says 'delivered'. Join the two conditions with AND." }),
        sql('Show the title and price of every product with "jacket" in its title.', "SELECT title, price FROM products WHERE title LIKE '%jacket%'", 'The % signs match anything before and after.', { hint: "Use LIKE '%jacket%'." }),
        sql('The source column says how each user found the app. Show name and source for users who came from reels or referral.', "SELECT name, source FROM users WHERE source IN ('reels','referral')", 'IN is shorter than two conditions with OR.', { hint: "WHERE source IN ('...', '...')" })] },
    { t: 'Sort, limit, distinct', why: 'For questions like "what are the top five" and "how many different cities".',
      learn: ['[[ORDER BY]] sorts the rows. It goes from low to high, or from A to Z.', 'sql:SELECT title, price\nFROM products\nORDER BY price;',
        'Add [[DESC]], short for "descending", to go from high to low: [[ORDER BY price DESC]].',
        '[[LIMIT 5]] keeps only the first five rows. Sort first. Without sorting, you get any five.', 'sql:SELECT title, price\nFROM products\nORDER BY price DESC\nLIMIT 5;',
        '[[DISTINCT]] removes repeats. 240 users live in only five cities, so this gives five rows:', 'sql:SELECT DISTINCT city\nFROM users;',
        'The parts always go in the same order: SELECT, FROM, WHERE, ORDER BY, LIMIT. Leave out the ones you don\'t need.',
        '[[AS]] gives a column a new name in the result. Here a fee of 2% is worked out and called "fee":', 'sql:SELECT order_id, amount * 0.02 AS fee\nFROM orders;'],
      ex: { q: 'The three newest users', s: ['Sort by date, newest first, then cut.', 'sql:SELECT name, signup_date\nFROM users\nORDER BY signup_date DESC\nLIMIT 3;'] },
      do: [
        sql('Show the 5 most expensive products: title and price, highest first.', 'SELECT title, price FROM products ORDER BY price DESC LIMIT 5', 'Sort, then limit.', { ordered: 1 }),
        sql('List each different order status once.', 'SELECT DISTINCT status FROM orders', 'DISTINCT removes repeats.'),
        sql('Show title and price for products under ₹1,000, cheapest first.', 'SELECT title, price FROM products WHERE price<1000 ORDER BY price', 'WHERE comes before ORDER BY.', { ordered: 1 }),
        order('Put the parts of a query in writing order.', ['SELECT', 'FROM', 'WHERE', 'ORDER BY', 'LIMIT'], 'Learn this order once. Breaking it is a very common mistake.')] },
    { t: 'COUNT, SUM, GROUP BY', why: 'From long lists to answers: how many, how much, and for which group.',
      learn: ['So far you got rows back. Now you get totals. [[COUNT(*)]] counts the rows.', 'sql:SELECT COUNT(*)\nFROM orders;',
        '[[SUM(amount)]] adds up a column. [[AVG(amount)]] gives its average. These are called **functions**: a name, then what to work on in brackets.',
        '[[GROUP BY]] puts the rows into groups and gives one line for each. This counts the orders for each status:', 'sql:SELECT status, COUNT(*) AS orders\nFROM orders\nGROUP BY status;',
        'The rule: every column after SELECT is either in GROUP BY or inside a function. Otherwise the database doesn\'t know which value to show for the group.',
        'One person can order many times. [[COUNT(*)]] counts the orders. [[COUNT(DISTINCT user_id)]] counts the different people.',
        'So ask yourself first: am I counting orders or people? Mixing them up is one of the most common mistakes.',
        'GROUP BY goes after WHERE and before ORDER BY.'],
      ex: { q: 'Buyers and orders by status', s: ['One line for each status, so GROUP BY status.', 'Orders are rows. Buyers are distinct user ids.', 'sql:SELECT status,\n  COUNT(*) AS orders,\n  COUNT(DISTINCT user_id) AS buyers\nFROM orders\nGROUP BY status;'] },
      do: [
        sql('How many users are there in each city? Show city and the count.', 'SELECT city, COUNT(*) FROM users GROUP BY city', 'One line per city.'),
        sql('Total amount for each order status. Show status and total.', 'SELECT status, SUM(amount) FROM orders GROUP BY status', 'SUM with GROUP BY.'),
        sql('How many different users have placed at least one order? One number.', 'SELECT COUNT(DISTINCT user_id) FROM orders', 'People, not orders, so DISTINCT.', { hint: 'COUNT(DISTINCT ...)' }),
        sql('For each source, the number of users, biggest first. Show source and count. Break ties by source name.', 'SELECT source, COUNT(*) AS n FROM users GROUP BY source ORDER BY n DESC, source', 'You can sort by the name you gave with AS.', { ordered: 1 }),
        mc('SELECT city, name, COUNT(*) FROM users GROUP BY city. What is wrong?', ['name is neither grouped nor inside a function', 'COUNT(*) needs a column name', 'GROUP BY has to be written before FROM, not after it', 'Nothing is wrong'], 'Each city has many names, so the database cannot choose one. Some databases give an error. Others pick one name without telling you.')] },
    { t: 'HAVING and CASE', why: 'Keep only some groups, and make your own labels.',
      learn: ['[[WHERE]] chooses rows before they are grouped. [[HAVING]] chooses groups after they are counted.',
        'This keeps only the users with 2 or more orders:', 'sql:SELECT user_id, COUNT(*) AS orders\nFROM orders\nGROUP BY user_id\nHAVING COUNT(*) >= 2;',
        '[[CASE]] lets you write "if this, then that". It always closes with [[END]].', 'sql:SELECT title,\n  CASE WHEN price < 500 THEN \'cheap\'\n    ELSE \'normal\' END AS label\nFROM products;',
        'To count only some rows, give those rows a 1 and all others a 0. Then add them up. This counts the returned orders:', 'sql:SELECT SUM(CASE WHEN status = \'returned\'\n  THEN 1 ELSE 0 END) AS returned\nFROM orders;',
        'Divide that by all orders and multiply by 100, and you have the percent of orders returned. [[ROUND(x, 1)]] keeps 1 decimal.', 'sql:SELECT ROUND(100.0 * SUM(CASE WHEN status = \'returned\' THEN 1 ELSE 0 END)\n  / COUNT(*), 1) AS return_pct\nFROM orders;',
        'Write [[100.0]], not [[100]]. When both numbers are whole, some databases drop the decimals.'],
      ex: { q: 'Return rate by month', s: ['A date looks like 2026-10-05. Its first 7 characters are the month, and [[substr(order_date,1,7)]] cuts them out.', 'Group by the month, and use the same percent as before.', 'sql:SELECT substr(order_date,1,7) AS month,\n  ROUND(100.0 * SUM(CASE WHEN status=\'returned\' THEN 1 ELSE 0 END) / COUNT(*), 1) AS return_pct\nFROM orders\nGROUP BY month;'] },
      do: [
        sql('Which users have placed 3 or more orders? Show user_id and the count.', 'SELECT user_id, COUNT(*) FROM orders GROUP BY user_id HAVING COUNT(*)>=3', 'The condition is on the group, so HAVING.'),
        sql('Which cities have more than 5 users? Show city and count.', 'SELECT city, COUNT(*) FROM users GROUP BY city HAVING COUNT(*)>5', 'HAVING again.'),
        sql("Show title and a second column that says 'premium' if price is 1500 or more, otherwise 'regular'.", "SELECT title, CASE WHEN price>=1500 THEN 'premium' ELSE 'regular' END FROM products", 'CASE, WHEN, THEN, ELSE, END.'),
        sql('What percent of all orders were delivered? One number, rounded to 1 decimal.', "SELECT ROUND(100.0*SUM(CASE WHEN status='delivered' THEN 1 ELSE 0 END)/COUNT(*),1) FROM orders", 'Count the matches, divide by everything, use 100.0.', { hint: 'Copy the return rate pattern from the lesson.' })] },
    { t: 'JOIN', why: 'The name is in one table and the order in another. A join puts them side by side.',
      learn: ['The [[orders]] table has a [[user_id]] but no name. The name is in [[users]]. Both tables have user_id, so they can be matched.', 'pic:link',
        '[[JOIN]] adds the second table. [[ON]] says which columns must be the same.', 'sql:SELECT users.name, orders.amount\nFROM orders\nJOIN users ON users.user_id = orders.user_id;',
        '[[users.name]] means "the name column of users". Writing the table in front keeps things clear when two tables have a column with the same name.',
        'Most people give the tables short names, to type less. [[orders o]] means "call it o from here on".', 'sql:SELECT u.name, o.amount\nFROM orders o\nJOIN users u ON u.user_id = o.user_id;',
        'A plain JOIN keeps only rows that have a match in both tables. A user with no orders is not in the result.',
        'After the join you can use WHERE, GROUP BY and ORDER BY as before.'],
      ex: { q: 'Delivered sales by city', s: ['City is in users, amount is in orders. Join on user_id.', 'sql:SELECT u.city, SUM(o.amount) AS sales\nFROM orders o\nJOIN users u ON u.user_id = o.user_id\nWHERE o.status = \'delivered\'\nGROUP BY u.city\nORDER BY sales DESC;'] },
      do: [
        sql('Show order_id and the title of the product for every order.', 'SELECT o.order_id, p.title FROM orders o JOIN products p ON p.product_id=o.product_id', 'Match on product_id.'),
        sql('Total amount for each product category. Show category and total.', 'SELECT p.category, SUM(o.amount) FROM orders o JOIN products p ON p.product_id=o.product_id GROUP BY p.category', 'Join, then group.'),
        sql('Number of returned orders for each city. Show city and count.', "SELECT u.city, COUNT(*) FROM orders o JOIN users u ON u.user_id=o.user_id WHERE o.status='returned' GROUP BY u.city", 'Join, filter, group.'),
        sql('For each source, how many different users have ordered? Show source and count.', 'SELECT u.source, COUNT(DISTINCT o.user_id) FROM orders o JOIN users u ON u.user_id=o.user_id GROUP BY u.source', 'DISTINCT, because one user can order many times.')] },
    { t: 'LEFT JOIN and missing rows', why: '"Which users never bought?" is a favourite question.',
      learn: ['[[LEFT JOIN]] keeps every row from the first table, even with no match. The missing side is [[NULL]].', 'sql:SELECT u.name\nFROM users u\nLEFT JOIN orders o ON o.user_id = u.user_id\nWHERE o.order_id IS NULL;', 'That finds users with no orders.', 'Test with [[IS NULL]], never [[= NULL]].', '[[COUNT(o.order_id)]] ignores NULL, so it gives 0 for users with no orders. [[COUNT(*)]] would give 1.'],
      ex: { q: 'Signup to purchase conversion by source', s: ['Keep all users, so LEFT JOIN from users.', 'Buyers ÷ users in each source.', 'sql:SELECT u.source,\n  COUNT(DISTINCT u.user_id) AS users,\n  COUNT(DISTINCT o.user_id) AS buyers,\n  ROUND(100.0 * COUNT(DISTINCT o.user_id) / COUNT(DISTINCT u.user_id), 1) AS pct\nFROM users u\nLEFT JOIN orders o ON o.user_id = u.user_id\nGROUP BY u.source;', 'A plain JOIN would give 100% everywhere, because non-buyers vanish.'] },
      do: [
        sql('Show the names of users who have never ordered.', 'SELECT u.name FROM users u LEFT JOIN orders o ON o.user_id=u.user_id WHERE o.order_id IS NULL', 'Keep everyone, then keep the ones with nothing on the other side.'),
        sql('Show every user\'s name and number of orders, including zeros.', 'SELECT u.name, COUNT(o.order_id) FROM users u LEFT JOIN orders o ON o.user_id=u.user_id GROUP BY u.user_id, u.name', 'Count o.order_id, not *.', { hint: 'COUNT(*) gives 1 for people with no orders.' }),
        sql('Which products have never been ordered, or how many orders does each have? Show title and number of orders for all products.', 'SELECT p.title, COUNT(o.order_id) FROM products p LEFT JOIN orders o ON o.product_id=p.product_id GROUP BY p.product_id, p.title', 'Start from products so none are lost.'),
        mc('You want conversion by city and use JOIN from users to orders. What goes wrong?', ['Users who never ordered disappear, so conversion looks like 100%', 'The query fails', 'Orders are counted twice, so conversion looks half as big as it is', 'Cities are repeated'], 'This mistake is easy to make and easy to miss.')] },
    { t: 'Dates, steps and WITH', why: 'Weekly trends, funnels and retention all need this.',
      learn: ['Dates here are text like [[2026-10-05]], so [[>=]] and [[<=]] work.', 'Month: [[substr(order_date,1,7)]]. Days between: [[julianday(b) - julianday(a)]].', 'This site uses SQLite. In PostgreSQL it is [[date_trunc(\'month\', order_date)]] or [[to_char(order_date, \'YYYY-MM\')]], and you subtract dates directly. In MySQL it is [[DATEDIFF(b, a)]]. date_trunc, to_char and DATEDIFF also work here.', '[[WITH]] names a step so you can build on it:', 'sql:WITH firsts AS (\n  SELECT user_id, MIN(order_date) AS first_order\n  FROM orders\n  GROUP BY user_id\n)\nSELECT substr(first_order,1,7) AS month, COUNT(*) AS new_buyers\nFROM firsts\nGROUP BY month;'],
      ex: { q: 'How many users bought within 7 days of signing up?', s: ['Step 1: first order for each user, with WITH.', 'Step 2: join to users and compare dates.', 'sql:WITH firsts AS (\n  SELECT user_id, MIN(order_date) AS d FROM orders GROUP BY user_id\n)\nSELECT COUNT(*)\nFROM users u JOIN firsts f ON f.user_id = u.user_id\nWHERE julianday(f.d) - julianday(u.signup_date) <= 7;'] },
      do: [
        sql('Number of orders in each month. Show month (like 2026-09) and count.', 'SELECT substr(order_date,1,7) AS m, COUNT(*) FROM orders GROUP BY m', 'Cut the date to 7 characters and group.'),
        sql('Funnel: for each event_name, how many different users did it? Show event_name and users.', 'SELECT event_name, COUNT(DISTINCT user_id) FROM events GROUP BY event_name', 'One grouped query gives you the whole funnel.'),
        sql('How many users have 2 or more orders? One number.', 'WITH c AS (SELECT user_id, COUNT(*) AS n FROM orders GROUP BY user_id) SELECT COUNT(*) FROM c WHERE n>=2', 'Count per user first, then count the users.', { hint: 'WITH c AS (SELECT user_id, COUNT(*) AS n ...) SELECT COUNT(*) FROM c WHERE ...' }),
        sql('Average number of days from signup to first order, rounded to 1 decimal. One number.', 'WITH f AS (SELECT user_id, MIN(order_date) AS d FROM orders GROUP BY user_id) SELECT ROUND(AVG(julianday(f.d)-julianday(u.signup_date)),1) FROM f JOIN users u ON u.user_id=f.user_id', 'First order in a WITH step, then join and average.')] },
    { t: 'Ranking and three challenges', why: 'Window functions rank rows inside each group. One pattern covers most uses.',
      learn: ['A window function calculates over a group without collapsing the rows.', 'sql:SELECT user_id, order_date, amount,\n  ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY order_date) AS nth\nFROM orders;', '[[PARTITION BY]] restarts the count for each user. [[ORDER BY]] sets the order inside it.', 'To keep only the first, wrap it in WITH and add [[WHERE nth = 1]].', 'A calm way to work: restate the question, name the tables, say what one row of the answer is, write a small version, run it, then add to it.'],
      ex: { q: 'The most expensive product in each category', s: ['One group for each category, highest price first.', 'sql:WITH ranked AS (\n  SELECT category, title, price,\n    ROW_NUMBER() OVER (PARTITION BY category ORDER BY price DESC) AS r\n  FROM products\n)\nSELECT category, title, price FROM ranked WHERE r = 1;'] },
      do: [
        sql("Each user's first order: show user_id, order_id and amount. If a user has two on the same day, take the lower order_id.", 'WITH r AS (SELECT user_id, order_id, amount, ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY order_date, order_id) AS n FROM orders) SELECT user_id, order_id, amount FROM r WHERE n=1', 'Number each user\'s orders, keep number 1.'),
        sql('Challenge 1: the top 3 users by delivered amount. Show name and total, highest first. Break ties by name.', "SELECT u.name, SUM(o.amount) AS t FROM orders o JOIN users u ON u.user_id=o.user_id WHERE o.status='delivered' GROUP BY u.user_id,u.name ORDER BY t DESC, u.name LIMIT 3", 'Join, filter, group, sort, limit.', { ordered: 1 }),
        sql('Challenge 2: return rate by category, as a percent with 1 decimal. Show category and rate.', "SELECT p.category, ROUND(100.0*SUM(CASE WHEN o.status='returned' THEN 1 ELSE 0 END)/COUNT(*),1) FROM orders o JOIN products p ON p.product_id=o.product_id GROUP BY p.category", 'The CASE pattern after a join.'),
        sql('Challenge 3: names of users who viewed an item but never ordered.', "SELECT DISTINCT u.name FROM users u JOIN events e ON e.user_id=u.user_id AND e.event_name='view_item' LEFT JOIN orders o ON o.user_id=u.user_id WHERE o.order_id IS NULL", 'These are the people to bring back. Without DISTINCT, someone who viewed twice appears twice.', { hint: 'Join events for views, LEFT JOIN orders, keep the NULLs, and remove repeats.' })] }
  ]
});

COURSES.push({
  id: 'sheet', name: 'Sheets and Excel', line: '#149a4b', goal: 'Answer business questions in Google Sheets or Excel, with formulas you wrote yourself.',
  lessons: [
    { t: 'Cells and simple formulas', why: 'Point at cells, copy a formula down, and let the sheet do the rest.',
      learn: ['A cell is named by its column letter and its row number. [[B3]] is column B, row 3.',
        'Every formula starts with [[=]]. Use the names of cells and not the numbers in them, so the answer updates when the data changes.',
        '[[+]] adds, [[-]] takes away, [[*]] multiplies and [[/]] divides. What is in brackets happens first.', 'f:=(C3-C2)/C2',
        'You write a formula once and copy it to the rows below. In Sheets and Excel, select the cell and drag the small mark at its bottom right corner down.',
        'The cell names move along when you copy. [[=C2/B2]] in row 2 becomes [[=C3/B3]] in row 3.',
        'Some questions here say "it will be copied down". You write one formula, and the site copies it for you to check every row.',
        'Percents are often kept as decimals: 0.8 is 80%, and 0.05 is 5%. In a real sheet, the [[%]] button changes how it looks.'],
      ex: { q: 'This shop lists new items once a week. What part of each week\'s items was sold?', s: ['Items sold are in C, and all items are in B. So the answer is sold divided by items.', 'In E2 type [[=C2/B2]].', 'You see 0.8, which is 80%.', 'Copy it down. Row 3 becomes [[=C3/B3]] by itself.'] },
      do: [
        sheet('In F2, find the average sale per item sold in Week 1.', G.drops, 'F2', '=D2/C2', 'Sales divided by items sold.', { hint: 'Sales are in D, sold is in C.' }),
        sheet('In F2, find how many items were left unsold in Week 1. It will be copied down 3 rows.', G.drops, 'F2', '=B2-C2', 'All items minus sold items, and it moves down by itself.', { fill: 3 }),
        sheet('In F3, find the growth in Sales from Week 1 to Week 2, as a decimal.', G.drops, 'F3', '=(D3-D2)/D2', 'New minus old, divided by old. Brackets matter: without them only D2/D2 is divided.', { hint: 'Growth is (new - old) / old. New is D3, old is D2.' }),
        mc('Why is =D2/C2 better than =9200/8?', ['It updates when the data changes and can be copied down', 'It runs faster, which matters when a sheet has many rows', 'Sheets does not allow numbers in formulas', 'It rounds correctly'], 'Typed numbers go stale without telling you.')] },
    { t: 'SUM, AVERAGE, COUNT and $', why: 'Add up a whole column at once, and copy a formula without breaking it.',
      learn: ['Adding cells one by one gets slow. A **range** means many cells at once: the first cell, a colon, the last cell. [[D2:D5]] is D2, D3, D4 and D5.',
        'A **function** is a ready-made calculation: a name, then what to work on in brackets.', 'f:=SUM(D2:D5)',
        '[[SUM]] adds and [[AVERAGE]] gives the average. [[MAX]] finds the highest number and [[MIN]] the lowest.',
        '[[COUNT]] counts cells that hold numbers. [[COUNTA]] counts every cell that isn\'t empty, so use it for names and other text.',
        'When you copy a formula down, every cell name in it moves. Sometimes one must stay where it is. A [[$]] in front of the row number locks that row.', 'f:=D2/SUM(D$2:D$5)',
        'This gives each row\'s share of the total. Copied down, D2 becomes D3, but D$2:D$5 stays the same.',
        '[[$D$2]] locks the column and the row, so it never moves in any direction. In Sheets and Excel, press **F4** while typing a cell name to add the signs.'],
      ex: { q: 'What share of all sales came from each week?', s: ['[[=D2/SUM(D2:D5)]] works in the first row.', 'Copied down, it becomes [[=D3/SUM(D3:D6)]], which misses Week 1. The answer looks fine and is wrong.', 'Lock the rows: [[=D2/SUM(D$2:D$5)]].', 'Check: the shares must add to 100%.'] },
      do: [
        sheet('In F2, add up the Sales of all four weeks.', G.drops, 'F2', '=SUM(D2:D5)', 'SUM adds everything from D2 to D5.', { need: 'SUM' }),
        sheet('In F2, the average number of items sold per week.', G.drops, 'F2', '=AVERAGE(C2:C5)', 'AVERAGE over the Sold column.'),
        sheet('In G2, count how many orders are in the list, using the Order column.', G.orders, 'G2', '=COUNTA(A2:A10)', 'Order ids are text, so COUNT would return 0.', { hint: 'COUNT only sees numbers.' }),
        sheet('In F2, each week\'s share of total sales. It will be copied down 3 rows, so lock what must not move.', G.drops, 'F2', '=D2/SUM(D$2:D$5)', 'The $ keeps the total fixed while D2 moves.', { fill: 3, hint: 'Use D$2:D$5 for the total.' })] },
    { t: 'IF and COUNTIF', why: 'Count only the rows you care about, and let the sheet write labels for you.',
      learn: ['[[IF]] checks something and gives one answer if it is true and another if it is not. The three parts are separated by commas.', 'f:=IF(what to check, answer if true, answer if not)',
        'For example, [[=IF(E2>=1000,"High","Low")]] shows High when E2 is 1,000 or more. Words go in **double quotes**.',
        '[[COUNTIF]] counts the cells that match.', 'f:=COUNTIF(where to look, what to match)',
        'This counts the returned orders: [[=COUNTIF(D2:D10,"Returned")]].',
        'To count by size, put the sign inside the quotes: [[=COUNTIF(E2:E10,">=1000")]]. The sign [[>=]] means "this or more".',
        'For two or more conditions, use [[COUNTIFS]] and write them in pairs: where to look, what to match, where to look, what to match.', 'f:=COUNTIFS(C2:C10,"Delhi",D2:D10,"Returned")',
        'Divide one count by another to get a share, such as the share of orders that were returned.'],
      ex: { q: 'What share of the orders was returned?', s: ['Returned: [[=COUNTIF(D2:D10,"Returned")]] gives 2.', 'All orders: [[=COUNTA(A2:A10)]] gives 9.', 'Together: [[=COUNTIF(D2:D10,"Returned")/COUNTA(A2:A10)]] gives about 22%.'] },
      do: [
        sheet('In G2, count orders from Delhi.', G.orders, 'G2', '=COUNTIF(C2:C10,"Delhi")', 'One range, one condition.'),
        sheet('In G2, count orders of ₹1,100 or more.', G.orders, 'G2', '=COUNTIF(E2:E10,">=1100")', 'The comparison goes inside the quotes.'),
        sheet('In G2, count Jeans orders that were Delivered.', G.orders, 'G2', '=COUNTIFS(B2:B10,"Jeans",D2:D10,"Delivered")', 'COUNTIFS takes range and condition pairs.', { hint: 'Two conditions need COUNTIFS.' }),
        sheet('In G2, show "Big" if the Sale is ₹1,200 or more, otherwise "Small". It will be copied down.', G.orders, 'G2', '=IF(E2>=1200,"Big","Small")', 'What to check, answer if true, answer if not.', { fill: 8 }),
        sheet('In G2, the share of orders that came from Mumbai, as a decimal.', G.orders, 'G2', '=COUNTIF(C2:C10,"Mumbai")/COUNTA(C2:C10)', 'Matching rows divided by all rows.')] },
    { t: 'SUMIF and SUMIFS', why: 'Add up only the rows you want, such as the sales from one city.',
      learn: ['[[SUMIF]] adds only the rows that match.', 'f:=SUMIF(where to look, what to match, what to add)', 'Sales from Jeans: [[=SUMIF(B2:B10,"Jeans",E2:E10)]]. Read it as "look in Category, find Jeans, add Sale".', '[[SUMIFS]] takes several conditions, and the order flips. **What to add comes first**: [[=SUMIFS(E2:E10,B2:B10,"Jeans",C2:C10,"Delhi")]].', 'Point at a cell for the condition when you make a summary table: [[=SUMIF(B$2:B$10,G2,E$2:E$10)]].'],
      ex: { q: 'Delivered sales in Delhi?', s: ['Two conditions, so SUMIFS.', 'What to add: [[E2:E10]].', 'Condition 1: [[C2:C10,"Delhi"]]. Condition 2: [[D2:D10,"Delivered"]].', '[[=SUMIFS(E2:E10,C2:C10,"Delhi",D2:D10,"Delivered")]] gives 4,400.'] },
      do: [
        sheet('In G2, total Sale from Jeans.', G.orders, 'G2', '=SUMIF(B2:B10,"Jeans",E2:E10)', 'Look in B, match Jeans, add E.', { hint: '=SUMIF(where to look, what to match, what to add)' }),
        sheet('In G2, total Sale from orders that were Delivered.', G.orders, 'G2', '=SUMIF(D2:D10,"Delivered",E2:E10)', 'Same pattern, different column.'),
        sheet('In G2, total Sale from Jackets in Mumbai.', G.orders, 'G2', '=SUMIFS(E2:E10,B2:B10,"Jackets",C2:C10,"Mumbai")', 'With SUMIFS the column to add comes first.', { hint: 'SUMIFS starts with the range to add.' }),
        sheet('Column G lists categories. In H2, total Sale for the category in G2. It will be copied down 2 rows.', G.orders.map((r, i) => [...r, '', ['Category', 'Jeans', 'Jackets', 'T-shirts'][i] || '']), 'H2', '=SUMIF(B$2:B$10,G2,E$2:E$10)', 'G2 moves down. The data ranges stay locked.', { fill: 2, hint: 'Lock the row numbers of the ranges with $.' }),
        sheet('In G2, the share of total Sale that came from Delhi, as a decimal.', G.orders, 'G2', '=SUMIF(C2:C10,"Delhi",E2:E10)/SUM(E2:E10)', 'Part over whole.')] },
    { t: 'XLOOKUP', why: 'Find something in one list and bring back what belongs to it, such as the price of an item.',
      learn: ['f:=XLOOKUP(what to find, where to look, what to return)', 'Price for the item in D2: [[=XLOOKUP(D2,A$2:A$5,B$2:B$5)]].', 'A fourth value is used when nothing is found: [[=XLOOKUP(D2,A$2:A$5,B$2:B$5,0)]].', 'Older files use [[=VLOOKUP(D2,A$2:B$5,2,FALSE)]]. The 2 is the column to return, and FALSE means exact match. Never leave FALSE out.', 'In Excel, XLOOKUP needs Excel 2021 or Microsoft 365. In older versions use VLOOKUP, or INDEX with MATCH.', '[[#N/A]] means no match. Often it is a spelling difference or a stray space.'],
      ex: { q: 'A supplier asks for the total of an order for 20 Jackets.', s: ['Find the unit price: [[=XLOOKUP(D2,A$2:A$5,B$2:B$5)]] gives 520.', 'Multiply by quantity: [[=XLOOKUP(D2,A$2:A$5,B$2:B$5)*E2]] gives 10,400.', 'Copy down for the other lines.'] },
      do: [
        sheet('In F2, look up the Bulk price for the item in D2.', G.price, 'F2', '=XLOOKUP(D2,A2:A5,B2:B5)', 'Find D2 in column A, return from column B.'),
        sheet('In F2, the line total: bulk price × Qty. It will be copied down 2 rows.', G.price, 'F2', '=XLOOKUP(D2,A$2:A$5,B$2:B$5)*E2', 'Lock the price list, let D2 and E2 move.', { fill: 2 }),
        sheet('In F5, look up Scarves, which are not in the price list. Show "Ask for price" when there is no match.', G.price, 'F5', '=XLOOKUP(D5,A2:A5,B2:B5,"Ask for price")', 'The fourth value handles missing items.', { hint: 'After the third part, add a comma and "Ask for price".' }),
        mc('XLOOKUP gives #N/A for "Jeans " but works for "Jeans". Why?', ['There is a space at the end, so the text does not match', 'XLOOKUP is case sensitive, so the capital J has to be the same', 'Jeans is listed twice', 'The $ signs are missing'], 'Clean it with TRIM. Messy text is the most common cause.')] },
    { t: 'Pivot tables', why: 'The fastest way to answer "sales by city and category".',
      learn: ['A pivot table groups rows and summarises them, with no formulas.', 'In Google Sheets and in Excel: select the data, then Insert, then Pivot table.', '**Rows** is what you want one line for each of. **Columns** splits it sideways. **Values** is what to calculate, and **Summarise by** says how: SUM, COUNTA or AVERAGE.', 'Turn the question into those slots. "Average sale by city" is Rows: City, Values: Sale, AVERAGE.', 'Use COUNTA to count text such as order ids. Excel calls this Count.'],
      ex: { q: 'Total sales by category, split by status', s: ['One line for each category: Rows is Category.', 'Split sideways by status: Columns is Status.', 'Total sales: Values is Sale, by SUM.', 'Then say what it means: "Jeans sell the most, and one of the two returns was jeans."'] },
      do: [
        pivot('Build: total Sale for each City.', G.orders, { rows: 'City', cols: '', vals: 'Sale', by: 'SUM' }, 'One line per city, adding Sale.'),
        pivot('Build: number of orders for each Status.', G.orders, { rows: 'Status', cols: '', vals: 'Order', by: 'COUNTA' }, 'Order ids are text, so COUNTA.'),
        pivot('Build: average Sale for each Category.', G.orders, { rows: 'Category', cols: '', vals: 'Sale', by: 'AVERAGE' }, 'Only the summary changes.'),
        pivot('Build: total Sale for each Category, with one column per City.', G.orders, { rows: 'Category', cols: 'City', vals: 'Sale', by: 'SUM' }, 'City goes in Columns.')] }
  ]
});

