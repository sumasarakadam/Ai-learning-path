import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_APIKEY);

async function testEmbed() {
  try {
    const model = genAI.getGenerativeModel({ model: "text-embedding-004" });
    const result = await model.embedContent({
      content: { parts: [{ text: "Testing 3072 dimensionality" }] },
      outputDimensionality: 3072
    });
    console.log('Embedding dimension:', result.embedding.values.length);
  } catch (err) {
    console.error('Error with text-embedding-004:', err.message);
  }
}

testEmbed();
