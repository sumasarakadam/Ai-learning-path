import { query } from './config/db.js';
const run = async () => {
  try {
    const r = await query('SELECT * FROM quiz_results WHERE user_id = 6 ORDER BY attempted_at DESC LIMIT 20');
    console.log('--- RESULTS ---');
    console.log(JSON.stringify(r.rows, null, 2));
    const i = await query('SELECT * FROM interviews WHERE user_id = 6 ORDER BY created_at DESC LIMIT 5');
    console.log('--- INTERVIEWS ---');
    console.log(JSON.stringify(i.rows, null, 2));
    const p = await query('SELECT pm.*, t.name as topic_name FROM performance_metrics pm JOIN topics t ON pm.topic_id = t.id WHERE user_id = 6');
    console.log('--- METRICS ---');
    console.log(JSON.stringify(p.rows, null, 2));
  } catch (e) {
    console.error(e);
  } finally {
    process.exit();
  }
};
run();
