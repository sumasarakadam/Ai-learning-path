
import pg from 'pg';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(process.cwd(), '.env') });

const { Pool } = pg;
const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'learning_optimizer',
  password: process.env.DB_PASSWORD || 'suma2812',
  port: process.env.DB_PORT || 5432,
});

const calculateSessions = (data) => {
  if (!data || data.length === 0) return 0;
  const sorted = [...data].sort((a, b) => new Date(a.attempted_at) - new Date(b.attempted_at));
  let sessions = 0;
  let lastTopic = null;
  let lastTime = null;
  sorted.forEach(r => {
     const time = new Date(r.attempted_at).getTime();
     if (r.topic_id !== lastTopic || (lastTime && time - lastTime > 10 * 60 * 1000)) {
        sessions++;
     }
     lastTopic = r.topic_id;
     lastTime = time;
  });
  return sessions;
};

async function verifySessions() {
  const userId = 9;
  try {
    const results = await pool.query('SELECT topic_id, attempted_at FROM quiz_results WHERE user_id = $1', [userId]);
    const sessions = calculateSessions(results.rows);
    console.log(`USER_9_RECORDS: ${results.rows.length}`);
    console.log(`USER_9_SESSIONS: ${sessions}`);
  } catch (err) {
    console.error('ERROR:', err);
  } finally {
    await pool.end();
  }
}

verifySessions();
