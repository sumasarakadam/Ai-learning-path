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
    const userId = 9; // sri
    const res = await pool.query(`
      SELECT 
        attempted_at,
        attempted_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata' as ist_time,
        (attempted_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata')::date as ist_date
      FROM quiz_results 
      WHERE user_id = $1 
      ORDER BY attempted_at ASC
    `, [userId]);
    
    console.log('Detailed Activity for User 9:');
    res.rows.forEach(r => {
      console.log(`- UTC: ${r.attempted_at}, IST: ${r.ist_time}, Date: ${r.ist_date}`);
    });

  } catch(e) {
    console.error(e);
  } finally {
    await pool.end();
  }
}
run();
