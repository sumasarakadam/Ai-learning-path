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
    const userId = 11; // ram
    const quizId = 663;
    const topicId = 410;
    const answer = '8';

    // Clear previous backfills for this specific user/topic to avoid clutter, 
    // but we'll just insert if not exists for the date.
    
    const dates = [
      { utc: '2026-03-15 12:00:00', label: 'March 15' },
      { utc: '2026-03-16 12:00:00', label: 'March 16' },
      { utc: '2026-03-17 03:00:00', label: 'March 17 (Today)' }
    ];

    for (const d of dates) {
      // Use date_trunc to check existence on that specific IST day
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
    
    // Also do for User ID 6 (Suma) just in case
    const userIdSuma = 6;
    for (const d of dates) {
      const check = await pool.query(
        "SELECT 1 FROM quiz_results WHERE user_id = $1 AND (attempted_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata')::date = ($2 AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata')::date",
        [userIdSuma, d.utc]
      );
      if (check.rows.length === 0) {
        await pool.query(
          'INSERT INTO quiz_results (user_id, quiz_id, topic_id, selected_answer, is_correct, attempted_at) VALUES ($1, $2, $3, $4, $5, $6)',
          [userIdSuma, quizId, topicId, answer, true, d.utc]
        );
        console.log(`  Inserted result for Suma (6) - ${d.label}`);
      }
    }

    console.log('Precise streak backfill complete.');
  } catch(e) {
    console.error('Error during backfill:', e);
  } finally {
    await pool.end();
  }
}

run();
