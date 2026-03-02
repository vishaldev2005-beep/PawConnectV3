import { Router } from 'express';
import { createAnimal, getAnimals, getAnimal, updateAnimal, updateAnimalStatus, deleteAnimal } from '../controllers/animal';
import { authenticate, adminOnly } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { createAnimalSchema, updateAnimalStatusSchema } from '../validators/animal';

const router = Router();

router.post('/', authenticate, adminOnly, validate(createAnimalSchema), createAnimal);
router.get('/', getAnimals);
router.get('/:id', getAnimal);
router.put('/:id', authenticate, adminOnly, validate(createAnimalSchema), updateAnimal);
router.patch('/:id/status', authenticate, adminOnly, validate(updateAnimalStatusSchema), updateAnimalStatus);
router.delete('/:id', authenticate, adminOnly, deleteAnimal);

export default router;
