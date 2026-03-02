import { Router } from 'express';
import { createSurrender, getAllSurrenders, getMySurrenders, getSurrender, updateSurrenderStatus } from '../controllers/surrender';
import { authenticate, adminOnly } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { createSurrenderSchema, updateSurrenderStatusSchema } from '../validators/surrender';

const router = Router();

router.post('/', authenticate, validate(createSurrenderSchema), createSurrender);
router.get('/', authenticate, adminOnly, getAllSurrenders);
router.get('/my', authenticate, getMySurrenders);
router.get('/:id', authenticate, getSurrender);
router.patch('/:id/status', authenticate, adminOnly, validate(updateSurrenderStatusSchema), updateSurrenderStatus);

export default router;
