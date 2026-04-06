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
      SELECT d.name as domain_name, t.id as topic_id, t.name as topic_name 
      FROM domains d 
      JOIN topics t ON d.id = t.domain_id 
      WHERE t.name ILIKE '%Foundations%'
      ORDER BY d.name
    `);
    const mapping = {};
    res.rows.forEach(r => {
      mapping[r.domain_name] = r.topic_id;
    });
    console.log('FOUNDATION_TOPIC_MAPPING=' + JSON.stringify(mapping));
  } catch(e) {
    console.error(e);
  } finally {
    await pool.end();
  }
}
run();
