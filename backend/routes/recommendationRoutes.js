import express from 'express';
import { getPerformanceMetrics, getRecommendations, getYoutubeTutorials } from '../controllers/recommendationController.js';

const router = express.Router();

router.get('/metrics/:userId', getPerformanceMetrics);
router.get('/user/:userId', getRecommendations);
router.get('/youtube/search', getYoutubeTutorials);

export default router;
