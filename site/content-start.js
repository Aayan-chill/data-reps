/* The introductions: for someone who has never opened a database or a spreadsheet.
   "pic:name" is a drawing from pics.js. A tap question asks the reader to find something in a picture, a grid or a table. */
const tap = (q, view, a, why, x) => ({ k: 'tap', q, ...view, a, why, ...x });
const USERS = [['user_id', 'name', 'city'], [1, 'Aditi Sharma', 'Bengaluru'], [2, 'Arjun Khan', 'Mumbai'], [3, 'Ishita Das', 'Delhi'], [4, 'Omar Reddy', 'Pune']];
const SHOP = [['Item', 'Price', 'Qty'], ['Notebook', 60, 3], ['Pen', 20, 5], ['Bag', 900, 1]];

COURSES.push({
  id: 'start', name: 'Start here',
  lessons: [
    { id: 'start-sql-1', min: 5, t: 'What SQL is', why: 'Start here if you have never used it. No code yet.',
      learn: ['Think of a shopping app. Your name, every item and every order you made are saved somewhere. That place is called a **database**.',
        'Inside, things are kept in **tables**. There is one table for users, one for products and one for orders.', 'pic:db',
        '**SQL** is the language you use to ask a database a question. Some people say "sequel", others say the letters. Both are fine.',
        'A question written in SQL is called a **query**. The answer comes back as a small table.', 'pic:flow',
        'People use SQL when the answer is hidden in the data. How many people joined this week? Which product is returned most? Who stopped buying?',
        'It isn\'t only for programmers. Product managers, analysts and marketers use it, so they don\'t have to wait for someone else to look things up.',
        'It reads almost like English. This query asks for the name of every user:', 'sql:SELECT name\nFROM users;',
        'You may have heard of Google Sheets and Excel too. All three work with tables, but they are good at different jobs.', 'pic:which'],
      do: [
        mc('What is a database?', ['The place where an app keeps its data, in tables', 'A program that draws charts from your numbers', 'A list of all the people who work on an app', 'The screen you see when you open an app'], 'Users, products and orders each get their own table inside it.'),
        mc('What is a query?', ['A question you ask the database, written in SQL', 'An error message that the database shows you', 'A table that holds the most important data', 'A copy of the database for practice'], 'You ask with a query, and the answer comes back as a table.'),
        mc('An app has 2 million orders in its database. You want last month\'s total. What do you use?', ['SQL, because the data is in a database and there is a lot of it', 'Google Sheets, after copying the orders in by hand', 'Excel, after typing in the orders from last month', 'A calculator, one order at a time'], 'SQL goes to the data where it already is. Copying 2 million rows is slow, and they won\'t all fit on one Excel sheet.'),
        mc('You and two friends are planning what a trip will cost. What fits best?', ['Google Sheets, so that all three of you can edit one small table', 'SQL, because money should always be in a database', 'An app with its own database, built for the trip', 'None of them can do this'], 'A small table that people fill in together is what a spreadsheet is for.')] },
    { id: 'start-sql-2', min: 5, t: 'Look around a database', why: 'What a table looks like, and the screen where people write SQL.',
      learn: ['This is the start of a table called **users**, from the practice app on this site.', 'pic:table',
        'A **column** goes from top to bottom and holds one kind of thing. Everything in the **city** column is a city.', 'pic:table:col',
        'A **row** goes from side to side and is one single thing. In this table, one row is one user.', 'pic:table:row',
        'Look at **user_id**. Every user gets a number that nobody else has. Two people can share a name, but never an id.', 'pic:table:id',
        'Ids also connect tables. An order doesn\'t repeat the buyer\'s name. It only keeps the buyer\'s **user_id**.', 'pic:link',
        'People write SQL in a **query editor**. At work it is often a page in the browser. Most of them have these four parts:', 'pic:editor',
        'On this site, the editor is the box under each question. **Run** shows what your query gives. **Check** tells you if it answers the question.',
        'You can\'t break anything here. The data is made up, and you only work on a practice copy.'],
      do: [
        tap('Tap the column that holds the names.', { tbl: USERS, by: 'col' }, 'name', 'The name column goes from top to bottom, one name for each user.', { hint: 'The name of each column is at the top.' }),
        tap('Tap the row that belongs to Ishita Das.', { tbl: USERS, by: 'row' }, '3', 'One row is everything the table knows about one user.', { hint: 'Find the name, then tap anywhere on that line.' }),
        mc('There is also a table called orders. What is one row in it?', ['One order', 'One user, with all of their orders', 'One day, with all of its orders', 'One product'], 'One row is one single thing. Always ask "what is one row here?" before you use a table.'),
        tap('Tap the part of this screen where you type a query.', { pic: 'editor' }, 'code', 'You type here, press Run, and the answer appears below.')] },
    { id: 'start-sql-3', min: 5, t: 'Your first query', why: 'Two words are enough to get an answer from a real database.',
      learn: ['[[SELECT]] says which columns you want. [[FROM]] says which table they are in.', 'sql:SELECT name, city\nFROM users;',
        'Read it aloud like this: "Show me the name and the city, from the users table."',
        'Put a comma between two column names, but not after the last one. Everyone gets this wrong at first.',
        'A star means "every column". It is an easy way to look at a table for the first time.', 'sql:SELECT *\nFROM users;',
        'SQL words are usually written in capitals, so that they stand out. Small letters work too. The [[;]] marks the end, and on this site you can leave it out.',
        'A spelling mistake gives you an error message. That is normal, and nothing breaks. Fix the word and run it again.',
        'Not sure what a table or column is called? Open **Tables and columns** above the box. Tap a name to add it to your query.'],
      do: [
        sql('This query is already written. Tap Run to see what it gives, then tap Check.', 'SELECT name, city FROM users', 'You just asked a real database a question. It has 240 users, and only the first 12 are shown here.', { start: 'SELECT name, city\nFROM users;', hint: 'The buttons are at the bottom of the screen.' }),
        sql('Now change it. Show the title and price of every product. The table is called products.', 'SELECT title, price FROM products', 'Same two words, different columns and a different table.', { start: 'SELECT name, city\nFROM users;', hint: 'Replace name and city with title and price. Replace users with products.' }),
        sql('Now write one yourself. Show every column of the orders table.', 'SELECT * FROM orders', 'The star saves you from typing seven column names.', { hint: 'SELECT, then a star, then FROM and the name of the table.' }),
        mc('This query gives an error: SELECT name, city, FROM users. Why?', ['There is a comma after the last column', 'The table should come before the columns', 'SQL can only show one column at a time', 'It is missing a star'], 'After a comma, the database expects one more column name.')] },

    { id: 'start-sheet-1', min: 3, t: 'What a spreadsheet is', why: 'Start here if you have never used Google Sheets or Excel.',
      learn: ['A **spreadsheet** is a page made of small boxes. You put words and numbers in the boxes, and it does the maths for you.', 'pic:grid',
        'Its best trick: when a number changes, every answer that uses it changes too. Try it. Change the price or the quantity and watch the total.', 'pic:play',
        'People use spreadsheets for budgets, price lists, order lists and weekly reports. If you would draw a table on paper, it fits in a spreadsheet.',
        '**Google Sheets** and **Excel** are the two you will meet most. Sheets is made by Google, and Excel by Microsoft. Nearly everything in this course works the same way in both.',
        'You will hear about SQL too. This is when to use which:', 'pic:which',
        'You don\'t need to install anything for this course. To try the real ones on a computer, type **sheets.new** in your browser for Google Sheets, or open Excel and choose **Blank workbook**.'],
      do: [
        mc('What does a spreadsheet do that a table on paper can\'t?', ['It works out the answers again when a number changes', 'It keeps words and numbers in rows and columns', 'It can hold a list of prices', 'It has a line for the names of the columns'], 'You set up the maths once. After that you only change the numbers.'),
        mc('Four people need to fill in the same small list at the same time. What is the easiest choice?', ['One Google Sheet that you share with all of them', 'Four Excel files, which you put together at the end', 'A database with a SQL query for each person', 'One paper list that goes from desk to desk'], 'Everyone opens the same link and sees changes at once. Excel can do this too, when the file is saved online.')] },
    { id: 'start-sheet-2', min: 4, t: 'Look around Google Sheets', why: 'The names of the parts, so that the next lessons make sense.',
      learn: ['Start with the grid. These three things are the same in Google Sheets and in Excel.', 'pic:sheets:cols,rows,cell',
        'A cell is named by its letter, then its number. The selected cell above is in column C and row 2, so it is **C2**.',
        'Now look at what is around the grid.', 'pic:sheets:menu,name,bar,tabs',
        'To fill a cell, click it, type, and press **Enter**. To change what is already there, double-click it.',
        'Words sit on the left of a cell and numbers on the right. If a number sits on the left, the sheet may think it is a word and leave it out of the maths.',
        'Google Sheets saves by itself, so there is no save button. **Share**, at the top right, lets other people open the same sheet.'],
      do: [
        tap('Tap cell B3.', { g: SHOP }, 'B3', 'Column B, row 3: the price of a pen.', { hint: 'Go down from the letter B, and across from the number 3.' }),
        tap('Tap the letter of the column that holds the prices.', { g: SHOP }, 'col:B', 'Tapping the letter selects the whole column.', { hint: 'Tap the grey letter at the top, not a cell.' }),
        tap('Tap the bar that shows what is inside the selected cell.', { pic: 'sheets' }, 'bar', 'This is the formula bar. You will look at it all the time.', { hint: 'It is just above the grid, next to the name of the cell.' })] },
    { id: 'start-sheet-3', min: 4, t: 'Look around Excel', why: 'The same grid with different buttons around it.',
      learn: ['The grid works just like in Google Sheets. These are the parts around it:', 'pic:excel:tabs,ribbon,name,bar,sheet,status',
        'The buttons at the top are called the **ribbon**. Click a word above them, such as **Home** or **Data**, and you get different buttons.',
        'Try this one day: select a few numbers and look at the bottom of the window. Excel shows their average, how many there are, and their sum.',
        'Two words you will hear: an Excel file is a **workbook**, and each page inside it is a **worksheet**, or just a sheet.',
        'Save an Excel file with **Ctrl+S**, or **Cmd+S** on a Mac. If the file is on OneDrive, Microsoft\'s online storage, Excel can save it for you.'],
      do: [
        tap('Tap the ribbon, the row of buttons.', { pic: 'excel' }, 'ribbon', 'The words above it change which buttons you see.'),
        tap('Someone selected the three prices. Tap the place where Excel shows their sum.', { pic: 'excel' }, 'status', 'No formula needed for a quick look.', { hint: 'It is at the very bottom of the window.' }),
        mc('A friend says: "Open the workbook and go to the second worksheet." What do you do?', ['Open the Excel file, then click the second tab at the bottom', 'Open two Excel files, then look at the second one', 'Open the Excel file, then click column B', 'Open the Excel file, then click the second word in the ribbon'], 'The workbook is the file. Worksheets are the tabs inside it.')] },
    { id: 'start-sheet-4', min: 4, t: 'Your first formula', why: 'This is the moment a table starts to work for you.',
      learn: ['A **formula** is a small calculation that you type into a cell. It always starts with an equals sign.', 'f:=2+3',
        'Press Enter, and the cell shows 5. The formula is still there. Click the cell, and you can see it in the formula bar.',
        'The signs are [[+]] to add, [[-]] to take away, [[*]] to multiply and [[/]] to divide.',
        'Now the useful part: use the names of cells and not the numbers in them. This takes what is in B2 and multiplies it by what is in C2.', 'f:=B2*C2',
        'If the price in B2 changes, the answer changes by itself.',
        'You don\'t have to type the cell names. On this site, tap a cell to add it to your formula. In Sheets and Excel, click the cell.'],
      do: [
        sheet('What do the notebooks cost in total? In D2, multiply the price by the quantity.', SHOP, 'D2', '=B2*C2', '60 × 3 is 180. You wrote a formula.', { hint: 'Type =, tap cell B2, type *, then tap cell C2.' }),
        sheet('Now the pens. In D3, multiply the price by the quantity.', SHOP, 'D3', '=B3*C3', 'The same formula, one row lower.', { hint: 'The pens are in row 3.' }),
        sheet('How many things were bought altogether? In C5, add the three quantities.', SHOP, 'C5', '=C2+C3+C4', '3 + 5 + 1 is 9. Soon you will learn a shorter way, called SUM.', { hint: 'Add C2, C3 and C4, with a + between them.' }),
        mc('The price in B2 goes up. What happens to =B2*C2?', ['The answer changes by itself', 'The answer stays the same until you type the formula again', 'The cell shows an error', 'The quantity goes down'], 'That is why you point at cells and don\'t type the numbers.')] }
  ]
});
