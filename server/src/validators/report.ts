import { z } from 'zod';

export const createReportSchema = z.object({
  description: z.string().min(10, 'Description must be at least 10 characters'),
  imageUrl: z.string().url().optional().nullable(),
  latitude: z.number(),
  longitude: z.number(),
  address: z.string().optional().nullable(),
});

export const updateReportStatusSchema = z.object({
  status: z.enum(['PENDING', 'VERIFIED', 'IN_PROGRESS', 'IN_MEDICAL_CARE', 'RESCUED', 'CLOSED']),
});

export const linkAnimalSchema = z.object({
  animalId: z.string(),
});
