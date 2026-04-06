import dotenv from 'dotenv';
dotenv.config();
import { searchTutorials } from './services/youtubeService.js';

async function test() {
  console.log('Testing YouTube Service...');
  console.log('API Key present:', !!process.env.YOUTUBE_API_KEY);
  const topic = 'Java Generics';
  console.log(`Searching for: ${topic}...`);
  try {
    const videos = await searchTutorials(topic);
    console.log('Videos found:', videos.length);
    if (videos.length > 0) {
      console.log('First video:', videos[0].title);
    } else {
      console.log('No videos returned. Check API Key or Quota.');
    }
  } catch (err) {
    console.error('Test failed:', err);
  }
}

test();
