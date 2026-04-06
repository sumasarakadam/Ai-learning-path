import { Pinecone } from '@pinecone-database/pinecone';
import dotenv from 'dotenv';
dotenv.config();

const pc = new Pinecone({
  apiKey: process.env.PINECONE_API_KEY,
});

async function checkIndex() {
  try {
    const indexName = process.env.PINECONE_INDEX;
    console.log(`Checking index: ${indexName}`);
    const index = pc.index(indexName);
    const stats = await index.describeIndexStats();
    console.log('Index Stats:', JSON.stringify(stats, null, 2));
  } catch (err) {
    console.error('Error checking index stats:', err.message);
  }
}

checkIndex();
