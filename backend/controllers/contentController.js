import { query } from '../config/db.js';

export const getContentByTopic = async (req, res) => {
  const { topicId } = req.params;
  try {
    const result = await query(
      `SELECT c.*, t.name as topic_name, t.domain_id 
       FROM content c 
       JOIN topics t ON c.topic_id = t.id 
       WHERE c.topic_id = $1 
       ORDER BY c.created_at ASC`,
      [topicId]
    );
    res.status(200).json({
      message: 'Content fetched successfully',
      data: result.rows
    });
  } catch (error) {
    console.error('Error fetching content:', error);
    res.status(500).json({ error: 'Internal server error while fetching content.' });
  }
};
