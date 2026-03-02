import { Router } from 'express';
import { createAdoption, getAllAdoptions, getMyAdoptions, getAdoption, updateAdoptionStatus } from '../controllers/adoption';
import { authenticate, adminOnly } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { createAdoptionSchema, updateAdoptionStatusSchema } from '../validators/adoption';

const router = Router();

router.post('/', authenticate, validate(createAdoptionSchema), createAdoption);
router.get('/', authenticate, adminOnly, getAllAdoptions);
router.get('/my', authenticate, getMyAdoptions);
router.get('/:id', authenticate, getAdoption);
router.patch('/:id/status', authenticate, adminOnly, validate(updateAdoptionStatusSchema), updateAdoptionStatus);

export default router;
