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
    const res = await pool.query("SELECT id, name FROM users WHERE name ILIKE '%sri%'");
    console.log('Users found:', res.rows);
    
    if (res.rows.length > 0) {
      const userId = res.rows[0].id;
      const history = await pool.query(`
        SELECT attempted_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata' as ist_time, is_correct 
        FROM quiz_results 
        WHERE user_id = $1 
        ORDER BY attempted_at DESC
      `, [userId]);
      console.log(`History for User ${userId} (${res.rows[0].name}):`, history.rows);
    }
  } catch(e) {
    console.error(e);
  } finally {
    await pool.end();
  }
}
run();
