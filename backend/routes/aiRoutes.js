import express from 'express';
import { getExplanation, getLearningMaterials, getChatResponse } from '../controllers/aiController.js';

const router = express.Router();

router.post('/explain', getExplanation);
router.post('/chat', getChatResponse);
router.get('/materials/:domain/:difficulty', getLearningMaterials);

export default router;
