/* The two deeper data courses: Product SQL (after SQL) and Excel for analysis (after Sheets and Excel). */
const D = s => ({ d: Math.round(Date.parse(s) / 864e5) + 25569 });       // a date cell, stored as a day number like Sheets and Excel do
const T = (x) => ({ timer: x });
G.messy = [['Name', 'City', 'Price'], ['  aditi', 'delhi ', '₹1,200'], ['ROHAN', 'Mumbai', '₹900'], ['Meera ', 'DELHI', '₹1,500'], ['kabir', 'Delhi', '₹1,250'], ['Sana  ', 'mumbai', '₹800']];
G.ids = [['Order', 'Sale'], ['R1', 1200], ['R2', 900], ['R1', 1200], ['R3', 700], ['R2', 900], ['R4', 1500]];
G.dates = [['Order', 'Placed', 'Delivered', 'Sale', '', 'Month'], ['R1', D('2026-09-12'), D('2026-09-16'), 1200, '', D('2026-09-01')], ['R2', D('2026-09-25'), D('2026-10-02'), 900, '', D('2026-10-01')], ['R3', D('2026-10-04'), D('2026-10-08'), 1500, '', D('2026-11-01')], ['R4', D('2026-10-19'), '', 700, '', ''], ['R5', D('2026-10-31'), D('2026-11-05'), 1100, '', ''], ['R6', D('2026-11-01'), D('2026-11-04'), 950, '', ''], ['R7', D('2026-11-20'), '', 1300, '', '']];
G.rate = [['Item', '10+', '50+', '100+', '', 'Item', 'Tier'], ['Jeans', 320, 300, 280, '', 'Jackets', '50+'], ['Jackets', 560, 530, 500, '', 'T-shirts', '100+'], ['T-shirts', 150, 140, 125, '', 'Jeans', '10+'], ['Shirts', 220, 205, 190, '', '', '']];
G.qty = [['Order', 'Item', 'Qty'], ['B1', 'Jeans', 120], ['B2', 'Jackets', 50], ['B3', 'T-shirts', 35], ['B4', 'Shirts', 99], ['B5', 'Jeans', 100]];
G.funnel = [['Step', 'Users'], ['Signed up', 400], ['Viewed an item', 300], ['Added to cart', 90], ['Bought', 36]];
G.cohort = [['User', 'Joined', 'Source', 'Orders', '', 'Joined'], ['U1', 'Sep', 'Reels', 3, '', 'Sep'], ['U2', 'Sep', 'Ads', 0, '', 'Oct'], ['U3', 'Sep', 'Reels', 1, '', 'Nov'], ['U4', 'Sep', 'Referral', 2, '', ''], ['U5', 'Oct', 'Ads', 0, '', ''], ['U6', 'Oct', 'Reels', 1, '', ''], ['U7', 'Oct', 'Ads', 0, '', ''], ['U8', 'Oct', 'Referral', 4, '', ''], ['U9', 'Nov', 'Ads', 0, '', ''], ['U10', 'Nov', 'Reels', 1, '', ''], ['U11', 'Nov', 'Ads', 0, '', '']];
G.reach = [['Page', 'Visits', 'Orders'], ['Home', 1200, 24], ['Jeans', 640, 32], ['New drop', 0, 0], ['Jackets', 300, 9]];
G.home = [['Order', 'Date', 'Channel', 'Category', 'Status', 'Sale', 'Cost'],
  ['A1', '2026-10-03', 'Reels', 'Jeans', 'Delivered', 1200, 380], ['A2', '2026-10-05', 'Ads', 'Jackets', 'Returned', 1800, 600], ['A3', '2026-10-09', 'Referral', 'Jeans', 'Delivered', 1300, 390], ['A4', '2026-10-12', 'Reels', 'T-shirts', 'Delivered', 700, 200],
  ['A5', '2026-10-18', 'Ads', 'T-shirts', 'Returned', 650, 190], ['A6', '2026-10-22', 'Reels', 'Jackets', 'Delivered', 1900, 620], ['A7', '2026-11-02', 'Ads', 'Jeans', 'Delivered', 1250, 400], ['A8', '2026-11-06', 'Referral', 'Jackets', 'Delivered', 1700, 580],
  ['A9', '2026-11-09', 'Reels', 'Jeans', 'Returned', 1150, 370], ['A10', '2026-11-15', 'Ads', 'Jackets', 'Returned', 1750, 590], ['A11', '2026-11-20', 'Reels', 'T-shirts', 'Delivered', 750, 210], ['A12', '2026-11-27', 'Referral', 'T-shirts', 'Delivered', 800, 220]].map(r => r.map(x => /^2026-/.test(x) ? D(x) : x));
const homeWith = G.home.map((r, i) => [...r, '', ['Channel', 'Reels', 'Ads', 'Referral'][i] || '']);

