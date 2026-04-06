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
      WITH activity_dates AS (
        SELECT DISTINCT date_trunc('day', attempted_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata')::date as day
        FROM quiz_results
        WHERE user_id = 11
      ),
      streaks AS (
        SELECT day,
               day - (rank() OVER (ORDER BY day))::integer as group_id
        FROM activity_dates
      )
      SELECT COUNT(*) as current_streak
      FROM streaks
      WHERE group_id = (
        SELECT group_id 
        FROM streaks 
        WHERE day = (NOW() AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata')::date
           OR day = (NOW() AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata')::date - INTERVAL '1 day'
        ORDER BY day DESC 
        LIMIT 1
      )
    `);
    console.log('Current Streak calculation:', res.rows[0]);
  } catch(e) {
    console.error('Error verifying streak:', e);
  } finally {
    await pool.end();
  }
}

run();
