import fs from 'fs';
import { query } from './config/db.js';

async function dump() {
  try {
    const domains = await query(`SELECT * FROM domains`);
    const topics = await query(`SELECT * FROM topics`);
    const counts = await query(`
        SELECT d.id as domain_id, d.name as domain_name, COUNT(q.id) as q_count
        FROM domains d
        LEFT JOIN topics t ON t.domain_id = d.id
        LEFT JOIN quizzes q ON q.topic_id = t.id
        GROUP BY d.id, d.name
    `);
    
    const report = {
      domains: domains.rows,
      topics: topics.rows,
      counts: counts.rows
    };
    
    fs.writeFileSync('db_report.json', JSON.stringify(report, null, 2));
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

dump();
