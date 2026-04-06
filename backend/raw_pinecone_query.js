import { Pinecone } from '@pinecone-database/pinecone';
import dotenv from 'dotenv';
dotenv.config();

const pc = new Pinecone({
  apiKey: process.env.PINECONE_API_KEY,
});

async function rawQuery() {
  try {
    const indexName = process.env.PINECONE_INDEX;
    const index = pc.index(indexName);
    
    console.log(`Checking for ANY vectors in ${indexName}`);
    
    const queryResponse = await index.query({
      vector: Array(768).fill(0.1), // Dummy vector
      topK: 1,
      includeMetadata: true
    });
    
    console.log('Results:', JSON.stringify(queryResponse.matches, null, 2));
    
  } catch (err) {
    console.error('Error:', err.message);
  }
}

rawQuery();
