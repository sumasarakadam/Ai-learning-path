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
    const res = await pool.query("SELECT DISTINCT name FROM domains");
    console.log('Domains in DB:', res.rows.map(r => r.name));
  } catch(e) {
    console.error(e);
  } finally {
    await pool.end();
  }
}
run();
