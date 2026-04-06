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
      SELECT count(*) 
      FROM topics t 
      JOIN content c ON c.topic_id = t.id 
      WHERE c.content IS NOT NULL AND c.content != ''
    `);
    console.log('Rows in content table to seed:', res.rows[0].count);
    
    // Also check if any content mentions "Python" just to be sure
    const pythonRes = await pool.query(`
      SELECT count(*) 
      FROM topics t 
      JOIN domains d ON t.domain_id = d.id
      JOIN content c ON c.topic_id = t.id 
      WHERE d.name = 'Python' AND c.content != ''
    `);
    console.log('Python specific content rows:', pythonRes.rows[0].count);
    
  } catch(e) {
    console.error(e);
  } finally {
    await pool.end();
  }
}
run();
