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

async function seedPinecone() {
  console.log("🚀 Starting Ultra-Throttled Pinecone seeding (15 RPM limit)...");

  try {
    const topicsRes = await pool.query(`
      SELECT t.id, t.name as topic_name, d.name as domain_name, c.content 
      FROM topics t
      JOIN domains d ON t.domain_id = d.id
      JOIN content c ON c.topic_id = t.id
      WHERE c.content IS NOT NULL AND c.content != ''
    `);

    const topics = topicsRes.rows;
    console.log(`📝 Found ${topics.length} topics. Seeding one by one with 5s delay...`);

    const index = pc.index(process.env.PINECONE_INDEX);
    const embedModel = genAI.getGenerativeModel({ model: "gemini-embedding-001" });

    for (let i = 0; i < topics.length; i++) {
      const topic = topics[i];
      console.log(`🔄 [${i + 1}/${topics.length}] Embedding: ${topic.topic_name}`);

      try {
        const textToEmbed = `Topic: ${topic.topic_name}\nDomain: ${topic.domain_name}\nContent: ${topic.content}`;
        const result = await embedModel.embedContent(textToEmbed);
        const embedding = result.embedding.values;

        await index.upsert([{
          id: `topic_${topic.id}`,
          values: embedding,
          metadata: {
            topic_id: topic.id, topic_name: topic.topic_name,
            domain: topic.domain_name, text: topic.content
          }
        }]);

        console.log(`✅ Success`);
        
        // Strictly obey the 15 RPM limit (1 request every 4 seconds) + buffer
        await delay(4500); 

      } catch (err) {
        if (err.message.includes('429')) {
             console.warn("⚠️ Rate limit hit. Waiting 60s...");
             await delay(60000);
             i--; // Retry
        } else {
             console.error(`❌ Error on ${topic.topic_name}:`, err.message);
        }
      }
      
      // Stop after 50 for this initial fix to prove it works
      if (i >= 49) {
          console.log("⏸ Pausing after first 50 topics for initial validation.");
          break;
      }
    }

    console.log("✨ Initial Pinecone seeding cycle completed!");
  } catch (err) {
    console.error("💥 Critical error during seeding:", err.message);
  } finally {
    await pool.end();
  }
}

seedPinecone();
