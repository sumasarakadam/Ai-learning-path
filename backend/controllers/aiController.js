import { GoogleGenerativeAI } from '@google/generative-ai';
import { Pinecone } from '@pinecone-database/pinecone';
import dotenv from 'dotenv';
import axios from 'axios';
import { query } from '../config/db.js';

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_APIKEY);
const pc = new Pinecone({
  apiKey: process.env.PINECONE_API_KEY,
});

export const getExplanation = async (req, res) => {
  const { domain, difficulty, question, correctAnswer, userAnswer } = req.body;

  try {
    // 1. RAG: Retrieve context from Pinecone
    let context = "";
    try {
      const index = pc.index(process.env.PINECONE_INDEX);
      const embedModel = genAI.getGenerativeModel({ model: "gemini-embedding-001" });
      const embedResult = await embedModel.embedContent(question);
      const embedding = embedResult.embedding.values;

      const queryResponse = await index.query({
        vector: embedding,
        topK: 3,
        includeMetadata: true,
        filter: { domain: domain }
      });

      context = queryResponse.matches
        .map(match => match.metadata.text)
        .join("\n\n");
    } catch (pineconeError) {
      console.warn("Pinecone retrieval failed, falling back to pure LLM:", pineconeError.message);
    }

    const prompt = `
      You are an expert AI Tutor. A student is learning "${domain}" at "${difficulty}" level.
      
      Question: ${question}
      Correct Answer: ${correctAnswer}
      Student's Answer: ${userAnswer}
      
      ${context ? `Use the following curriculum context to provide a specific next step:\n${context}` : ""}
      
      TASK:
      Provide a clear, technical, and encouraging explanation of why the correct answer is right. 
      If the student was wrong, explain why their answer was incorrect.
      Mention their journey since March 15 in the reasoning.
      
      Return as JSON ONLY:
      {
        "explanation": "concise explanation here",
        "keyConcepts": ["concept 1", "concept 2"]
      }
    `;

    let aiJson;
    if (process.env.OPENAI_API_KEY) {
      try {
        const apiKey = process.env.OPENAI_API_KEY;
        const isOpenRouter = apiKey.startsWith('sk-or-');
        const baseUrl = isOpenRouter ? 'https://openrouter.ai/api/v1/chat/completions' : 'https://api.openai.com/v1/chat/completions';
        const model = process.env.OPENAI_MODEL || (isOpenRouter ? 'openai/gpt-3.5-turbo' : 'gpt-4');
        
        const response = await axios.post(baseUrl, {
          model: model,
          messages: [{ role: 'system', content: 'You are a technical tutor. Return JSON only.' }, { role: 'user', content: prompt }],
        }, {
          headers: { 
            'Authorization': `Bearer ${apiKey}`, 
            'Content-Type': 'application/json',
            'HTTP-Referer': 'https://learning-optimizer.ai',
            'X-Title': 'Learning Optimizer'
          }
        });
        
        const content = response.data.choices[0].message.content;
        aiJson = JSON.parse(content.match(/\{[\s\S]*\}/)[0]);
        console.log('AI Explanation Generated via OpenRouter/OpenAI');
      } catch (oaErr) {
        console.warn('AI Explanation failed on OpenAI, falling back to Gemini:', oaErr.message);
      }
    }

    if (!aiJson) {
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash-8b" });
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      aiJson = jsonMatch ? JSON.parse(jsonMatch[0]) : JSON.parse(text);
      console.log('AI Explanation Generated via Gemini');
    }

    res.status(200).json(aiJson);
  } catch (error) {
    console.error('Error in getExplanation:', error);
    res.status(500).json({ error: 'Failed to generate AI explanation.' });
  }
};

