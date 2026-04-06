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
    const userIds = [6, 7, 11];
    for (const userId of userIds) {
      const res = await pool.query(`
        SELECT COUNT(DISTINCT (topic_id, date_trunc('minute', attempted_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata'))) as today_count 
        FROM quiz_results 
        WHERE user_id = $1 
        AND (attempted_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata')::date = (NOW() AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata')::date
      `, [userId]);
      console.log(`User ID ${userId} Today Count:`, res.rows[0].today_count);
    }
  } catch(e) {
    console.error('Error verifying today count:', e);
  } finally {
    await pool.end();
  }
}

run();
