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
      SELECT t.id, t.name, c.content 
      FROM topics t 
      LEFT JOIN curriculum_materials c ON t.id = c.topic_id 
      WHERE t.name ILIKE '%General%'
    `);
    
    res.rows.forEach(r => {
      console.log(`Topic ID: ${r.id}, Name: ${r.name}`);
      console.log(`Content Preview: ${r.content ? r.content.substring(0, 100) : 'EMPTY'}`);
      console.log('-------------------');
    });

  } catch(e) {
    console.error(e);
  } finally {
    await pool.end();
  }
}
run();