const PSQL = {
  id: 'psql', name: 'SQL for products', line: '#e0322c', goal: 'Answer product questions in SQL: funnels, retention, growth and messy data.',
  lessons: [
    { t: 'Build a funnel', why: 'To see at which step people leave: they sign up, look, add to cart, buy.',
      learn: ['A shop wants to know where it loses people. So you count how many reach each step. The numbers get smaller, like in a funnel.',
 'The [[events]] table has one row each time someone does something. The column [[event_name]] says what: signup, view_item, add_to_cart or purchase.',
 'Count people and not events, because one person can view ten items. For one step, that is:', 'sql:SELECT COUNT(DISTINCT user_id) AS viewed\nFROM events\nWHERE event_name = \'view_item\';',
 'To see all steps side by side, move the condition into CASE. It gives the user_id for the right event and NULL for all others, and COUNT skips NULL.', 'sql:SELECT\n  COUNT(DISTINCT CASE WHEN event_name = \'signup\' THEN user_id END) AS signed_up,\n  COUNT(DISTINCT CASE WHEN event_name = \'view_item\' THEN user_id END) AS viewed\nFROM events;',
 'Divide one step by the step before it to see what part of the people went on. This is called the **conversion rate**. Multiply by [[100.0]] first to keep the decimals.',
 'This simple funnel doesn\'t check the order of the steps or the time between them. When you share it, say so.'],
      ex: { q: 'Of people who added to cart, what share bought?', s: ['Two distinct counts, then divide.', 'sql:SELECT ROUND(100.0\n  * COUNT(DISTINCT CASE WHEN event_name = \'purchase\' THEN user_id END)\n  / COUNT(DISTINCT CASE WHEN event_name = \'add_to_cart\' THEN user_id END), 1) AS pct\nFROM events;', 'Check it: some people may buy with no cart event. If so, the number is not a true step rate. Say that when you share it.'] },
      do: [
        sql('In one row: how many different users signed up, viewed an item, added to cart, and purchased? Four columns, in that order.', "SELECT COUNT(DISTINCT CASE WHEN event_name='signup' THEN user_id END), COUNT(DISTINCT CASE WHEN event_name='view_item' THEN user_id END), COUNT(DISTINCT CASE WHEN event_name='add_to_cart' THEN user_id END), COUNT(DISTINCT CASE WHEN event_name='purchase' THEN user_id END) FROM events", 'One CASE for each step.', { hint: "COUNT(DISTINCT CASE WHEN event_name = 'signup' THEN user_id END), and so on." }),
        sql('What percent of users who viewed an item also added one to the cart? Count distinct users for each event, and round to 1 decimal.', "SELECT ROUND(100.0*COUNT(DISTINCT CASE WHEN event_name='add_to_cart' THEN user_id END)/COUNT(DISTINCT CASE WHEN event_name='view_item' THEN user_id END),1) FROM events", 'Cart users over view users.'),
        sql('For each source: number of users who signed up, and number who purchased. Show source, signups, buyers.', "SELECT u.source, COUNT(DISTINCT u.user_id), COUNT(DISTINCT CASE WHEN e.event_name='purchase' THEN u.user_id END) FROM users u JOIN events e ON e.user_id=u.user_id GROUP BY u.source", 'Join users to events, then use the same trick for each source.', { hint: 'Join users to events and group by source.' }),
        mc('Your funnel shows more buyers than people who added to cart. Most likely reason?', ['Some purchases skip the cart, or the cart event is not always recorded', 'SQL cannot count two events in the same query', 'COUNT DISTINCT is counting the same buyer more than once', 'The purchase step has to be listed before the cart step'], 'Tracking gaps and shortcuts are common. Find out before you present the number.')] },
    { t: 'Retention and repeat buyers', why: 'To find out if people come back. A shop that only gets new buyers has to pay for each one.',
      learn: ['Say you want to know how many buyers order again within 30 days. "Do people come back?" is called **retention**.',
 'Everyone needs a starting point. Here it is the date of their first order. Save it with WITH.', 'sql:WITH firsts AS (\n  SELECT user_id, MIN(order_date) AS first_order\n  FROM orders\n  GROUP BY user_id\n)\nSELECT * FROM firsts;',
 'Then join the orders table again and look for a later order, at most 30 days after the first.', 'sql:WITH firsts AS (\n  SELECT user_id, MIN(order_date) AS first_order\n  FROM orders GROUP BY user_id\n)\nSELECT COUNT(DISTINCT o.user_id) AS came_back\nFROM firsts f\nJOIN orders o ON o.user_id = f.user_id\n  AND o.order_date > f.first_order\n  AND julianday(o.order_date) - julianday(f.first_order) <= 30;',
 'People who started in the same month are called a **cohort**. Comparing cohorts shows if newer users come back more or less than older ones.',
 'You want everyone in the total, also those who never came back. So use LEFT JOIN, and put the 30-day condition after ON. In WHERE, it would remove the people without a second order.'],
      ex: { q: 'Percent of buyers who order again within 30 days', s: ['Cohort: everyone with a first order. Came back: a later order within 30 days.', 'LEFT JOIN keeps the ones who did not return.', 'sql:WITH firsts AS (\n  SELECT user_id, MIN(order_date) AS d FROM orders GROUP BY user_id\n)\nSELECT ROUND(100.0 * COUNT(DISTINCT o.user_id) / COUNT(DISTINCT f.user_id), 1) AS pct\nFROM firsts f\nLEFT JOIN orders o ON o.user_id = f.user_id\n  AND o.order_date > f.d\n  AND julianday(o.order_date) - julianday(f.d) <= 30;', 'Watch out: people whose first order was last week have not had 30 days yet. Leave them out, or say so.'] },
      do: [
        sql('Group users by signup month. Show the month (like 2026-09) and the number of users.', 'SELECT substr(signup_date,1,7) AS m, COUNT(*) FROM users GROUP BY m', 'These are your cohorts and their sizes.'),
        sql('For each signup month: number of users, and number who ever ordered. Show month, users, buyers.', 'SELECT substr(u.signup_date,1,7) AS m, COUNT(DISTINCT u.user_id), COUNT(DISTINCT o.user_id) FROM users u LEFT JOIN orders o ON o.user_id=u.user_id GROUP BY m', 'LEFT JOIN keeps the users who never bought.'),
        sql('For each signup month, the percent of users who ordered within 14 days of signup, rounded to 1 decimal. Show month and percent.', 'SELECT substr(u.signup_date,1,7) AS m, ROUND(100.0*COUNT(DISTINCT o.user_id)/COUNT(DISTINCT u.user_id),1) FROM users u LEFT JOIN orders o ON o.user_id=u.user_id AND julianday(o.order_date)-julianday(u.signup_date)<=14 GROUP BY m', 'The 14-day rule goes in ON, so other users stay in the total.', { hint: 'LEFT JOIN orders ON the user_id AND the 14-day condition.' }),
        sql('How many buyers placed a second order within 30 days after the date of their first? One number.', 'WITH f AS (SELECT user_id, MIN(order_date) AS d FROM orders GROUP BY user_id) SELECT COUNT(DISTINCT o.user_id) FROM f JOIN orders o ON o.user_id=f.user_id AND o.order_date>f.d AND julianday(o.order_date)-julianday(f.d)<=30', 'First order in WITH, then join back to orders.'),
        mc('You move the 14-day condition from ON to WHERE in a LEFT JOIN. What happens?', ['Users with no order in 14 days vanish, so the rate looks close to 100%', 'Nothing changes, because ON and WHERE mean the same in every join', 'The query runs faster and gives exactly the same result', 'Each user is counted twice, so the rate is cut in half'], 'WHERE runs after the join and drops the NULL rows.')] },
    { t: 'Growth with LAG and running totals', why: 'To say how much each month grew compared to the month before.',
      learn: ['Growth compares two rows: this month and the month before. Until now, each row only knew its own values.',
 'First make one row for each month, and save it with WITH.', 'sql:WITH m AS (\n  SELECT substr(order_date,1,7) AS month, SUM(amount) AS sales\n  FROM orders\n  GROUP BY month\n)\nSELECT * FROM m;',
 '[[LAG(sales)]] brings the value from the row before. [[OVER (ORDER BY month)]] tells it which row comes before which.', 'sql:WITH m AS (\n  SELECT substr(order_date,1,7) AS month, SUM(amount) AS sales\n  FROM orders\n  GROUP BY month\n)\nSELECT month, sales,\n  LAG(sales) OVER (ORDER BY month) AS previous\nFROM m;',
 'Growth is the difference divided by the previous month: [[(sales - previous) / previous]]. The first month has no month before it, so it shows NULL.',
 'A **running total** adds up as it goes: month 1, then months 1 and 2, and so on. Use SUM with OVER: [[SUM(sales) OVER (ORDER BY month)]].',
 'Always group first, then use LAG or SUM OVER on the grouped rows. Doing both at once is where most people get stuck.'],
      ex: { q: 'Running total of new users by month', s: ['Group users by signup month, then add up as you go.', 'sql:WITH m AS (\n  SELECT substr(signup_date,1,7) AS month, COUNT(*) AS new_users\n  FROM users GROUP BY month\n)\nSELECT month, new_users,\n  SUM(new_users) OVER (ORDER BY month) AS total_so_far\nFROM m;'] },
      do: [
        sql('Show each month, its total order amount, and the total for the month before. Three columns.', 'WITH m AS (SELECT substr(order_date,1,7) AS month, SUM(amount) AS s FROM orders GROUP BY month) SELECT month, s, LAG(s) OVER (ORDER BY month) FROM m', 'Group first, LAG second.'),
        sql('Show each month and its percent growth in total amount over the month before, rounded to 1 decimal. The first month is NULL.', 'WITH m AS (SELECT substr(order_date,1,7) AS month, SUM(amount) AS s FROM orders GROUP BY month), p AS (SELECT month, s, LAG(s) OVER (ORDER BY month) AS q FROM m) SELECT month, ROUND(100.0*(s-q)/q,1) FROM p', 'A second WITH step makes it easy to read.', { hint: 'Name the LAG column in a second WITH step, then do the maths.' }),
        sql('Show each month, its number of orders, and the running total of orders.', 'WITH m AS (SELECT substr(order_date,1,7) AS month, COUNT(*) AS n FROM orders GROUP BY month) SELECT month, n, SUM(n) OVER (ORDER BY month) FROM m', 'SUM with OVER keeps every row.'),
        sql('For each order: order_id, user_id, and the date of the same user\'s previous order. Sort inside each user by order_date, then order_id.', 'SELECT order_id, user_id, LAG(order_date) OVER (PARTITION BY user_id ORDER BY order_date, order_id) FROM orders', 'PARTITION BY restarts for each user.'),
        mc('The last month in your chart is down 60%. What do you check first?', ['Whether that month is complete, since the data may stop halfway', 'Whether to use a different colour for that month in the chart', 'Whether LAG should be replaced by a self join for accuracy', 'Whether the marketing team should be told to spend more'], 'A part month always looks like a crash.')] },
    { t: 'NULLs, duplicates and wrong totals', why: 'Real tables have gaps and repeats. This is how they lead to wrong numbers, and how to stop that.',
      learn: ['Start with gaps. You know that [[NULL]] means "nothing here". SUM and AVG simply skip it. That matters: an average rating is only the average of people who gave one.',
 'Sometimes you want to show a 0 for a gap. [[COALESCE(x, 0)]] gives x, or 0 when x is NULL.', 'sql:SELECT order_id, COALESCE(rating, 0) AS rating\nFROM orders;',
 'Dividing by zero is not possible. [[NULLIF(x, 0)]] turns a 0 into NULL, so the result is empty and not an error.',
 'Next, repeats. To find them, group by what should appear only once, and keep the groups with more than one row.', 'sql:SELECT user_id, event_name, COUNT(*) AS times\nFROM events\nGROUP BY user_id, event_name\nHAVING COUNT(*) > 1;',
 'The most dangerous repeats come from a join. A user has 1 order and 5 events. Join the two tables by user_id, and that one order appears 5 times.',
 'Now SUM(amount) is five times too big, and you get no error. This is called **fan-out**.',
 'To stay safe, count the rows before and after a join. If the number grows, group one of the tables first, with WITH.'],
      ex: { q: 'Sales for every city, showing 0 where nobody ordered', s: ['LEFT JOIN keeps all users. SUM of nothing is NULL, so wrap it.', 'sql:SELECT u.city, COALESCE(SUM(o.amount), 0) AS sales\nFROM users u\nLEFT JOIN orders o ON o.user_id = u.user_id\nGROUP BY u.city;'] },
      do: [
        sql('Show every user\'s name and total amount ordered, with 0 for users who never ordered.', 'SELECT u.name, COALESCE(SUM(o.amount),0) FROM users u LEFT JOIN orders o ON o.user_id=u.user_id GROUP BY u.user_id,u.name', 'LEFT JOIN plus COALESCE.'),
        sql('Which users have more than one view_item event? Show user_id and how many.', "SELECT user_id, COUNT(*) FROM events WHERE event_name='view_item' GROUP BY user_id HAVING COUNT(*)>1", 'Filter, group, HAVING.'),
        sql('For each user who has ordered: user_id, total amount, and number of events. Avoid fan-out by grouping each table first.', 'WITH o AS (SELECT user_id, SUM(amount) AS s FROM orders GROUP BY user_id), e AS (SELECT user_id, COUNT(*) AS n FROM events GROUP BY user_id) SELECT o.user_id, o.s, e.n FROM o JOIN e ON e.user_id=o.user_id', 'One row per user on each side, so nothing repeats.', { hint: 'Two WITH steps, one for orders and one for events, then join them.' }),
        mc('SELECT SUM(o.amount) FROM orders o JOIN events e ON e.user_id = o.user_id. Total sales look five times too high. Why?', ['Each order is repeated once for every event of that user', 'SUM counts returned and cancelled orders five times over', 'The join should be a LEFT JOIN, which never repeats rows', 'The amount column is stored as text and is added wrongly'], 'This is fan-out. Group before joining.'),
        mc('AVG(rating) where half of the ratings are NULL. What do you get?', ['The average of only the ratings that exist', 'Half of the true average, because NULL counts as zero', 'NULL, because one missing value spoils the result', 'An error, until you replace NULL with a number'], 'Mention it when you share the number, because the people who rate may not be typical.')] },
    { t: 'Queries inside queries', why: 'For questions like "which products cost more than average" and "who did this but never that".',
      learn: ['Say you want the products that cost more than the average product. First you need the average, then you compare each price with it.',
 'You can put a small query in brackets, right where a number would go. The database runs the inner one first.', 'sql:SELECT title, price\nFROM products\nWHERE price > (SELECT AVG(price) FROM products);',
 'The inner query can also give a list, for use with [[IN]]. This finds the users who have ordered:', 'sql:SELECT name\nFROM users\nWHERE user_id IN (SELECT user_id FROM orders);',
 '[[EXISTS]] asks "is there at least one row like this?" For each user, it looks for a returned order. The [[1]] is only a placeholder, because EXISTS checks for rows and not for values.', 'sql:SELECT u.name\nFROM users u\nWHERE EXISTS (\n  SELECT 1 FROM orders o\n  WHERE o.user_id = u.user_id AND o.status = \'returned\'\n);',
 '[[NOT EXISTS]] asks the opposite, so it finds people who never did something. Prefer it to [[NOT IN]], which gives no rows at all if the list has a NULL in it.',
 'To find people who did **both** of two things, keep the rows for those two things, group by user, and keep the groups where [[COUNT(DISTINCT ...) = 2]].'],
      ex: { q: 'Each category\'s share of total sales', s: ['The total is a single value, so put it in brackets.', 'sql:SELECT p.category,\n  ROUND(100.0 * SUM(o.amount) / (SELECT SUM(amount) FROM orders), 1) AS share\nFROM orders o\nJOIN products p ON p.product_id = o.product_id\nGROUP BY p.category;', 'Check: the shares add to about 100.'] },
      do: [
        sql('Show title and price of products that cost more than the average product.', 'SELECT title, price FROM products WHERE price>(SELECT AVG(price) FROM products)', 'The inner query returns one number.'),
        sql('Names of users who viewed an item but never added one to the cart.', "SELECT u.name FROM users u WHERE EXISTS (SELECT 1 FROM events e WHERE e.user_id=u.user_id AND e.event_name='view_item') AND NOT EXISTS (SELECT 1 FROM events e WHERE e.user_id=u.user_id AND e.event_name='add_to_cart')", 'EXISTS for did, NOT EXISTS for did not.', { hint: 'One EXISTS and one NOT EXISTS, both on events.' }),
        sql('user_id of users who have ordered from both Jackets and T-shirts.', "SELECT o.user_id FROM orders o JOIN products p ON p.product_id=o.product_id WHERE p.category IN ('Jackets','T-shirts') GROUP BY o.user_id HAVING COUNT(DISTINCT p.category)=2", 'Filter to the two, then require both.'),
        sql('Each order status and its share of all orders, as a percent with 1 decimal.', 'SELECT status, ROUND(100.0*COUNT(*)/(SELECT COUNT(*) FROM orders),1) FROM orders GROUP BY status', 'The total comes from a query in brackets.')] },
    { t: 'From business question to query', why: 'People don\'t ask in table names. This is how to get from their words to your query.',
      learn: ['A colleague asks: "Which source brings our best customers?" There is no table or column in that sentence. Before you type, answer four small questions.',
 '**1. What is one row of the answer?** A source, a month, a user?',
 '**2. What do I count or add?** People or orders? All orders, or only the delivered ones?',
 '**3. Which tables do I need**, and which column connects them?',
 '**4. What is unclear?** Say what you will assume: "I will count only delivered orders. Is that fine?"',
 'Then build it in small steps. Write the smallest query that runs. Add the join, then the grouping, then the sorting. Run it after each step.',
 'The questions below have no hints about tables, on purpose.'],
      ex: { q: '"Which source brings our best customers?"', s: ['Best is unclear. Choose: delivered revenue for each signed-up user.', 'One row is a source. Tables: users and orders. Keep users with no orders, so LEFT JOIN.', 'sql:SELECT u.source,\n  ROUND(1.0 * COALESCE(SUM(o.amount), 0) / COUNT(DISTINCT u.user_id)) AS per_user\nFROM users u\nLEFT JOIN orders o ON o.user_id = u.user_id AND o.status = \'delivered\'\nGROUP BY u.source\nORDER BY per_user DESC;', 'When you share it, add a warning: with a few dozen users in each source, one big buyer can change the order.'] },
      do: [
        sql('"What is our average order value for each source?" Use all orders. Show source and the average, rounded to a whole number.', 'SELECT u.source, ROUND(AVG(o.amount)) FROM orders o JOIN users u ON u.user_id=o.user_id GROUP BY u.source', 'Per order, not per user.'),
        sql('"Which category sold best each month?" Use total amount from all orders. Show month and category. Break ties by category name.', "WITH s AS (SELECT substr(o.order_date,1,7) AS m, p.category AS c, SUM(o.amount) AS t FROM orders o JOIN products p ON p.product_id=o.product_id GROUP BY m,c), r AS (SELECT m, c, ROW_NUMBER() OVER (PARTITION BY m ORDER BY t DESC, c) AS k FROM s) SELECT m, c FROM r WHERE k=1", 'Group, rank inside each month, keep number 1.', { hint: 'Two WITH steps: totals by month and category, then ROW_NUMBER.' }),
        sql('"Who has gone quiet?" Users whose latest order was before 2026-10-15. Show name and latest order date.', "SELECT u.name, MAX(o.order_date) AS d FROM users u JOIN orders o ON o.user_id=u.user_id GROUP BY u.user_id,u.name HAVING MAX(o.order_date)<'2026-10-15'", 'Latest is MAX, and the filter is on the group.'),
        sql('"How long until people come back?" Average days between a user\'s first and second order, rounded to 1 decimal. One number. Order each user\'s orders by date, then order_id.', 'WITH r AS (SELECT user_id, order_date, ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY order_date, order_id) AS n FROM orders) SELECT ROUND(AVG(julianday(b.order_date)-julianday(a.order_date)),1) FROM r a JOIN r b ON b.user_id=a.user_id AND a.n=1 AND b.n=2', 'Number the orders, then join number 1 to number 2.', { hint: 'ROW_NUMBER in a WITH step, then join it to itself.' })] },
    { t: 'Four questions on time', why: 'You know everything you need. Now practise doing it without looking back.',
      learn: ['This is the last SQL lesson. There is nothing new in it. The four questions get harder, and each shows a time to aim for. If you take longer, nothing happens.',
 'Say each question in your own words before you type.',
 'Run something small early. A short query that works is better than a long one that fails.',
 'If you are stuck for a few minutes, write the steps in plain words first. Then turn each step into SQL.',
 'Before you check, look at your result. Is it the number of rows you expected?'],
      ex: { q: 'Which city had the highest delivered sales?', s: ['One row of the answer is a city. The city is in users, the amount is in orders, so I need a join.', 'I run only the join first, to see that it works.', 'sql:SELECT u.city, o.amount\nFROM orders o\nJOIN users u ON u.user_id = o.user_id\nWHERE o.status = \'delivered\';', 'Now I group and sort.', 'sql:SELECT u.city, SUM(o.amount) AS sales\nFROM orders o\nJOIN users u ON u.user_id = o.user_id\nWHERE o.status = \'delivered\'\nGROUP BY u.city\nORDER BY sales DESC;', 'I get five rows. There are five cities, so nothing is missing.'] },
      do: [
        sql('Question 1. Delivered revenue for each city, highest first. Show city and revenue.', "SELECT u.city, SUM(o.amount) AS r FROM orders o JOIN users u ON u.user_id=o.user_id WHERE o.status='delivered' GROUP BY u.city ORDER BY r DESC", 'A warm-up: join, filter, group, sort.', { ...T(5), ordered: true }),
        sql('Question 2. Percent of buyers who have ordered more than once, rounded to 1 decimal. One number.', 'WITH c AS (SELECT user_id, COUNT(*) AS n FROM orders GROUP BY user_id) SELECT ROUND(100.0*SUM(CASE WHEN n>1 THEN 1 ELSE 0 END)/COUNT(*),1) FROM c', 'Count per user first, then take the share.', T(7)),
        sql('Question 3. For each category: orders, return rate as a percent with 1 decimal, and only categories with 5 or more orders.', "SELECT p.category, COUNT(*), ROUND(100.0*SUM(CASE WHEN o.status='returned' THEN 1 ELSE 0 END)/COUNT(*),1) FROM orders o JOIN products p ON p.product_id=o.product_id GROUP BY p.category HAVING COUNT(*)>=5", 'HAVING removes the categories that are too small to judge.', T(8)),
        sql('Question 4. The top 2 products by number of orders in each category. Show category, title and orders. Break ties by title.', 'WITH s AS (SELECT p.category AS c, p.title AS t, COUNT(*) AS n FROM orders o JOIN products p ON p.product_id=o.product_id GROUP BY p.product_id, p.category, p.title), r AS (SELECT c, t, n, ROW_NUMBER() OVER (PARTITION BY c ORDER BY n DESC, t) AS k FROM s) SELECT c, t, n FROM r WHERE k<=2', 'Group, rank within category, keep 1 and 2.', T(10))] }
  ]
};

