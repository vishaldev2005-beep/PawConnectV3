import { z } from 'zod';

export const createAdoptionSchema = z.object({
  animalId: z.string(),
  applicantName: z.string().min(2),
  applicantEmail: z.string().email(),
  applicantPhone: z.string().min(10),
  address: z.string().min(5),
  reason: z.string().min(10),
  hasExperience: z.boolean().default(false),
  housingType: z.string().optional().nullable(),
});

export const updateAdoptionStatusSchema = z.object({
  status: z.enum(['PENDING', 'UNDER_REVIEW', 'APPROVED', 'REJECTED']),
});
