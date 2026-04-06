import { query } from './config/db.js';
const userId = 9;
const run = async () => {
  try {
    const sql = `
      WITH recent_topic_stats AS (
        SELECT t.name, t.id as topic_id, t.domain_id,
               AVG(CASE WHEN qr.is_correct THEN 100 ELSE 0 END) as accuracy,
               MAX(qr.attempted_at) as last_attempt
        FROM quiz_results qr
        JOIN topics t ON qr.topic_id = t.id
        WHERE qr.user_id = $1 
        AND qr.attempted_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata' >= (NOW() AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata' - INTERVAL '7 days')
        GROUP BY t.name, t.id, t.domain_id
        HAVING AVG(CASE WHEN qr.is_correct THEN 100 ELSE 0 END) < 70
      ),
      recent_success_domains AS (
        SELECT DISTINCT t.domain_id 
        FROM quiz_results qr
        JOIN topics t ON qr.topic_id = t.id
        WHERE qr.user_id = $1 
        AND qr.attempted_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata' >= (NOW() AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata' - INTERVAL '24 hours')
        GROUP BY t.domain_id
        HAVING AVG(CASE WHEN qr.is_correct THEN 1 ELSE 0 END) >= 0.7
      )
      SELECT name, accuracy 
      FROM recent_topic_stats 
      WHERE domain_id NOT IN (SELECT domain_id FROM recent_success_domains)
      ORDER BY accuracy ASC 
      LIMIT 3
    `;
    const res = await query(sql, [userId]);
    console.log('Weak Topics Result:', JSON.stringify(res.rows, null, 2));

    const successDomains = await query(`
      SELECT DISTINCT t.domain_id, AVG(CASE WHEN qr.is_correct THEN 1 ELSE 0 END) as accuracy
      FROM quiz_results qr
      JOIN topics t ON qr.topic_id = t.id
      WHERE qr.user_id = $1 
      AND qr.attempted_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata' >= (NOW() AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata' - INTERVAL '24 hours')
      GROUP BY t.domain_id
    `, [userId]);
    console.log('Success Domains Debug:', JSON.stringify(successDomains.rows, null, 2));

  } catch (e) {
    console.error(e);
  } finally {
    process.exit();
  }
};
run();
