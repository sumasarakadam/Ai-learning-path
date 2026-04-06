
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

async function analyzeData() {
  const userId = 9;
  try {
    const res = await pool.query(`
      SELECT topic_id, attempted_at 
      FROM quiz_results 
      WHERE user_id = $1 
      ORDER BY attempted_at ASC
    `, [userId]);
    
    console.log('--- ALL ATTEMPTS FOR USER 9 ---');
    res.rows.forEach((r, i) => {
      console.log(`${i+1}. Topic: ${r.topic_id}, Time: ${r.attempted_at.toISOString()}`);
    });
    
  } catch (err) {
    console.error('ERROR:', err);
  } finally {
    await pool.end();
  }
}

analyzeData();
