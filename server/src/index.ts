import express from 'express';
import cors from 'cors';
import { env } from './config/env';
import { errorHandler } from './middleware/errorHandler';

import authRoutes from './routes/auth';
import reportRoutes from './routes/report';
import animalRoutes from './routes/animal';
import adoptionRoutes from './routes/adoption';
import surrenderRoutes from './routes/surrender';
import donationRoutes from './routes/donation';
import storyRoutes from './routes/story';
import adminRoutes from './routes/admin';
import chatRoutes from './routes/chat';

const app = express();

app.use(cors({ origin: 'http://localhost:3000', credentials: true }));
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/animals', animalRoutes);
app.use('/api/adoptions', adoptionRoutes);
app.use('/api/surrenders', surrenderRoutes);
app.use('/api/donations', donationRoutes);
app.use('/api/stories', storyRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/chat', chatRoutes);

app.use(errorHandler);

app.listen(env.PORT, () => {
  console.log(`Server running on http://localhost:${env.PORT}`);
});
