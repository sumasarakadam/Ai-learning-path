import axios from 'axios';
import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
import pg from 'pg';

dotenv.config();

const { Pool } = pg;
const pool = new Pool({
  user: process.env.DB_USER, host: process.env.DB_HOST, database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD, port: process.env.DB_PORT,
});

const genAI = new GoogleGenerativeAI(process.env.GEMINI_APIKEY);
const apiKey = process.env.PINECONE_API_KEY;
const host = "learning-final-3jpauhe.svc.aped-4627-b74a.pinecone.io"; 
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function surgicalSeedDirect() {
  console.log("🚀 Starting Surgical Pinecone seeding via Direct API...");

  try {
    const topicsRes = await pool.query(`
      SELECT DISTINCT t.id, t.name as topic_name, d.name as domain_name, c.content 
      FROM topics t
      JOIN domains d ON t.domain_id = d.id
      JOIN content c ON c.topic_id = t.id
      WHERE t.id IN (
        SELECT topic_id FROM quiz_results WHERE user_id IN (6, 11) AND is_correct = false
        UNION
        SELECT 412 
      )
    `);

    const topics = topicsRes.rows;
    console.log(`📝 Seeding ${topics.length} surgical topics...`);

    const embedModel = genAI.getGenerativeModel({ model: "gemini-embedding-001" });

    for (let i = 0; i < topics.length; i++) {
      const topic = topics[i];
      console.log(`🔄 [${i+1}/${topics.length}] Embedding: ${topic.topic_name}`);

      try {
        const textToEmbed = `Topic: ${topic.topic_name}\nDomain: ${topic.domain_name}\nContent: ${topic.content}`;
        const result = await embedModel.embedContent(textToEmbed);
        const embedding = result.embedding.values;

        // Direct API Upsert
        await axios.post(`https://${host}/vectors/upsert`, {
          vectors: [{
            id: `topic_${topic.id}`,
            values: embedding,
            metadata: {
              topic_id: topic.id, topic_name: topic.topic_name,
              domain: topic.domain_name, text: topic.content
            }
          }]
        }, {
          headers: { 'Api-Key': apiKey, 'Content-Type': 'application/json' }
        });

        console.log(`✅ Seeded`);
        await delay(5000); 

      } catch (err) {
        console.error(`❌ Error on ${topic.topic_name}:`, err.response?.data || err.message);
        if (err.message.includes('429') || (err.response && err.response.status === 429)) {
             console.log("WAITING 30s...");
             await delay(30000);
             i--;
        }
      }
    }

    console.log("✨ Surgical seeding via direct API complete!");
  } catch (err) {
    console.error("💥 Critical error:", err.message);
  } finally {
    await pool.end();
  }
}

surgicalSeedDirect();
