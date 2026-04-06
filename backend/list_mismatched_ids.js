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
      SELECT t.id, t.name as topic_name, d.name as domain_name 
      FROM topics t 
      JOIN domains d ON t.domain_id = d.id 
      WHERE t.name ILIKE '%General%'
    `);
    
    const toDelete = res.rows.filter(r => {
      const topicLower = r.topic_name.toLowerCase();
      const domainLower = r.domain_name.toLowerCase();
      return !topicLower.includes(domainLower);
    });

    console.log('Topics to delete (IDs):');
    console.log(JSON.stringify(toDelete.map(r => r.id)));
    console.log('Details:');
    console.log(JSON.stringify(toDelete, null, 2));

  } catch(e) {
    console.error(e);
  } finally {
    await pool.end();
  }
}
run();
