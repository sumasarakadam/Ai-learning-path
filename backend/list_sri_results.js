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
      SELECT 
        id,
        attempted_at, 
        (attempted_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata')::date as ist_date 
      FROM quiz_results 
      WHERE user_id = 9 
      ORDER BY attempted_at
    `);
    console.log(JSON.stringify(res.rows, null, 2));
  } catch(e) {
    console.error(e);
  } finally {
    await pool.end();
  }
}
run();
