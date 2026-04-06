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
    const res = await pool.query(`
      SELECT q.id, q.question, q.code 
      FROM quizzes q
      WHERE q.question ILIKE '%following python code%'
    `);
    console.log("Found questions:", res.rows.length);
    res.rows.forEach(r => {
      console.log(`ID: ${r.id} | Code length: ${r.code ? r.code.length : 'NULL'}`);
      if (r.code) console.log("Code snippet:", r.code.substring(0, 30));
    });
  } catch(e) {
    console.error(e);
  } finally {
    await pool.end();
  }
}
run();
