import { query } from './config/db.js';

async function check() {
  try {
    const domains = await query('SELECT * FROM domains');
    console.log('--- DOMAINS ---');
    console.log(domains.rows.map(d => `${d.id}: ${d.name}`));

    const topics = await query('SELECT id, name, domain_id FROM topics');
    const topicMap = {};
    topics.rows.forEach(t => {
        topicMap[t.id] = t.name;
    });

    const quizzesByTopic = await query(`
        SELECT topic_id, COUNT(*) as count 
        FROM quizzes 
        GROUP BY topic_id 
        ORDER BY topic_id ASC
    `);
    
    console.log('--- QUIZZES BY TOPIC ---');
    quizzesByTopic.rows.forEach(r => {
        const topicName = topicMap[r.topic_id] || 'UNKNOWN TOPIC';
        console.log(`Topic ID ${r.topic_id} (${topicName}): ${r.count} quizzes`);
    });

    const users = await query('SELECT id, name FROM users');
    console.log('--- USERS ---');
    console.log(users.rows);

    const results = await query('SELECT user_id, topic_id, COUNT(*) as count FROM quiz_results GROUP BY user_id, topic_id');
    console.log('--- RESULTS ---');
    console.log(results.rows);

  } catch (error) {
    console.error('Error:', error);
  } finally {
    process.exit();
  }
}

check();
