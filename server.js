'use strict';

const db = require('./src/db');
const createApp = require('./src/app');

const port = Number(process.env.PORT) || 3000;
const app = createApp(db);

async function start() {
  try {
    await db.query('SELECT 1');
    console.log('Connected to MySQL');

    app.listen(port, () => {
      console.log(`Server started: http://localhost:${port}`);
    });
  } catch (error) {
    console.error('Could not connect to MySQL. Check XAMPP and database settings.');
    console.error(error.message);
    process.exitCode = 1;
  }
}

start();
