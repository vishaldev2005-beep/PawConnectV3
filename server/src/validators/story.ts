import { z } from 'zod';

export const createStorySchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters'),
  content: z.string().min(10, 'Content is required'),
  excerpt: z.string().optional().nullable(),
  coverImageUrl: z.string().url().optional().nullable(),
  published: z.boolean().default(false),
});

export const updateStorySchema = z.object({
  title: z.string().min(3).optional(),
  content: z.string().min(10).optional(),
  excerpt: z.string().optional().nullable(),
  coverImageUrl: z.string().url().optional().nullable(),
  published: z.boolean().optional(),
});
