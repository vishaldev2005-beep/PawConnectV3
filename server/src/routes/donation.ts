import { Router } from 'express';
import { createOrder, verifyPayment, getAllDonations, getMyDonations, getDonationStats } from '../controllers/donation';
import { authenticate, adminOnly, optionalAuth } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { createOrderSchema, verifyPaymentSchema } from '../validators/donation';

const router = Router();

router.post('/create-order', optionalAuth, validate(createOrderSchema), createOrder);
router.post('/verify', validate(verifyPaymentSchema), verifyPayment);
router.get('/', authenticate, adminOnly, getAllDonations);
router.get('/my', authenticate, getMyDonations);
router.get('/stats', authenticate, adminOnly, getDonationStats);

export default router;
