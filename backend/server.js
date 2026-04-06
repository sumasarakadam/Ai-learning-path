import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import { initDatabase } from './config/db.js';
import quizRoutes from './routes/quizRoutes.js';
import domainRoutes from './routes/domainRoutes.js';
import contentRoutes from './routes/contentRoutes.js';
import assignmentRoutes from './routes/assignmentRoutes.js';
import recommendationRoutes from './routes/recommendationRoutes.js';
import authRoutes from './routes/authRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import connectMongo from './config/mongo.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Diagnostic logging
app.use((req, res, next) => {
  if (req.method !== 'GET') {
    console.log(`${req.method} ${req.url}`, req.body);
  }
  next();
});

await initDatabase();
connectMongo().catch(err => console.error('MongoDB initial connection failed:', err.message));

app.use('/api/quizzes', quizRoutes);
app.use('/api/domains', domainRoutes);
app.use('/api/content', contentRoutes);
app.use('/api/assignments', assignmentRoutes);
app.use('/api/recommendations', recommendationRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/ai', aiRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'Server running' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});