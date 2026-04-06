import dotenv from 'dotenv';
dotenv.config();
import axios from 'axios';

async function testOpenRouter() {
  console.log('Testing OpenRouter/OpenAI Service...');
  const apiKey = process.env.OPENAI_API_KEY;
  console.log('API Key present:', !!apiKey);
  if (!apiKey) return;

  const isOpenRouter = apiKey.startsWith('sk-or-');
  const baseUrl = isOpenRouter ? 'https://openrouter.ai/api/v1/chat/completions' : 'https://api.openai.com/v1/chat/completions';
  const model = process.env.OPENAI_MODEL || (isOpenRouter ? 'openai/gpt-3.5-turbo' : 'gpt-4');

  console.log(`Using BaseURL: ${baseUrl}, Model: ${model}`);

  try {
    const response = await axios.post(baseUrl, {
      model: model,
      messages: [{ role: 'user', content: 'Say hello and tell me you are ready.' }],
    }, {
      headers: { 
        'Authorization': `Bearer ${apiKey}`, 
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://learning-optimizer.ai',
        'X-Title': 'Learning Optimizer'
      }
    });
    console.log('Response:', response.data.choices[0].message.content);
  } catch (err) {
    console.error('OpenRouter Test Failed:', err.response?.data || err.message);
  }
}

testOpenRouter();