const XL = {
  id: 'xl', name: 'Excel for analysis', line: '#8a7400', goal: 'Take a messy file, clean it, analyse it and explain it.',
  lessons: [
    { t: 'Excel and Sheets side by side', why: 'Some teams use Excel, others use Sheets. This is what to watch when you switch.',
      learn: ['Nearly every formula you have learned is the same in both. These are the differences that matter.',
 'Google Sheets has some functions that Excel doesn\'t, such as [[COUNTUNIQUE]] and [[QUERY]]. A file that uses them breaks in Excel.',
 'Older versions of Excel don\'t have the newer functions, such as XLOOKUP. They came with Excel 2021 and Microsoft 365.',
 'One new function: [[UNIQUE]] lists every value once. Put COUNTA around it, and you know how many different values there are. This works in both.', 'f:=COUNTA(UNIQUE(C2:C10))',
 'A **filter** hides the rows you don\'t want to see. In Excel press Ctrl+Shift+L. In Sheets, open Data, then Create a filter.',
 'Some keys save a lot of time in both. **Ctrl+arrow** jumps to the end of the data. **Ctrl+Shift+arrow** selects everything up to there. On a Mac, use Cmd in place of Ctrl.',
 'In Excel, select a list and press **Ctrl+T** to turn it into a "table". Formulas then use names, such as [[=SUM(Orders[Sale])]], and new rows are included by themselves.'],
      ex: { q: 'How many different cities do we sell to?', g: G.orders, s: ['In Sheets: [[=COUNTUNIQUE(C2:C10)]].', 'That fails in Excel. This works in both: [[=COUNTA(UNIQUE(C2:C10))]], which gives 3.', 'If you share files with people on Excel, use the version that works in both.'] },
      do: [
        sheet('In G2, count how many different categories were sold. Use a formula that works in Excel too.', G.orders, 'G2', '=COUNTA(UNIQUE(B2:B10))', 'UNIQUE lists each value once, COUNTA counts them.'),
        mc('You send a file with =QUERY(...) to a manager who opens it in Excel. What happens?', ['It breaks, because QUERY exists only in Google Sheets', 'It works, because both programs share all their formulas', 'It works if the manager presses F4 after opening it', 'It becomes a pivot table with the same numbers'], 'Use a pivot table or SUMIFS if the file will leave Sheets.'),
        mc('You are typing =D2/D6 in Excel and want to lock D6. Fastest way?', ['Press F4 while the cursor is on D6', 'Copy D6 into every row first', 'Put D6 inside quotation marks', 'Change the format of D6 to a locked cell'], 'F4 cycles through $D$6, D$6, $D6 and D6. On some laptops it is Fn+F4.'),
        sheet('In G2, the order id with the largest Sale.', G.orders, 'G2', '=XLOOKUP(MAX(E2:E10),E2:E10,A2:A10)', 'Find the maximum, look for it in E, return from A.', { hint: 'Put MAX inside XLOOKUP as the value to find.' })] },
    { t: 'Clean messy data', why: 'Files from real people have extra spaces, mixed capitals and repeats. Clean them first, or your totals are wrong.',
      learn: ['In a real file, "Delhi", "delhi " and "DELHI" may all mean the same city. A formula that looks for one can miss the others.',
 'Look before you calculate. Sort each column and read the first and last rows. Odd values gather there.',
 '[[TRIM]] removes extra spaces. [[PROPER]] makes the first letter of each word a capital. [[LOWER]] and [[UPPER]] make all letters small or capital.', 'f:=TRIM(A2)',
 'You can put one function inside another. The inner one runs first. This removes the spaces, then fixes the capitals:', 'f:=PROPER(TRIM(A2))',
 '[[SUBSTITUTE(text, old, new)]] swaps one piece of text for another. To remove something, swap it for nothing, written [[""]].',
 'A number with a ₹ typed in front is text, and SUM skips it. [[VALUE]] turns text into a real number.',
 'In COUNTIF and SUMIF, a star means "anything here". [["delhi*"]] matches "delhi " with a space too. Capitals don\'t matter to them.',
 'To mark repeats, count how often a value has appeared so far. The range [[A$2:A2]] starts at row 2 and grows as you copy it down.', 'f:=COUNTIF(A$2:A2,A2)',
 'Never change the original file. Clean in new columns, and note what you removed.'],
      ex: { q: 'Turn "₹1,200" into a number', g: G.messy, s: ['Remove the symbol: [[=SUBSTITUTE(C2,"₹","")]] gives the text 1,200.', 'Turn it into a number: [[=VALUE(SUBSTITUTE(C2,"₹",""))]].', 'Now SUM works. Before, it gave 0, because it was adding text.'] },
      do: [
        sheet('In D2, the clean name: no extra spaces, first letter capital. It will be copied down 4 rows.', G.messy, 'D2', '=PROPER(TRIM(A2))', 'TRIM inside, PROPER outside. The other order works too.', { fill: 4 }),
        sheet('In D2, the Price as a real number. It will be copied down 4 rows.', G.messy, 'D2', '=VALUE(SUBSTITUTE(C2,"₹",""))', 'Take out the symbol, then convert.', { fill: 4, hint: '=VALUE(SUBSTITUTE(cell, what to remove, ""))' }),
        sheet('In E2, count the rows from Delhi, even with stray spaces and capitals.', G.messy, 'E2', '=COUNTIF(B2:B6,"delhi*")', 'Capitals don\'t matter to COUNTIF, and the star allows the extra space.', { hint: 'Use a star after delhi.' }),
        sheet('In C2, show "Repeat" if this order id has already appeared above, otherwise "First". It will be copied down 5 rows.', G.ids, 'C2', '=IF(COUNTIF(A$2:A2,A2)>1,"Repeat","First")', 'The range starts at a fixed row and grows.', { fill: 5, hint: 'COUNTIF over A$2:A2 counts how often it has appeared so far.' }),
        mc('The file has 14 rows that appear twice. What do you do?', ['Find out if they are true copies, remove them in a new sheet, and note how many', 'Delete them at once and send the total without mentioning it', 'Keep them all, since the company must have had a reason', 'Divide every total by two, so the copies cancel out'], 'Two equal rows can be two real orders. Check the id.')] },
    { t: 'Dates and months', why: 'To answer "how much each month" and "how many days did it take".',
      learn: ['Say you want the days between an order and its delivery. Sheets and Excel store every date as a number, counting the days. So you can simply subtract.', 'f:=C2-B2',
 'To group by month, you need the month of a date. [[TEXT(B2,"yyyy-mm")]] turns 5 October 2026 into 2026-10. With the year first, months sort in the right order.',
 'For the total of one month, use SUMIFS with two conditions: on or after the first day, and before the first day of the next month.',
 '[[DATE(2026,10,1)]] makes a date. The [[&]] joins the sign in quotes to it.', 'f:=SUMIFS(D2:D8, B2:B8, ">="&DATE(2026,10,1), B2:B8, "<"&DATE(2026,11,1))',
 'If a cell already holds the first day of the month, [[EOMONTH(F2,0)]] gives the last day of that same month. The 0 means "this month".',
 'Two warnings. A date typed as text can\'t be subtracted. And 03/04 can mean 3 April or March 4, depending on the country.'],
      ex: { q: 'Monthly sales table', g: G.dates, s: ['Column F has the first day of each month.', 'In G2: [[=SUMIFS(D$2:D$8,B$2:B$8,">="&F2,B$2:B$8,"<="&EOMONTH(F2,0))]].', 'Copy down. The data ranges are locked, and F2 moves.', 'Check that the months add up to the total. If not, a date is missing or is text.'] },
      do: [
        sheet('In G2, the number of days from Placed to Delivered for R1.', G.dates, 'G2', '=C2-B2', 'Dates are numbers, so subtract.'),
        sheet('In G2, show the days from Placed to Delivered, or "Open" if it is not delivered yet. It will be copied down 6 rows.', G.dates, 'G2', '=IF(C2="","Open",C2-B2)', 'Test for an empty cell first.', { fill: 6, hint: '=IF(C2="", ... , ...)' }),
        sheet('In G2, the month each order was placed, written like 2026-09. It will be copied down 6 rows.', G.dates, 'G2', '=TEXT(B2,"yyyy-mm")', 'Year first, so it sorts in the right order.', { fill: 6 }),
        sheet('In G2, total Sale for orders placed in October 2026.', G.dates, 'G2', '=SUMIFS(D2:D8,B2:B8,">="&DATE(2026,10,1),B2:B8,"<"&DATE(2026,11,1))', 'Two conditions on the same column.', { hint: 'Join the sign to the date with &, like ">="&DATE(2026,10,1).' }),
        sheet('In G2, total Sale for the month in F2. It will be copied down 2 rows.', G.dates, 'G2', '=SUMIFS(D$2:D$8,B$2:B$8,">="&F2,B$2:B$8,"<="&EOMONTH(F2,0))', 'One formula builds the whole monthly table.', { fill: 2, hint: 'Use ">="&F2 and "<="&EOMONTH(F2,0), and lock the ranges.' })] },
    { t: 'Two-way lookups and tiers', why: 'To read a price list with rows and columns, and to sort numbers into levels.',
      learn: ['A price list often has items down the side and quantities across the top. To find a price, you need the right row and the right column.',
 '[[MATCH]] tells you at which place something is in a list. The 0 means "only an exact match".', 'f:=MATCH("Jackets",A2:A5,0)',
 '[[INDEX]] does the other half. You give it a table, a row number and a column number, and it gives you what is there.', 'f:=INDEX(B2:D5,2,2)',
 'Put them together: one MATCH finds the row, another finds the column. This works in every version of Excel, so you will see it often.',
 'Now levels, also called **tiers**, such as "100 or more", "50 or more" and the rest. Put one IF inside another, and start with the largest number.', 'f:=IF(C2>=100,"100+",IF(C2>=50,"50+","10+"))',
 '[[IFS]] does the same and is easier to read. The [[TRUE]] at the end means "everything else".', 'f:=IFS(C2>=100,"100+",C2>=50,"50+",TRUE,"10+")'],
      ex: { q: 'Bulk price of Jackets in the 50+ tier', g: G.rate, s: ['Row: [[=MATCH("Jackets",A2:A5,0)]] gives 2.', 'Column: [[=MATCH("50+",B1:D1,0)]] gives 2.', '[[=INDEX(B2:D5,2,2)]] gives 530.', 'In one formula, with cells: [[=INDEX(B2:D5,MATCH(F2,A2:A5,0),MATCH(G2,B1:D1,0))]].'] },
      do: [
        sheet('In H2, the position of the item in F2 within the list in column A.', G.rate, 'H2', '=MATCH(F2,A2:A5,0)', '0 means exact match.'),
        sheet('In H2, the price for the item in F2 and the tier in G2. It will be copied down 2 rows.', G.rate, 'H2', '=INDEX(B$2:D$5,MATCH(F2,A$2:A$5,0),MATCH(G2,B$1:D$1,0))', 'One MATCH for the row and one for the column.', { fill: 2, hint: 'Lock every row number that belongs to the price table.' }),
        sheet('In D2, the tier for each quantity: "100+", "50+" or "10+". It will be copied down 4 rows.', G.qty, 'D2', '=IF(C2>=100,"100+",IF(C2>=50,"50+","10+"))', 'Start from the largest limit.', { fill: 4 }),
        mc('=IF(C2>=10,"10+",IF(C2>=50,"50+","100+")) gives "10+" for 120 pieces. Why?', ['The first test is already true, so it stops there', 'IF can compare only two numbers in one formula', 'The quantity 120 is stored as text in the sheet', 'The answers need to be written without a plus sign'], 'Order matters. Largest limit first.')] },
    { t: 'Funnels and cohorts in a sheet', why: 'To see where people drop out, and if newer users are better or worse than older ones.',
      learn: ['A **funnel** counts how many people reach each step: 400 signed up, 300 viewed an item, 90 added to cart, 36 bought.',
 'Two questions follow. What part of the people went on from the step before? Divide by the row above: [[=B3/B2]].',
 'And what part of everyone got this far? Divide by the first row, and lock it: [[=B3/B$2]].',
 'A **cohort** is a group of people who started at the same time, such as everyone who joined in September. Comparing them shows if things get better over time.',
 'For each joining month, count the people who ordered and divide by everyone who joined in that month.', 'f:=COUNTIFS(joined, month, orders, ">0") / COUNTIF(joined, month)',
 'Dividing by zero gives an error. [[IFERROR(x, 0)]] shows 0 in its place. Use it only when you know why the error is there, or it hides real mistakes.',
 'Colour helps too. In the Format menu of Sheets, or on the Home tab in Excel, **Conditional formatting** can make high numbers darker.'],
      ex: { q: 'Which joining month brings the best buyers?', g: G.cohort, s: ['In G2: [[=COUNTIFS(B$2:B$12,F2,D$2:D$12,">0")/COUNTIF(B$2:B$12,F2)]].', 'September 75%, October 50%, November 33%.', 'Before you say it is getting worse: later months have had less time to buy, and they have more people from Ads. Check both.'] },
      do: [
        sheet('In C3, the rate from the step above to this one. It will be copied down 2 rows.', G.funnel, 'C3', '=B3/B2', 'Nothing is locked, so both references move.', { fill: 2 }),
        sheet('In C2, each step as a share of everyone who signed up. It will be copied down 3 rows.', G.funnel, 'C2', '=B2/B$2', 'Lock the first row.', { fill: 3 }),
        sheet('In G2, the share of users from the month in F2 who ordered at least once. It will be copied down 2 rows.', G.cohort, 'G2', '=COUNTIFS(B$2:B$12,F2,D$2:D$12,">0")/COUNTIF(B$2:B$12,F2)', 'Buyers in the cohort over everyone in the cohort.', { fill: 2 }),
        sheet('In D2, orders per visit, showing 0 when a page had no visits. It will be copied down 3 rows.', G.reach, 'D2', '=IFERROR(C2/B2,0)', 'IFERROR catches the divide by zero.', { fill: 3 }),
        pivot('Build: number of users for each Source, with one column per joining month.', G.cohort.map(r => r.slice(0, 4)), { rows: 'Source', cols: 'Joined', vals: 'User', by: 'COUNTA' }, 'This shows the mix of sources changing by month.')] },
    { t: 'FILTER, charts and a clear page', why: 'To show other people what you found, so that they understand it at once.',
      learn: ['[[FILTER]] shows only the rows that match, and updates by itself when the data changes.', 'f:=FILTER(E2:E10,C2:C10="Delhi")',
 'It can go inside another function. This adds up the Delhi sales: [[=SUM(FILTER(E2:E10,C2:C10="Delhi"))]].',
 'For two conditions, put each in brackets and multiply them. A row stays only if both are true.', 'f:=FILTER(E2:E10,(C2:C10="Delhi")*(D2:D10="Delivered"))',
 'Now show it. **Choose the chart by the question.** Something changes over time: a line. You compare groups: bars, sorted by size. Pies are hard to read with more than a few slices.',
 '**Write what you found as the title.** "Ads bring most of our returns" says more than "Returns by channel".',
 'Put the finding at the top of the page, then 3 or 4 important numbers, then one or two charts. Notes about the data go at the end.'],
      ex: { q: 'Turn a weak chart into a strong one', s: ['Weak: a pie of 9 cities called "Sales".', 'Question behind it: where should we send stock first?', 'Strong: sorted bars, top 5 cities and "Other", titled "Delhi and Mumbai bring two thirds of sales".', 'Write the period and number of orders below it, so that nobody has to ask.'] },
      do: [
        sheet('In G2, total Sale for Delivered orders in Delhi. Try it with FILTER.', G.orders, 'G2', '=SUM(FILTER(E2:E10,(C2:C10="Delhi")*(D2:D10="Delivered")))', 'SUMIFS gives the same number. FILTER is useful when you also want to see the rows.', { hint: '=SUM(FILTER(E2:E10, (condition 1)*(condition 2)))' }),
        mc('You want to show weekly orders over six months. Best chart?', ['A line, with the date along the bottom', 'A pie, with one slice for each of the 26 weeks', 'A table with all 26 numbers in small text', 'A 3D column chart, with a colour for each week'], 'Time goes on a line.'),
        mc('Best title for a chart in a report?', ['Three of four orders from Ads were returned', 'Returns by channel, October and November 2026', 'An analysis of our channel performance data', 'Chart 1: Channel, status and number of orders'], 'The title tells the reader what to see. Put the period in small text below.')] },
    { t: 'Mini project', why: 'Everything together: one file, one question, and an answer that someone can use.',
      learn: ['This is the last lesson, and there is nothing new in it. You get a small file and a question, as you would at work.',
 'Read the question twice. Answer that one first. Extra findings come after it.',
 'Look at the data before you calculate. How many rows are there? Is something missing or strange?',
 'Keep the raw data as it is. Do your work on a second sheet, and write the answer on a third.',
 'Check every important number in a second way. A pivot table and a formula should agree.',
 'Write down what you assumed, and what you would look at if you had more data.'],
      ex: { q: 'The brief', g: G.home, s: ['"Here are 12 orders from a clothing shop. Where should we spend next month: Reels, Ads or Referral?"', 'What matters: delivered sales, returns and cost for each channel.', 'Assumption to state: a returned order brings no sales, and the item can be sold again.', 'You also don\'t know the ad spend. Say so, because it could only make Ads look worse.'] },
      do: [
        sheet('In J2, the return rate for the channel in I2. It will be copied down 2 rows.', homeWith, 'J2', '=COUNTIFS(C$2:C$13,I2,E$2:E$13,"Returned")/COUNTIF(C$2:C$13,I2)', 'Returned orders over all orders, for each channel.', { fill: 2 }),
        sheet('In J2, delivered sales minus the cost of delivered items for the channel in I2. It will be copied down 2 rows.', homeWith, 'J2', '=SUMIFS(F$2:F$13,C$2:C$13,I2,E$2:E$13,"Delivered")-SUMIFS(G$2:G$13,C$2:C$13,I2,E$2:E$13,"Delivered")', 'Two SUMIFS, one minus the other.', { fill: 2, hint: 'SUMIFS on Sale minus SUMIFS on Cost, with the same two conditions.' }),
        pivot('Check your work with a pivot: number of orders for each Channel, with one column per Status.', G.home, { rows: 'Channel', cols: 'Status', vals: 'Order', by: 'COUNTA' }, 'Ads: 3 of 4 returned. Reels: 1 of 5. Referral: 0 of 3.')] }
  ]
};

