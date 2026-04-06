import express from 'express';
import { getContentByTopic } from '../controllers/contentController.js';

const router = express.Router();

router.get('/topic/:topicId', getContentByTopic);

export default router;
