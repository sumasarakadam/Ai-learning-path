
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

async function testJoin() {
  const userId = 9;
  try {
    const raw = await pool.query('SELECT COUNT(*) FROM quiz_results WHERE user_id = $1', [userId]);
    console.log('RAW_COUNT:', raw.rows[0].count);
    
    const joined = await pool.query(`
      SELECT qr.*, t.name as topic_name 
      FROM quiz_results qr
      JOIN topics t ON qr.topic_id = t.id
      WHERE qr.user_id = $1
    `, [userId]);
    console.log('JOINED_COUNT:', joined.rows.length);
    
    if (joined.rows.length === 0 && raw.rows[0].count > 0) {
       const sample = await pool.query('SELECT topic_id FROM quiz_results WHERE user_id = $1 LIMIT 5', [userId]);
       console.log('SAMPLE_TOPIC_IDS:', sample.rows);
    }

  } catch (err) {
    console.error('ERROR:', err);
  } finally {
    await pool.end();
  }
}

testJoin();
