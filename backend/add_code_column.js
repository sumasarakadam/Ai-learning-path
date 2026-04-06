import pg from 'pg';
import dotenv from 'dotenv';
dotenv.config();

const pool = new pg.Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT
});

async function run() {
  try {
    await pool.query(`
      ALTER TABLE quizzes ADD COLUMN IF NOT EXISTS code TEXT;
    `);
    console.log("Successfully added 'code' column to quizzes table.");
  } catch(e) {
    console.error(e);
  } finally {
    await pool.end();
  }
}
run();
