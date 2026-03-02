import { z } from 'zod';

export const createAnimalSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  breed: z.string().optional().nullable(),
  estimatedAge: z.string().optional().nullable(),
  gender: z.string().optional().nullable(),
  weight: z.number().optional().nullable(),
  color: z.string().optional().nullable(),
  healthStatus: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
  imageUrl: z.string().url().optional().nullable(),
  status: z.enum(['AVAILABLE', 'ADOPTION_PENDING', 'ADOPTED', 'IN_CARE']).optional(),
});

export const updateAnimalStatusSchema = z.object({
  status: z.enum(['AVAILABLE', 'ADOPTION_PENDING', 'ADOPTED', 'IN_CARE']),
});
