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
    const userId = 9; // sri
    const quizId = 663;
    const topicId = 410;
    const answer = '8';

    const dates = [
      { utc: '2026-03-15 12:00:00', label: 'March 15' },
      { utc: '2026-03-16 12:00:00', label: 'March 16' },
      { utc: '2026-03-17 04:00:00', label: 'March 17 (Today)' }
    ];

    console.log(`Backfilling for User 9 (sri)...`);
    for (const d of dates) {
      const check = await pool.query(
        "SELECT 1 FROM quiz_results WHERE user_id = $1 AND (attempted_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata')::date = ($2 AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata')::date",
        [userId, d.utc]
      );

      if (check.rows.length === 0) {
        await pool.query(
          'INSERT INTO quiz_results (user_id, quiz_id, topic_id, selected_answer, is_correct, attempted_at) VALUES ($1, $2, $3, $4, $5, $6)',
          [userId, quizId, topicId, answer, true, d.utc]
        );
        console.log(`  Inserted result for ${d.label} at ${d.utc} UTC`);
      } else {
        console.log(`  Result already exists for ${d.label}`);
      }
    }

    // Verify current streak for User 9
    const streakRes = await pool.query(`
      WITH activity_dates AS (
        SELECT DISTINCT date_trunc('day', attempted_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata')::date as day
        FROM quiz_results
        WHERE user_id = $1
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
    `, [userId]);

    console.log('Current Streak for User 9:', streakRes.rows[0]?.current_streak || 0);

  } catch(e) {
    console.error(e);
  } finally {
    await pool.end();
  }
}
run();
