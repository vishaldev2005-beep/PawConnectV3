import { Router } from 'express';
import { createStory, getPublishedStories, getStoryBySlug, getAllStories, updateStory, togglePublish, deleteStory } from '../controllers/story';
import { authenticate, adminOnly } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { createStorySchema, updateStorySchema } from '../validators/story';

const router = Router();

router.post('/', authenticate, adminOnly, validate(createStorySchema), createStory);
router.get('/', getPublishedStories);
router.get('/admin/all', authenticate, adminOnly, getAllStories);
router.get('/:slug', getStoryBySlug);
router.put('/:id', authenticate, adminOnly, validate(updateStorySchema), updateStory);
router.patch('/:id/publish', authenticate, adminOnly, togglePublish);
router.delete('/:id', authenticate, adminOnly, deleteStory);

export default router;
