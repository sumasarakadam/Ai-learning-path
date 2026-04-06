import { Pinecone } from '@pinecone-database/pinecone';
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
const pc = new Pinecone({ apiKey: process.env.PINECONE_API_KEY });
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function surgicalSeed() {
  console.log("🚀 Starting Surgical Pinecone seeding for weakest topics...");

  try {
    // 1. Find weakest topics for target users
    const topicsRes = await pool.query(`
      SELECT DISTINCT t.id, t.name as topic_name, d.name as domain_name, c.content 
      FROM topics t
      JOIN domains d ON t.domain_id = d.id
      JOIN content c ON c.topic_id = t.id
      WHERE t.id IN (
        SELECT topic_id FROM quiz_results WHERE user_id IN (6, 11) AND is_correct = false
        UNION
        SELECT 412 -- Advanced Python Architecture specifically
      )
    `);

    const topics = topicsRes.rows;
    console.log(`📝 Seeding ${topics.length} surgical topics...`);

    const index = pc.index(process.env.PINECONE_INDEX);
    const embedModel = genAI.getGenerativeModel({ model: "gemini-embedding-001" });

    for (let i = 0; i < topics.length; i++) {
      const topic = topics[i];
      console.log(`🔄 Embedding [${i+1}/${topics.length}]: ${topic.topic_name}`);

      try {
        const textToEmbed = `Topic: ${topic.topic_name}\nDomain: ${topic.domain_name}\nContent: ${topic.content}`;
        console.log(`📡 Embedding text (${textToEmbed.length} chars)...`);
        const result = await embedModel.embedContent(textToEmbed);
        const embedding = result.embedding?.values;

        if (!embedding) {
          console.error(`❌ No embedding returned for ${topic.topic_name}`);
          continue;
        }

        const vector = {
          id: `topic_${topic.id}`,
          values: embedding,
          metadata: {
            topic_id: topic.id, topic_name: topic.topic_name,
            domain: topic.domain_name, text: topic.content
          }
        };

        console.log(`📤 Upserting vector ${vector.id} with ${vector.values.length} dims...`);
        await index.upsert([vector]);

        console.log(`✅ Seeded ${topic.topic_name}`);
        await delay(5000); 

      } catch (err) {
        console.error(`❌ Error on ${topic.topic_name}:`, err.message);
        if (err.message.includes('429')) {
          console.log("WAITING 30s...");
          await delay(30000);
          i--; 
        }
      }
    }

    console.log("✨ Surgical seeding complete!");
  } catch (err) {
    console.error("💥 Critical error:", err.message);
  } finally {
    await pool.end();
  }
}

surgicalSeed();
