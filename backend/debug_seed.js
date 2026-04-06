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

async function debugSeed() {
  try {
    const topicsRes = await pool.query("SELECT t.id, t.name as topic_name, d.name as domain_name, c.content FROM topics t JOIN domains d ON t.domain_id = d.id JOIN content c ON c.topic_id = t.id WHERE c.content IS NOT NULL AND c.content != '' LIMIT 5");
    const topics = topicsRes.rows;
    const index = pc.index(process.env.PINECONE_INDEX);
    const embedModel = genAI.getGenerativeModel({ model: "gemini-embedding-001" });

    const requests = topics.map(topic => {
      const text = `Topic: ${topic.topic_name}\nDomain: ${topic.domain_name}\nContent: ${topic.content}`;
      return { content: { parts: [{ text }] } };
    });

    console.log("Calling batchEmbedContents...");
    const embedResults = await embedModel.batchEmbedContents({ requests });
    console.log("FULL RESPONSE:", JSON.stringify(embedResults, null, 2));

    if (!embedResults || !embedResults.embeddings || embedResults.embeddings.length === 0) {
      console.log("No embeddings found in response.");
      return;
    }

    const vectors = topics.map((t, i) => ({
      id: `topic_${t.id}`,
      values: embedResults.embeddings[i].values,
      metadata: { topic_id: t.id, topic_name: t.topic_name, domain: t.domain_name, text: t.content }
    }));

    console.log("Upserting to Pinecone...");
    const upsertRes = await index.upsert(vectors);
    console.log("Upsert Response:", JSON.stringify(upsertRes, null, 2));

  } catch (err) {
    console.error("DEBUG ERROR:", err.message, err.stack);
  } finally {
    await pool.end();
  }
}
debugSeed();
