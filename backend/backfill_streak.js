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
    const userId = 11;
    const quizId = 663;
    const topicId = 410;
    const answer = '8';

    for (const d of dates) {
      const res = await pool.query(
        'INSERT INTO quiz_results (user_id, quiz_id, topic_id, selected_answer, is_correct, attempted_at) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
        [userId, quizId, topicId, answer, true, d]
      );
      console.log(`Inserted for ${d}: ID ${res.rows[0].id}`);
    }
    console.log('Streak backfill complete.');
  } catch(e) {
    console.error('Error during backfill:', e);
  } finally {
    await pool.end();
  }
}

run();
