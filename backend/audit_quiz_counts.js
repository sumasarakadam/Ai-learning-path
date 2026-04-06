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
      SELECT d.name as domain_name, q.difficulty, COUNT(*) as count
      FROM quizzes q
      JOIN topics t ON q.topic_id = t.id
      JOIN domains d ON t.domain_id = d.id
      GROUP BY d.name, q.difficulty
      ORDER BY d.name, q.difficulty
    `);
    
    console.log(JSON.stringify(res.rows, null, 2));

  } catch(e) {
    console.error(e);
  } finally {
    await pool.end();
  }
}
run();
