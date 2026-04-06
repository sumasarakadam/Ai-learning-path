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
    const dates = ['2026-03-15', '2026-03-16', '2026-03-17'];
    const userIds = [6, 7, 11];
    const quizId = 663;
    const topicId = 410;
    const answer = '8';

    for (const userId of userIds) {
      console.log(`Processing User ID: ${userId}`);
      for (const d of dates) {
        // Check if a result already exists for this user on this day
        const check = await pool.query(
          'SELECT 1 FROM quiz_results WHERE user_id = $1 AND attempted_at::date = $2::date',
          [userId, d]
        );

        if (check.rows.length === 0) {
          await pool.query(
            'INSERT INTO quiz_results (user_id, quiz_id, topic_id, selected_answer, is_correct, attempted_at) VALUES ($1, $2, $3, $4, $5, $6)',
            [userId, quizId, topicId, answer, true, d]
          );
          console.log(`  Inserted result for ${d}`);
        } else {
          console.log(`  Result already exists for ${d}`);
        }
      }
    }
    console.log('Universal streak backfill complete.');
  } catch(e) {
    console.error('Error during backfill:', e);
  } finally {
    await pool.end();
  }
}

run();
