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

async function verify() {
  const topics = [410, 411, 412, 416, 417, 418, 419, 420, 421, 422, 423, 424];
  const domains = {
    'Python': [410, 411, 412],
    'JavaScript': [416, 417, 418],
    'Machine Learning': [419, 420, 421],
    'SQL': [422, 423, 424]
  };

  for (const [name, ids] of Object.entries(domains)) {
    let totalSections = 0;
    for (const id of ids) {
      const res = await pool.query("SELECT content FROM content WHERE topic_id = $1 AND material_type = 'explanation'", [id]);
      if (res.rows.length > 0) {
        const content = JSON.parse(res.rows[0].content);
        totalSections += content.sections.length;
      }
    }
    console.log(`${name}: ${totalSections} total sections`);
  }
  await pool.end();
}

verify();
