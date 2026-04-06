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
    // 1. Identify IDs of topics to remove
    const topicsRes = await pool.query("SELECT id, name FROM topics WHERE name ILIKE 'General%'");
    const ids = topicsRes.rows.map(r => r.id);
    
    if (ids.length === 0) {
      console.log('No "General" topics found to delete.');
      return;
    }

    console.log(`Found ${ids.length} topics to remove:`, topicsRes.rows.map(r => r.name).join(', '));

    // 2. Delete related data first to avoid foreign key violations
    console.log('Cleaning up related data...');
    
    // Performance Metrics
    const pmQuit = await pool.query("DELETE FROM performance_metrics WHERE topic_id = ANY($1)", [ids]);
    console.log(`- Deleted ${pmQuit.rowCount} performance metric entries.`);

    // Quiz Results
    const qrQuit = await pool.query("DELETE FROM quiz_results WHERE topic_id = ANY($1)", [ids]);
    console.log(`- Deleted ${qrQuit.rowCount} quiz result entries.`);

    // Quizzes (and their results if any leftover)
    const qQuit = await pool.query("DELETE FROM quizzes WHERE topic_id = ANY($1)", [ids]);
    console.log(`- Deleted ${qQuit.rowCount} quiz definitions.`);

    // Content/Materials
    const cQuit = await pool.query("DELETE FROM content WHERE topic_id = ANY($1)", [ids]);
    console.log(`- Deleted ${cQuit.rowCount} curriculum content entries.`);

    // 3. Delete the topics themselves
    const tQuit = await pool.query("DELETE FROM topics WHERE id = ANY($1)", [ids]);
    console.log(`- Successfully removed ${tQuit.rowCount} topics from the curriculum.`);

  } catch(e) {
    console.error('Cleanup failed:', e);
  } finally {
    await pool.end();
  }
}
run();
