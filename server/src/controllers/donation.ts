import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import Razorpay from 'razorpay';
import crypto from 'crypto';
import { AuthRequest } from '../middleware/auth';
import { env } from '../config/env';
import { sendEmail } from '../config/email';

const prisma = new PrismaClient();

let razorpay: Razorpay | null = null;
try {
  if (env.RAZORPAY_KEY_ID && env.RAZORPAY_KEY_SECRET) {
    razorpay = new Razorpay({
      key_id: env.RAZORPAY_KEY_ID,
      key_secret: env.RAZORPAY_KEY_SECRET,
    });
  }
} catch {
  console.log('Razorpay not configured');
}

export async function createOrder(req: AuthRequest, res: Response) {
  try {
    if (!razorpay) {
      res.status(503).json({ error: 'Payment service not configured' });
      return;
    }

    const { amount, donorName, donorEmail, donorPhone, message } = req.body;

    const order = await razorpay.orders.create({
      amount: Math.round(amount * 100),
      currency: 'INR',
      receipt: `donation_${Date.now()}`,
    });

    const donation = await prisma.donation.create({
      data: {
        amount,
        razorpayOrderId: order.id,
        donorName,
        donorEmail,
        donorPhone,
        message,
        donorId: req.user?.id || null,
      },
    });

    res.json({ orderId: order.id, donationId: donation.id, amount: order.amount, currency: order.currency });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create order' });
  }
}

export async function verifyPayment(req: Request, res: Response) {
  try {
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature, donorName, donorEmail, donorPhone, message } = req.body;

    const expectedSignature = crypto
      .createHmac('sha256', env.RAZORPAY_KEY_SECRET)
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest('hex');

    if (expectedSignature !== razorpaySignature) {
      await prisma.donation.updateMany({
        where: { razorpayOrderId },
        data: { status: 'FAILED' },
      });
      res.status(400).json({ error: 'Payment verification failed' });
      return;
    }

    const donation = await prisma.donation.updateMany({
      where: { razorpayOrderId },
      data: {
        razorpayPaymentId,
        razorpaySignature,
        status: 'PAID',
        donorName,
        donorEmail,
        donorPhone,
        message,
      },
    });

    if (donorEmail) {
      sendEmail(
        donorEmail,
        'Thank You for Your Donation - PawConnect',
        `<h2>Thank You!</h2>
         <p>Hi ${donorName || 'Kind Donor'},</p>
         <p>Your donation has been received successfully. Your generosity helps us rescue and care for stray dogs.</p>
         <p>Thank you for making a difference!</p>`
      );
    }

    res.json({ message: 'Payment verified successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to verify payment' });
  }
}

export async function getAllDonations(_req: Request, res: Response) {
  try {
    const donations = await prisma.donation.findMany({
      include: { donor: { select: { name: true, email: true } } },
      orderBy: { createdAt: 'desc' },
    });
    res.json(donations);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch donations' });
  }
}

export async function getMyDonations(req: AuthRequest, res: Response) {
  try {
    const donations = await prisma.donation.findMany({
      where: { donorId: req.user!.id },
      orderBy: { createdAt: 'desc' },
    });
    res.json(donations);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch donations' });
  }
}

export async function getDonationStats(_req: Request, res: Response) {
  try {
    const totalDonations = await prisma.donation.aggregate({
      where: { status: 'PAID' },
      _sum: { amount: true },
      _count: true,
    });
    res.json({
      totalAmount: totalDonations._sum.amount || 0,
      totalCount: totalDonations._count || 0,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
}
