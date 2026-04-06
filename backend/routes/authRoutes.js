import express from 'express';
import { register, login, updateProfile, changePassword } from '../controllers/authController.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.patch('/update-profile', updateProfile);
router.post('/change-password', changePassword);

export default router;
