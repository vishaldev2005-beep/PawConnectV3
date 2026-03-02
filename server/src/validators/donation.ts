import { z } from 'zod';

export const createOrderSchema = z.object({
  amount: z.number().min(1, 'Amount must be at least 1'),
  donorName: z.string().optional().nullable(),
  donorEmail: z.string().email().optional().nullable(),
  donorPhone: z.string().optional().nullable(),
  message: z.string().optional().nullable(),
});

export const verifyPaymentSchema = z.object({
  razorpayOrderId: z.string(),
  razorpayPaymentId: z.string(),
  razorpaySignature: z.string(),
  donorName: z.string().optional().nullable(),
  donorEmail: z.string().email().optional().nullable(),
  donorPhone: z.string().optional().nullable(),
  message: z.string().optional().nullable(),
});
