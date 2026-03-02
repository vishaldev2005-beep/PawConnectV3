import { Router } from 'express';
import { createReport, getAllReports, getMyReports, getReport, trackReport, updateReportStatus, linkAnimal, deleteReport } from '../controllers/report';
import { authenticate, adminOnly } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { createReportSchema, updateReportStatusSchema, linkAnimalSchema } from '../validators/report';

const router = Router();

router.post('/', authenticate, validate(createReportSchema), createReport);
router.get('/', authenticate, adminOnly, getAllReports);
router.get('/my', authenticate, getMyReports);
router.get('/track/:caseId', trackReport);
router.get('/:id', authenticate, getReport);
router.patch('/:id/status', authenticate, adminOnly, validate(updateReportStatusSchema), updateReportStatus);
router.patch('/:id/link-animal', authenticate, adminOnly, validate(linkAnimalSchema), linkAnimal);
router.delete('/:id', authenticate, adminOnly, deleteReport);

export default router;
