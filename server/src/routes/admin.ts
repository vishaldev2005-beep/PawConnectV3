import { Router } from 'express';
import { getStats } from '../controllers/admin';
import { authenticate, adminOnly } from '../middleware/auth';

const router = Router();

router.get('/stats', authenticate, adminOnly, getStats);

export default router;
