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
      SELECT d.id as domain_id, d.name as domain_name, t.id as topic_id, t.name as topic_name 
      FROM domains d 
      JOIN topics t ON d.id = t.domain_id 
      WHERE t.name ILIKE '%Foundations%'
      ORDER BY d.name
    `);
    res.rows.forEach(r => {
      console.log(`${r.domain_name}: DomainID=${r.domain_id}, TopicID=${r.topic_id}`);
    });
  } catch(e) {
    console.error(e);
  } finally {
    await pool.end();
  }
}
run();
