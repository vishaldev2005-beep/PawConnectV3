import { z } from 'zod';

export const createSurrenderSchema = z.object({
  ownerName: z.string().min(2),
  ownerEmail: z.string().email(),
  ownerPhone: z.string().min(10),
  dogName: z.string().min(1),
  dogBreed: z.string().optional().nullable(),
  dogAge: z.string().optional().nullable(),
  reason: z.string().min(10),
  imageUrl: z.string().url().optional().nullable(),
});

export const updateSurrenderStatusSchema = z.object({
  status: z.enum(['PENDING', 'ACCEPTED', 'REJECTED', 'COMPLETED']),
});
