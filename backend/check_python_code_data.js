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
      JOIN topics t ON q.topic_id = t.id
      JOIN domains d ON t.domain_id = d.id
      WHERE d.name = 'Python' AND q.code IS NOT NULL
      LIMIT 5
    `);
    console.log(JSON.stringify(res.rows, null, 2));
  } catch(e) {
    console.error(e);
  } finally {
    await pool.end();
  }
}
run();