/* More SQL and spreadsheet lessons. */
G.skus = [['SKU', 'Buyer', 'City'], ['JN-32-BLK', 'Riya Sharma', 'Delhi'], ['JK-40-BRN', 'Kabir Khan', 'Pune'], ['TS-38-WHT', 'Meera Das', 'Mumbai'], ['SH-42-RED', 'Arjun Nair', 'Delhi']];
G.kpi = [['Week', 'Spend', 'Signups', 'Buyers', 'Sales', 'Target buyers'], ['W1', 6000, 240, 20, 24000, 25], ['W2', 6500, 260, 26, 30500, 25], ['W3', 9000, 390, 24, 27000, 30], ['W4', 9500, 400, 38, 45600, 30]];
PSQL.lessons.push(
  { id: 'psql-8', t: 'Active users and stickiness', why: 'To answer "how many people really use the app?", per day, week and month.',
      learn: ['Many people sign up and never return. So teams count **active** users: different people who did something in a period.',
 'You will hear three short names. **DAU** is daily active users, **WAU** weekly and **MAU** monthly.',
 'First decide what active means. Opening the app says little. Viewing an item or buying says more. Here, everything except signing up counts. [[<>]] means "is not".', 'sql:SELECT event_date, COUNT(DISTINCT user_id) AS dau\nFROM events\nWHERE event_name <> \'signup\'\nGROUP BY event_date;',
 'You can\'t add up 30 daily numbers to get the month. Someone who came on 10 days would count 10 times. Count the different people over the whole month.',
 '**Stickiness** is the average daily number divided by the monthly number. 20% means that a typical user comes on about 6 days in a month.',
 'A day when nobody was active has no row at all, so an average over the rows leaves it out. When you share an average, say which days you used.'],
    ex: { q: 'Weekly active users', s: ['[[date_trunc(\'week\', event_date)]] gives the Monday of the week a date is in. Group by it and count people.', 'sql:SELECT date_trunc(\'week\', event_date) AS week,\n  COUNT(DISTINCT user_id) AS wau\nFROM events\nWHERE event_name <> \'signup\'\nGROUP BY week;', 'date_trunc belongs to PostgreSQL, and it works on this site too. The free app from the introduction doesn\'t know it.'] },
    do: [
      sql('Monthly active users: for each month (like 2026-09), how many different users did anything except sign up?', "SELECT substr(event_date,1,7) AS m, COUNT(DISTINCT user_id) FROM events WHERE event_name<>'signup' GROUP BY m", 'Distinct people over the whole month.'),
      sql('Daily active users for October 2026, not counting signups. Show the date and the number.', "SELECT event_date, COUNT(DISTINCT user_id) FROM events WHERE event_name<>'signup' AND event_date BETWEEN '2026-10-01' AND '2026-10-31' GROUP BY event_date", 'BETWEEN includes both ends.'),
      sql('Average daily active users (DAU) in October 2026, not counting signups, over the days that had activity. Round to 1 decimal.', "WITH d AS (SELECT event_date, COUNT(DISTINCT user_id) AS n FROM events WHERE event_name<>'signup' AND event_date BETWEEN '2026-10-01' AND '2026-10-31' GROUP BY event_date) SELECT ROUND(AVG(n),1) FROM d", 'Count per day first, then average.', { hint: 'Put the daily count in a WITH step.' }),
      mc('A teammate adds up 30 daily numbers and calls the sum MAU, the monthly number. What is wrong?', ['Anyone active on several days is counted several times', 'Daily numbers never include people who have bought something', 'It should be the average of the daily numbers, not the sum', 'Nothing, as long as every day of the month is included'], 'MAU counts each person once.')] },
  { id: 'psql-9', t: 'Reshape and combine results', why: 'To turn rows into columns for a report, put two lists together, or compare rows of one table.',
      learn: ['A report often needs one line for each user, with views and purchases next to each other. In the table they are below each other.',
 'Use one CASE inside SUM for every column you want. If you know pivot tables, this is one in SQL.', 'sql:SELECT user_id,\n  SUM(CASE WHEN event_name = \'view_item\' THEN 1 ELSE 0 END) AS views,\n  SUM(CASE WHEN event_name = \'purchase\' THEN 1 ELSE 0 END) AS purchases\nFROM events\nGROUP BY user_id;',
 'Next: put two lists below each other. [[UNION]] does that and removes repeats. [[UNION ALL]] keeps everything. Both lists need the same number of columns.', 'sql:SELECT city AS word FROM users\nUNION\nSELECT category FROM products;',
 'Last: compare rows within one table, such as two orders by the same user. Join the table to itself, and give each copy its own short name, such as a and b.', 'sql:SELECT a.user_id, a.order_id, b.order_id\nFROM orders a\nJOIN orders b ON b.user_id = a.user_id\n  AND a.order_id < b.order_id;',
 'The [[<]] makes sure that each pair appears once. Without it, you get 1 with 2, then 2 with 1, and every order paired with itself.'],
    ex: { q: 'Which two products do the same people buy?', s: ['Two copies of orders, same user, different product.', 'sql:SELECT a.product_id, b.product_id, COUNT(DISTINCT a.user_id) AS buyers\nFROM orders a\nJOIN orders b ON b.user_id = a.user_id\n  AND a.product_id < b.product_id\nGROUP BY a.product_id, b.product_id\nORDER BY buyers DESC\nLIMIT 5;', 'This is the start of "people also bought".'] },
    do: [
      sql('One row for each month, with the number of delivered, returned and cancelled orders in separate columns. Four columns in total.', "SELECT substr(order_date,1,7) AS m, SUM(CASE WHEN status='delivered' THEN 1 ELSE 0 END), SUM(CASE WHEN status='returned' THEN 1 ELSE 0 END), SUM(CASE WHEN status='cancelled' THEN 1 ELSE 0 END) FROM orders GROUP BY m", 'One CASE for each column.'),
      sql('One list of user_ids to call: anyone who returned an order, or gave a rating of 1 or 2. Each user once.', "SELECT user_id FROM orders WHERE status='returned' UNION SELECT user_id FROM orders WHERE rating<=2", 'UNION removes the repeats. One query with OR and DISTINCT also works.'),
      sql('Pairs of different products bought by the same user, where at least 3 users bought both. Show the smaller product_id, the larger one, and the number of users.', 'SELECT a.product_id, b.product_id, COUNT(DISTINCT a.user_id) FROM orders a JOIN orders b ON b.user_id=a.user_id AND a.product_id<b.product_id GROUP BY a.product_id, b.product_id HAVING COUNT(DISTINCT a.user_id)>=3', 'The < keeps each pair once.', { hint: 'Join orders to itself on user_id, with a.product_id < b.product_id.' }),
      mc('You stack September and October orders to add up revenue. UNION or UNION ALL?', ['UNION ALL, since UNION could drop two real orders that look the same', 'UNION, since removing repeats always makes a total more accurate', 'Either one, since they differ only in how fast they run', 'Neither, since only JOIN can bring two months together'], 'If you select only user and amount, two equal orders would become one.')] },
  { id: 'psql-10', t: 'Latest row, text and run order', why: 'To get each user\'s latest order, tidy up names, and understand some confusing errors.',
      learn: ['You know how to get the first order of each user. For the latest one, sort the other way, with DESC, and keep number 1 again.',
 'Two orders can have the same date. Add a second column to sort by, so the answer is always the same.', 'sql:WITH r AS (\n  SELECT *, ROW_NUMBER() OVER (\n    PARTITION BY user_id\n    ORDER BY order_date DESC, order_id DESC) AS n\n  FROM orders\n)\nSELECT user_id, order_id, status\nFROM r\nWHERE n = 1;',
 'Why not write [[WHERE ROW_NUMBER() ... = 1]] directly? Because you write SELECT first, but the database starts with FROM.',
 'This is the order in which it works: FROM and JOIN, WHERE, GROUP BY, HAVING, SELECT, ORDER BY, LIMIT. At WHERE, the row numbers don\'t exist yet. That is why you need WITH.',
 'Now text. [[UPPER(name)]] gives capitals and [[LOWER(name)]] small letters. [[TRIM(name)]] removes spaces at both ends. [[REPLACE(name, \'a\', \'b\')]] swaps a for b.',
 'Two lines, [[||]], join pieces of text. Put what goes between them in quotes.', 'sql:SELECT name || \' from \' || city AS label\nFROM users;'],
    ex: { q: 'First names only', s: ['[[instr(name, \' \')]] gives the position of the space. [[substr]] can then take everything before it.', 'sql:SELECT name,\n  substr(name, 1, instr(name, \' \') - 1) AS first_name\nFROM users;', 'In PostgreSQL, [[split_part(name, \' \', 1)]] is shorter.'] },
    do: [
      sql("Each buyer's latest order: user_id, order_id, status. Use the higher order_id if two are on the same day.", 'WITH r AS (SELECT user_id, order_id, status, ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY order_date DESC, order_id DESC) AS n FROM orders) SELECT user_id, order_id, status FROM r WHERE n=1', 'Newest first, keep number 1.'),
      sql('How many buyers had their latest order returned? One number.', "WITH r AS (SELECT user_id, status, ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY order_date DESC, order_id DESC) AS n FROM orders) SELECT COUNT(*) FROM r WHERE n=1 AND status='returned'", 'Find the latest first, then filter. The other way round answers a different question.', { hint: 'The status filter goes outside, next to n = 1.' }),
      order('In what order does the database run a query?', ['FROM and JOIN', 'WHERE', 'GROUP BY', 'HAVING', 'SELECT', 'ORDER BY', 'LIMIT'], 'You write SELECT first, but it runs fifth.'),
      sql('Show each user\'s name in capital letters and their city, joined as one column like "ADITI SHARMA, Delhi".', "SELECT UPPER(name)||', '||city FROM users", 'UPPER for capitals, || to join.')] },
  { id: 'psql-11', t: 'Read an A/B test in SQL', why: 'To find out if a change in the app really helped, or if it only looks that way.',
      learn: ['In an **A/B test**, some users see the old version and others see the new one, at the same time. Then you compare what they do.',
 'The practice app tested its item page. **A** is the old page. **B** shows measurements on each photo. The [[experiments]] table says which version, or [[variant]], each user saw.', 'sql:SELECT *\nFROM experiments\nLIMIT 5;',
 '**Check the split first.** Users were divided half and half, so the groups should be about the same size. If they are far apart, something went wrong, and you can\'t trust the result.',
 '**Then compare the rates.** Divide by everyone in the group, not only by the ones who bought.', 'f:buyers in the group ÷ all users in the group',
 'To keep everyone, use LEFT JOIN from experiments to orders. With a plain JOIN, the people who didn\'t buy disappear, and both groups show 100%.',
 '**Last, check that nothing else got worse**, such as returns. This check is called a **guardrail**.'],
    ex: { q: 'Did B get more people to add to cart?', s: ['Everyone in the test, and the ones with a cart event.', 'sql:SELECT x.variant,\n  COUNT(DISTINCT x.user_id) AS users,\n  COUNT(DISTINCT e.user_id) AS added\nFROM experiments x\nLEFT JOIN events e ON e.user_id = x.user_id\n  AND e.event_name = \'add_to_cart\'\nGROUP BY x.variant;', 'With about a hundred people in each group, a small gap can be luck. Say that before you recommend anything.'] },
    do: [
      sql('Check the split: how many users saw each variant? Show variant and users.', 'SELECT variant, COUNT(*) FROM experiments GROUP BY variant', 'Always the first query.'),
      sql('Conversion by variant: show variant, users, buyers, and buyers as a percent of users with 1 decimal. A buyer has at least one order of any status.', 'SELECT x.variant, COUNT(DISTINCT x.user_id), COUNT(DISTINCT o.user_id), ROUND(100.0*COUNT(DISTINCT o.user_id)/COUNT(DISTINCT x.user_id),1) FROM experiments x LEFT JOIN orders o ON o.user_id=x.user_id GROUP BY x.variant', 'LEFT JOIN, and DISTINCT on both sides.', { hint: 'LEFT JOIN orders, then COUNT(DISTINCT ...) for users and for buyers.' }),
      sql('Guardrail: for each variant, the percent of orders that were returned, with 1 decimal. Show variant and percent.', "SELECT x.variant, ROUND(100.0*SUM(CASE WHEN o.status='returned' THEN 1 ELSE 0 END)/COUNT(*),1) FROM experiments x JOIN orders o ON o.user_id=x.user_id GROUP BY x.variant", 'Here the base is orders, so a plain JOIN is right.'),
      mc('A 50/50 test ends with 5,200 users in A and 3,900 in B. What do you do?', ['Stop and find out why the split is uneven before reading the result', 'Compare the two conversion rates, since rates adjust for group size', 'Remove 1,300 users from A at random, then compare the groups', 'Choose A, because more people preferred to be in that group'], 'Something decided who was counted. That something may also change who buys.')] });
