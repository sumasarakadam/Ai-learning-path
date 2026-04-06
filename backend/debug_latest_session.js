import { query } from './config/db.js';
const userId = 9;
const run = async () => {
  try {
    const res = await query(`
      WITH latest_session AS (
        SELECT t.id as topic_id, t.name as topic_name, d.id as domain_id, d.name as domain_name, AVG(CASE WHEN qr.is_correct THEN 100 ELSE 0 END) as accuracy
        FROM quiz_results qr
        JOIN topics t ON qr.topic_id = t.id
        JOIN domains d ON t.domain_id = d.id
        WHERE qr.user_id = $1 AND qr.attempted_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata' >= (SELECT coalesce(MAX(attempted_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata'), NOW() AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata') - INTERVAL '2 hours' FROM quiz_results WHERE user_id = $1)
        GROUP BY t.id, t.name, d.id, d.name
      ),
      session_failure AS (
        SELECT * FROM latest_session WHERE accuracy < 70 ORDER BY accuracy ASC LIMIT 1
      ),
      session_success AS (
        SELECT * FROM latest_session WHERE accuracy >= 70 ORDER BY accuracy DESC LIMIT 1
      )
      SELECT * FROM session_failure
      UNION ALL
      SELECT * FROM session_success WHERE NOT EXISTS (SELECT 1 FROM session_failure)
    `, [userId]);
    console.log('Latest Session Result:', JSON.stringify(res.rows, null, 2));

    const pm = await query('SELECT pm.accuracy, t.name as topic_name FROM performance_metrics pm JOIN topics t ON pm.topic_id = t.id WHERE pm.user_id = $1 ORDER BY accuracy ASC LIMIT 1', [userId]);
    console.log('Weakest PM:', JSON.stringify(pm.rows, null, 2));

  } catch (e) {
    console.error(e);
  } finally {
    process.exit();
  }
};
run();
