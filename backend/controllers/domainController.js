import { query } from '../config/db.js';

export const getDomains = async (req, res) => {
  try {
    const result = await query('SELECT * FROM domains ORDER BY name ASC');
    res.status(200).json({
      message: 'Domains fetched successfully',
      data: result.rows
    });
  } catch (error) {
    console.error('Error fetching domains:', error);
    res.status(500).json({ error: 'Internal server error while fetching domains.' });
  }
};

export const getTopicsByDomain = async (req, res) => {
  const { domainId } = req.params;
  try {
    const result = await query(
      'SELECT * FROM topics WHERE domain_id = $1 ORDER BY id ASC',
      [domainId]
    );
    res.status(200).json({
      message: 'Topics fetched successfully',
      data: result.rows
    });
  } catch (error) {
    console.error('Error fetching topics:', error);
    res.status(500).json({ error: 'Internal server error while fetching topics.' });
  }
};
