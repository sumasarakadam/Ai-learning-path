import pg from 'pg';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '.env') });

const pool = new pg.Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT
});

async function run() {
  try {
    const userId = 9; // sri
    const res = await pool.query(`
      SELECT 
        attempted_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata' as ist_time,
        (attempted_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata')::date as ist_date,
        is_correct 
      FROM quiz_results 
      WHERE user_id = $1 
      ORDER BY attempted_at DESC
    `, [userId]);
    
    console.log('User 9 (sri) Quiz History:');
    res.rows.forEach(r => {
      console.log(`- Date: ${r.ist_date}, Time: ${r.ist_time}, Correct: ${r.is_correct}`);
    });

  } catch(e) {
    console.error(e);
  } finally {
    await pool.end();
  }
}
run();
