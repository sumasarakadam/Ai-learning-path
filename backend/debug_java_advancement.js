import { query } from './config/db.js';
const run = async () => {
  try {
    const topics = await query('SELECT id, name FROM topics WHERE domain_id = (SELECT id FROM domains WHERE name = \'Java\') ORDER BY id ASC');
    console.log('--- JAVA TOPICS ---');
    console.log(JSON.stringify(topics.rows, null, 2));

    const results = await query('SELECT t.name, COUNT(*) as count, SUM(CASE WHEN qr.is_correct THEN 1 ELSE 0 END) as correct FROM quiz_results qr JOIN topics t ON qr.topic_id = t.id WHERE qr.user_id = 9 GROUP BY t.name');
    console.log('--- USER 9 SCORE SUMMARY ---');
    console.log(JSON.stringify(results.rows, null, 2));

    const recommendations = await query(`
      SELECT t.name as topic_name, AVG(CASE WHEN qr.is_correct THEN 100 ELSE 0 END) as accuracy
      FROM quiz_results qr
      JOIN topics t ON qr.topic_id = t.id
      WHERE qr.user_id = 9 AND qr.attempted_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata' >= (SELECT coalesce(MAX(attempted_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata'), NOW() AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata') - INTERVAL '2 hours' FROM quiz_results WHERE user_id = 9)
      GROUP BY t.name
    `);
    console.log('--- RECENT SESSION ---');
    console.log(JSON.stringify(recommendations.rows, null, 2));

  } catch (e) {
    console.error(e);
  } finally {
    process.exit();
  }
};
run();