/* one more question at the end of an existing lesson, on missing values */
PSQL.lessons.find(l => l.t.startsWith('NULLs')).do.push(sql('For each status: number of orders, and number that have a rating. Show status, orders, rated.', 'SELECT status, COUNT(*), COUNT(rating) FROM orders GROUP BY status', 'COUNT(*) counts rows. COUNT(rating) skips the NULLs.'));

XL.lessons.push(
  { id: 'xl-8', t: 'Split and join text', why: 'To pull a size out of a product code, or a first name out of a full name.',
      learn: ['A product code like JN-32-BLK holds three things: the product, the size and the colour. You want the size in its own column.',
 '[[LEFT(A2,2)]] takes the first 2 characters. [[RIGHT(A2,3)]] takes the last 3.',
 '[[MID]] takes a piece from the middle: the text, where to start, how many characters.', 'f:=MID(A2,4,2)',
 'What if the length changes, as with first names? [[FIND(" ",B2)]] tells you at which character the space is. Take everything before it:', 'f:=LEFT(B2,FIND(" ",B2)-1)',
 'To join text, use [[&]]. What goes between the pieces is in quotes: [[=B2&", "&C2]]. For many cells, [[TEXTJOIN(", ",TRUE,A2:C2)]] does the same and skips the empty ones.',
 'For a one-time job you need no formula. In Sheets: Data, then Split text to columns. In Excel: Data, then Text to Columns.',
 'You can also stop mistakes before they happen. **Data validation**, in the Data menu, gives people a list to choose from, so nobody types "delhi " again.'],
    ex: { q: 'Get the size out of JN-32-BLK', g: G.skus, s: ['The size always starts at the 4th character and has 2.', '[[=MID(A2,4,2)]] gives 32, as text.', 'To do maths with it, wrap it: [[=VALUE(MID(A2,4,2))]].', 'If the first part changes length, use FIND to locate the dash.'] },
    do: [
      sheet('In D2, the first two letters of the SKU, which are the product code. It will be copied down 3 rows.', G.skus, 'D2', '=LEFT(A2,2)', 'LEFT takes from the start.', { fill: 3 }),
      sheet('In D2, the first name of the buyer. It will be copied down 3 rows.', G.skus, 'D2', '=LEFT(B2,FIND(" ",B2)-1)', 'Find the space, then cut one before it.', { fill: 3, hint: 'FIND(" ",B2) gives the position of the space.' }),
      sheet('In D2, the size from the SKU as a number. It will be copied down 3 rows.', G.skus, 'D2', '=VALUE(MID(A2,4,2))', 'MID gives text, VALUE makes it a number.', { fill: 3 }),
      sheet('In D2, a label like "Riya Sharma, Delhi". It will be copied down 3 rows.', G.skus, 'D2', '=B2&", "&C2', 'The & joins text. TEXTJOIN works too.', { fill: 3 }),
      mc('Five people fill in a sheet and spell "Returned" in six ways. Best fix?', ['Data validation with a list, so they choose from set values', 'A long nested IF that catches every spelling so far', 'Ask everyone to be careful, and check the sheet on Fridays', 'Conditional formatting that turns wrong spellings red'], 'Prevent it at entry. Then clean what is already there.')] },
  { id: 'xl-9', t: 'Build a KPI dashboard', why: 'One page that tells a team if the week went well.',
      learn: ['A **KPI** is a number that a team watches all the time, such as buyers per week. A **dashboard** shows a few of them on one page.',
 'It should answer one question: are we on track, and if not, where do we look?',
 'Use three sheets in one file: the raw data, your calculations, and the page that people see. Only the last one needs to look nice.',
 'A number alone says little. Show it next to the number before and the target.',
 'A colour can point out trouble. With **Conditional formatting**, a cell turns red when it is below the target. Use it for two or three columns, not for all.',
 'When you divide totals, add up first and divide after. The average of four weekly rates is usually not the same as the rate for the month.'],
    ex: { q: 'Which week was really the best?', g: G.kpi, s: ['Sales say W4. But spending rose too.', 'Cost per buyer: [[=B2/D2]] gives ₹300, ₹250, ₹375 and ₹250.', 'W2 and W4 are equally efficient, and W4 did it at a larger size. So W4.', 'W3 is the week to ask about: most new signups, but few of them bought.'] },
    do: [
      sheet('In G2, the cost per buyer for each week. It will be copied down 3 rows.', G.kpi, 'G2', '=B2/D2', 'Spend over buyers.', { fill: 3 }),
      sheet('In G3, the change in Sales from the week before, as a decimal. It will be copied down 2 rows.', G.kpi, 'G3', '=(E3-E2)/E2', 'New minus old, over old.', { fill: 2 }),
      sheet('In G2, show "On track" if Buyers reached the target, otherwise "Behind". It will be copied down 3 rows.', G.kpi, 'G2', '=IF(D2>=F2,"On track","Behind")', 'Reaching the target counts, so use >=.', { fill: 3 }),
      sheet('In G2, the overall cost per buyer for the whole period, in one cell.', G.kpi, 'G2', '=SUM(B2:B5)/SUM(D2:D5)', 'Total over total. The average of the four weekly numbers would be wrong.', { hint: 'Add up first, then divide.' })] });

