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
    const res = await pool.query(`
      SELECT t.name as topic_name, d.name as domain_name 
      FROM topics t 
      JOIN domains d ON t.domain_id = d.id 
      WHERE t.name ILIKE '%Foundations%' OR t.name ILIKE '%General%'
      ORDER BY d.name, t.name
    `);
    
    console.log('Topic Audit:');
    res.rows.forEach(r => {
      console.log(`[${r.domain_name}] ${r.topic_name}`);
    });

  } catch(e) {
    console.error(e);
  } finally {
    await pool.end();
  }
}
run();
