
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

async function analyzeFinal() {
  const userId = 9;
  try {
    const res = await pool.query(`
      SELECT topic_id, attempted_at 
      FROM quiz_results 
      WHERE user_id = $1 
      ORDER BY attempted_at ASC
    `, [userId]);
    
    const rows = res.rows;
    if (rows.length === 0) return;

    let lastTime = null;
    let sessions = 0;
    rows.forEach(r => {
      const t = r.attempted_at.getTime();
      // If ANY topic attempt is within 1 hour, it's the same session
      if (!lastTime || t - lastTime > 60 * 60 * 1000) {
         sessions++;
      }
      lastTime = t;
    });

    console.log('--- FINAL SESSIONS (1h gap, ANY topic) ---', sessions);
    console.log('Total Records:', rows.length);

  } catch (err) {
    console.error(err);
  } finally {
    await pool.end();
  }
}

analyzeFinal();
