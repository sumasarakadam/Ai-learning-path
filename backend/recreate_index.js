import { Pinecone } from '@pinecone-database/pinecone';
import dotenv from 'dotenv';
dotenv.config();

const pc = new Pinecone({
  apiKey: process.env.PINECONE_API_KEY,
});

async function recreateIndex() {
  const indexName = process.env.PINECONE_INDEX;
  console.log(`🚀 Starting index recreation for: ${indexName}`);

  try {
    // 1. Delete existing index
    console.log(`🗑️ Deleting index ${indexName}...`);
    try {
      await pc.deleteIndex(indexName);
      console.log(`✅ Index ${indexName} deleted.`);
    } catch (e) {
      console.warn(`⚠️ Index ${indexName} not found or could not be deleted:`, e.message);
    }

    // 2. Wait for deletion to propagate (optional but recommended)
    console.log("⏳ Waiting for deletion to finalize...");
    await new Promise(resolve => setTimeout(resolve, 10000));

    // 3. Create new index with 768 dimensions
    console.log(`🆕 Creating new index ${indexName} with 768 dimensions...`);
    await pc.createIndex({
      name: indexName,
      dimension: 768,
      metric: 'cosine',
      spec: {
        serverless: {
          cloud: 'aws',
          region: 'us-east-1'
        }
      }
    });
    console.log(`✨ Index ${indexName} created successfully with 768 dimensions!`);
    
    console.log("⏳ Waiting for index to be ready...");
    // The createIndex call returns once the request is accepted, but the index takes a minute to be ready.
    // We'll trust the process and let the user know they can run the seed script next.
  } catch (err) {
    console.error(`❌ Failed to recreate index:`, err.message);
    if (err.message.includes('ALREADY_EXISTS')) {
      console.log('Index already exists. Skipping creation.');
    }
  }
}

recreateIndex();
