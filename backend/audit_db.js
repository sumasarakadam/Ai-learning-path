import { query } from './config/db.js';

async function audit() {
  try {
    const domains = await query(`SELECT * FROM domains`);
    console.log('--- DOMAINS ---');
    console.table(domains.rows);

    const topics = await query(`SELECT * FROM topics`);
    console.log('--- TOPICS ---');
    console.table(topics.rows);

    const countsPerDomain = await query(`
        SELECT d.id, d.name, COUNT(q.id) as q_count
        FROM domains d
        LEFT JOIN topics t ON t.domain_id = d.id
        LEFT JOIN quizzes q ON q.topic_id = t.id
        GROUP BY d.id, d.name
        ORDER BY q_count DESC
    `);
    console.log('--- COUNTS PER DOMAIN ID ---');
    console.table(countsPerDomain.rows);

    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

audit();
