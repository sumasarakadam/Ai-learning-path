import axios from 'axios';
import dotenv from 'dotenv';
dotenv.config();

async function directUpsert() {
  const apiKey = process.env.PINECONE_API_KEY;
  // Use the base URL discovered from the listIndexes call or the one in .env if it matches
  // From our previous listIndexes call, the host for 'learning' index should be discoverable.
  // Actually, I'll use the one from the dashboard if it was there.
  // Let's use the one we saw in .env but check if it's still valid.
  const host = "learning-3jpauhe.svc.aped-4627-b74a.pinecone.io"; 
  
  console.log(`📡 Attempting direct upsert to https://${host}`);
  
  try {
    const res = await axios.post(`https://${host}/vectors/upsert`, {
      vectors: [{
        id: "test_direct",
        values: Array(768).fill(0.1),
        metadata: { test: true }
      }]
    }, {
      headers: {
        'Api-Key': apiKey,
        'Content-Type': 'application/json'
      }
    });
    console.log('Direct Upsert Success:', res.data);
  } catch (err) {
    console.error('Direct Upsert Failed:', err.response?.data || err.message);
  }
}

directUpsert();