COURSES.splice(COURSES.findIndex(c => c.id === 'sql') + 1, 0, PSQL);
COURSES.splice(COURSES.findIndex(c => c.id === 'sheet') + 1, 0, XL);

/* Four short courses. An intro can be skipped. Lesson ids never change, so saved progress survives when lessons move. */
const TRACKS = [
  { id: 'sql', name: 'SQL basics', goal: 'From what SQL is to ranking rows, on a real database.', intro: 'start-sql-1 start-sql-2 start-sql-3', ids: 'sql-1 sql-2 sql-3 sql-4 sql-5 sql-6 sql-dates sql-7 sql-8' },
  { id: 'psql', name: 'SQL for products', goal: 'Messy data, funnels, retention, active users and A/B tests.', ids: 'psql-4 psql-5 psql-10 psql-1 psql-2 psql-8 psql-3 psql-9 psql-11 psql-6 psql-7' },
  { id: 'sheet', name: 'Sheets and Excel basics', goal: 'Formulas, lookups and pivots that work in both.', intro: 'start-sheet-1 start-sheet-2 start-sheet-3 start-sheet-4', ids: 'sheet-1 sheet-2 sheet-3 xl-2 sheet-4 sheet-5 sheet-6 xl-1' },
  { id: 'xl', name: 'Spreadsheet analysis', goal: 'Dates, tiers, cohorts, dashboards and one full project.', ids: 'xl-8 xl-3 xl-4 xl-5 xl-6 xl-9 xl-7' }
].map(t => { const intro = t.intro ? t.intro.split(' ') : [], all = [...intro, ...t.ids.split(' ')]; return { ...t, intro, all, ids: all }; });
const ORDER = TRACKS.flatMap(t => t.ids);
