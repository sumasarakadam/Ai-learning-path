import { Pinecone } from '@pinecone-database/pinecone';
import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_APIKEY);
const pc = new Pinecone({
  apiKey: process.env.PINECONE_API_KEY,
});

async function testQuery() {
  const topic = "Advanced Python Architecture";
  const domain = "Python";
  
  try {
    // For 7.1.0 SDK, we'll use the direct API approach for verification too since it's most reliable
    const host = "learning-final-3jpauhe.svc.aped-4627-b74a.pinecone.io";
    const apiKey = process.env.PINECONE_API_KEY;
    
    console.log(`Testing query for: ${topic} in ${domain}`);
    
    // 1. Embed topic
    const embedModel = genAI.getGenerativeModel({ model: "gemini-embedding-001" });
    const embedResult = await embedModel.embedContent(topic);
    const embedding = embedResult.embedding.values;
    
    // 2. Query Pinecone via Direct API
    console.log(`📡 Querying https://${host}...`);
    const queryResponse = await axios.post(`https://${host}/query`, {
      vector: embedding,
      topK: 5,
      includeMetadata: true
    }, {
      headers: { 'Api-Key': apiKey, 'Content-Type': 'application/json' }
    });
    
    const matches = queryResponse.data.matches || [];
    console.log(`Found ${matches.length} matches.`);
    matches.forEach((match, i) => {
      console.log(`Match ${i+1}: ${match.metadata?.topic_name} (Score: ${match.score})`);
      console.log(`Content Snapshot: ${match.metadata?.text?.substring(0, 100)}...`);
    });
    
  } catch (err) {
    console.error('Error during test query:', err.message);
  }
}

testQuery();
