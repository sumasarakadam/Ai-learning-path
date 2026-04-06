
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

async function analyzeDetailed() {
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

    let sessions10m = 0;
    let sessions30m = 0;
    let sessions1h = 0;
    let sessionsDateOnly = new Set();
    
    let lastTime10 = null;
    let lastTime30 = null;
    let lastTime60 = null;

    rows.forEach(r => {
      const t = r.attempted_at.getTime();
      const d = r.attempted_at.toISOString().split('T')[0];
      sessionsDateOnly.add(d);

      if (!lastTime10 || t - lastTime10 > 10 * 60 * 1000) sessions10m++;
      if (!lastTime30 || t - lastTime30 > 30 * 60 * 1000) sessions30m++;
      if (!lastTime60 || t - lastTime60 > 60 * 60 * 1000) sessions1h++;
      
      lastTime10 = t;
      lastTime30 = t;
      lastTime60 = t;
    });

    console.log('--- STATS ---');
    console.log('Total Records:', rows.length);
    console.log('Sessions (10m gap):', sessions10m);
    console.log('Sessions (30m gap):', sessions30m);
    console.log('Sessions (1h gap):', sessions1h);
    console.log('Unique Dates:', sessionsDateOnly.size);

  } catch (err) {
    console.error(err);
  } finally {
    await pool.end();
  }
}

analyzeDetailed();
