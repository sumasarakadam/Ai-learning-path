import express from 'express';
import { getNotifications, markAsRead } from '../controllers/notificationController.js';

const router = express.Router();

router.get('/:userId', getNotifications);
router.patch('/:notificationId/read', markAsRead);

export default router;
