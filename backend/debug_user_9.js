import { query } from './config/db.js';
const run = async () => {
  try {
    const p = await query('SELECT pm.accuracy, pm.mastery_score, t.name as topic_name, t.id as topic_id, d.name as domain_name FROM performance_metrics pm JOIN topics t ON pm.topic_id = t.id JOIN domains d ON t.domain_id = d.id WHERE pm.user_id = 9');
    console.log('--- METRICS ---');
    console.log(JSON.stringify(p.rows, null, 2));
    
    const r = await query(`
      SELECT t.name as topic_name, AVG(CASE WHEN qr.is_correct THEN 100 ELSE 0 END) as accuracy
      FROM quiz_results qr
      JOIN topics t ON qr.topic_id = t.id
      WHERE qr.user_id = 9 AND qr.attempted_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata' >= (SELECT coalesce(MAX(attempted_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata'), NOW() AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata') - INTERVAL '2 hours' FROM quiz_results WHERE user_id = 9)
      GROUP BY t.name
    `);
    console.log('--- RECENT SESSION ---');
    console.log(JSON.stringify(r.rows, null, 2));

  } catch (e) {
    console.error(e);
  } finally {
    process.exit();
  }
};
run();
