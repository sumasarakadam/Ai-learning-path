import express from 'express';
import { startAssignment, submitAssignment, submitFeedback } from '../controllers/assignmentController.js';

const router = express.Router();

// Note: In a full implementation, you would add verifyToken middleware here
router.post('/start', startAssignment);
router.post('/submit', submitAssignment);
router.post('/feedback', submitFeedback);

export default router;
