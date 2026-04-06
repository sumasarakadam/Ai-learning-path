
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

async function analyzeTopics() {
  const userId = 9;
  try {
    const res = await pool.query(`
      SELECT topic_id, attempted_at 
      FROM quiz_results 
      WHERE user_id = $1 
      ORDER BY attempted_at DESC
    `, [userId]);
    
    // Group by Topic
    const topics = {};
    res.rows.forEach(r => {
      topics[r.topic_id] = (topics[r.topic_id] || 0) + 1;
    });
    
    console.log('--- TOPIC DISTRIBUTION ---');
    console.log(topics);
    
    const today = new Date().toISOString().split('T')[0];
    const todayRows = res.rows.filter(r => r.attempted_at.toISOString().split('T')[0] === today);
    console.log('--- TODAY RECORDS ---', todayRows.length);
    
    if (todayRows.length > 0) {
       let lastTime = null;
       let sessions = 0;
       todayRows.reverse().forEach(r => {
          const t = r.attempted_at.getTime();
          if (!lastTime || t - lastTime > 30 * 60 * 1000) {
             sessions++;
          }
          lastTime = t;
       });
       console.log('--- TODAY SESSIONS (30m gap, ANY topic) ---', sessions);
    }

  } catch (err) {
    console.error(err);
  } finally {
    await pool.end();
  }
}

analyzeTopics();
