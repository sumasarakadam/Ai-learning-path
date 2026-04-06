import axios from 'axios';

const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY;
const YOUTUBE_API_URL = 'https://www.googleapis.com/youtube/v3/search';

/**
 * Searches YouTube for educational videos based on a topic query.
 * @param {string} topic - The learning topic (e.g., "Closure in JavaScript")
 * @returns {Promise<Array>} - Array of video objects {id, title, thumbnail, description}
 */
export const searchTutorials = async (topic) => {
  if (!YOUTUBE_API_KEY) {
    console.warn('YOUTUBE_API_KEY is missing. Skipping YouTube fetch.');
    return [];
  }

  try {
    const response = await axios.get(YOUTUBE_API_URL, {
      params: {
        part: 'snippet',
        q: topic,
        maxResults: 3,
        type: 'video',
        videoEmbeddable: 'true',
        key: YOUTUBE_API_KEY
      }
    });

    console.log(`YouTube Search: Found ${response.data.items.length} videos for "${topic}"`);

    return response.data.items.map(item => ({
      videoId: item.id.videoId,
      title: item.snippet.title,
      thumbnail: item.snippet.thumbnails.high.url,
      channel: item.snippet.channelTitle,
      description: item.snippet.description
    }));
  } catch (error) {
    console.error('YouTube API Search Failed for topic:', topic);
    console.error('Error Details:', error.response?.data?.error || error.message);
    return [];
  }
};
