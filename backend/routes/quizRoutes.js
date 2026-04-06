import express from 'express';
import { addQuizzes, getQuizzesByTopic, submitQuizResult, getUserResults } from '../controllers/quizController.js';

const router = express.Router();

router.post('/', addQuizzes);
router.get('/topic/:topicId', getQuizzesByTopic);
router.post('/submit', submitQuizResult);
router.get('/results/user/:userId', getUserResults);

export default router;