export const getLearningMaterials = async (req, res) => {
  const { domain, difficulty } = req.params;
  try {
    const index = pc.index(process.env.PINECONE_INDEX);
    // Simple retrieval of top materials for a domain/difficulty
    // In a real RAG app, you'd use a dummy vector or a keyword search
    // Here we'll just mock it or use a default query
    res.status(200).json({ message: "Materials feature coming soon" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getChatResponse = async (req, res) => {
  const { message, history, userId } = req.body;
  let debugInfo = { openai: null, gemini: null, envKeys: { openai: !!process.env.OPENAI_API_KEY, gemini: !!process.env.GEMINI_APIKEY } };

  try {
    let userContext = "";
    const domains = ['Machine Learning', 'Data Science', 'JavaScript', 'Python', 'Java', 'SQL', 'JS'];
    const detectedDomainRaw = domains.find(d => message.toLowerCase().includes(d.toLowerCase()));
    const detectedDomain = (detectedDomainRaw === 'JS') ? 'JavaScript' : detectedDomainRaw;

    if (userId) {
      try {
        const statsResult = await query(
          `SELECT 
            AVG(CASE WHEN is_correct THEN 100 ELSE 0 END) as accuracy,
            COUNT(*) as total_attempts
           FROM quiz_results WHERE user_id = $1`,
          [userId]
        );
        
        let weakTopicsResult;
        if (detectedDomain) {
          weakTopicsResult = await query(
            `SELECT t.name, pm.accuracy 
             FROM performance_metrics pm 
             JOIN topics t ON pm.topic_id = t.id 
             JOIN domains d ON t.domain_id = d.id
             WHERE pm.user_id = $1 AND pm.accuracy < 60 AND d.name ILIKE $2
             ORDER BY pm.accuracy ASC 
             LIMIT 2`,
            [userId, `%${detectedDomain}%`]
          );
        } else {
          weakTopicsResult = await query(
            `SELECT t.name, pm.accuracy 
             FROM performance_metrics pm 
             JOIN topics t ON pm.topic_id = t.id 
             WHERE pm.user_id = $1 AND pm.accuracy < 60 
             ORDER BY pm.accuracy ASC 
             LIMIT 2`,
            [userId]
          );
        }

        const accuracy = Math.round(parseFloat(statsResult.rows[0]?.accuracy) || 0);
        const weakTopics = weakTopicsResult.rows.map(t => t.name).join(", ");
        
        if (detectedDomain) {
          userContext = `\n[STRICT CONTEXT: ${detectedDomain}]: ` +
            (weakTopics ? `Your specific weak areas in ${detectedDomain} are: ${weakTopics}. ` : `You have no recorded weak areas in ${detectedDomain} yet. `) +
            `MANDATORY: You are now an expert in ${detectedDomain} ONLY. DO NOT recommend Machine Learning, SQL, or Java if they are not the focus. ONLY give advice for ${detectedDomain}.`;
        } else {
          userContext = `\n[GENERAL CONTEXT]: Your overall accuracy is ${accuracy}%. ` +
            (weakTopics ? `Your weakest areas are: ${weakTopics}. ` : "You are still building your profile. ") +
            "Provide a clear recommendation based on these areas.";
        }
      } catch (dbErr) {
        console.warn('Failed to fetch user metrics for chat:', dbErr.message);
      }
    }

    let filteredHistory = (history || []).filter(h => {
      if (!detectedDomain) return true;
      const content = h.content.toLowerCase();
      const otherDomains = ['Python', 'Java', 'SQL', 'Machine Learning', 'Data Science'].filter(d => d.toLowerCase() !== detectedDomain.toLowerCase());
      // Special check for Java/JavaScript overlap in history filtering too
      if (detectedDomain.toLowerCase() === 'javascript') {
          return !otherDomains.some(d => content.includes(d.toLowerCase()) && !content.includes('javascript'));
      }
      return !otherDomains.some(d => content.includes(d.toLowerCase()));
    });

    let responseText;

    // Try OpenAI/OpenRouter first if available
    if (process.env.OPENAI_API_KEY) {
      try {
        const apiKey = process.env.OPENAI_API_KEY;
        const isOpenRouter = apiKey.startsWith('sk-or-');
        const baseUrl = isOpenRouter ? 'https://openrouter.ai/api/v1/chat/completions' : 'https://api.openai.com/v1/chat/completions';
        const model = process.env.OPENAI_MODEL || (isOpenRouter ? 'openai/gpt-3.5-turbo' : 'gpt-4');
        
        const messages = [
          { role: 'system', content: 'You are an expert AI Learning Coach. Be encouraging, technical, and extremely CLEAR AND SIMPLE. ' + userContext },
          ...filteredHistory.map(h => ({ role: h.role, content: h.content })),
          { role: 'user', content: message }
        ];

        const response = await axios.post(baseUrl, {
          model: model,
          messages: messages,
        }, {
          headers: { 
            'Authorization': `Bearer ${apiKey}`, 
            'Content-Type': 'application/json',
            'HTTP-Referer': 'https://learning-optimizer.ai',
            'X-Title': 'Learning Optimizer'
          },
          timeout: 10000 // 10s timeout
        });
        
        responseText = response.data.choices[0].message.content;
      } catch (oaErr) {
        debugInfo.openai = oaErr.message;
        console.warn('Chat failed on OpenAI:', oaErr.message);
      }
    }

    // Fallback to Gemini
    if (!responseText) {
      const geminiModels = ["gemini-3.1-flash-live-preview", "gemini-2.5-flash", "gemini-2.0-flash-lite", "gemini-1.5-flash-8b"];
      for (const modelName of geminiModels) {
        try {
          const apiKey = process.env.GEMINI_APIKEY;
          const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`;
          
          const prompt = "You are an expert AI Learning Coach. Be encouraging, technical, and extremely CLEAR AND SIMPLE. Use short sentences.\n" + 
            userContext + "\n\n" +
            filteredHistory.map(h => `${h.role === 'assistant' ? 'Coach' : 'Student'}: ${h.content}`).join('\n') +
            `\nStudent: ${message}\nCoach:`;

          const response = await axios.post(url, {
            contents: [{ parts: [{ text: prompt }] }]
          }, { timeout: 15000 }); // Increase timeout for reliable response

          if (response.data?.candidates?.[0]?.content?.parts?.[0]?.text) {
            responseText = response.data.candidates[0].content.parts[0].text;
            console.log(`Chat Response Generated via Gemini (${modelName} - Direct REST)`);
            break; // Success!
          }
        } catch (gemErr) {
          debugInfo.gemini = gemErr.response?.data || gemErr.message;
          console.warn(`Gemini ${modelName} failed:`, debugInfo.gemini?.error?.message || debugInfo.gemini);
        }
      }
    }

    // Final Fallback: Simple educational mock if everything else fails
    let isMock = false;
    if (!responseText) {
       responseText = "I'm currently having trouble connecting to my AI brain (All providers failed). However, I can tell you that Java is a versatile, object-oriented programming language used widely in enterprise applications. Let's try chatting again later!";
       isMock = true;
    }

    res.status(200).json({ 
      response: responseText,
      ...(isMock ? { debug: debugInfo } : {})
    });
  } catch (error) {
    console.error('Error in getChatResponse:', error);
    res.status(500).json({ 
      error: 'Failed to generate AI response.', 
      details: error.message,
      debug: debugInfo
    });
  }
};
