import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/auth';
import { sendEmail } from '../config/email';

const prisma = new PrismaClient();

export async function createSurrender(req: AuthRequest, res: Response) {
  try {
    const surrender = await prisma.surrenderRequest.create({
      data: { ...req.body, requesterId: req.user!.id },
    });
    res.status(201).json(surrender);
  } catch (error) {
    res.status(500).json({ error: 'Failed to submit surrender request' });
  }
}

export async function getAllSurrenders(_req: Request, res: Response) {
  try {
    const surrenders = await prisma.surrenderRequest.findMany({
      include: { requester: { select: { name: true, email: true } } },
      orderBy: { createdAt: 'desc' },
    });
    res.json(surrenders);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch surrenders' });
  }
}

export async function getMySurrenders(req: AuthRequest, res: Response) {
  try {
    const surrenders = await prisma.surrenderRequest.findMany({
      where: { requesterId: req.user!.id },
      orderBy: { createdAt: 'desc' },
    });
    res.json(surrenders);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch surrenders' });
  }
}

export async function getSurrender(req: AuthRequest, res: Response) {
  try {
    const surrender = await prisma.surrenderRequest.findUnique({
      where: { id: req.params.id },
      include: { requester: { select: { name: true, email: true, phone: true } } },
    });
    if (!surrender) {
      res.status(404).json({ error: 'Surrender request not found' });
      return;
    }
    res.json(surrender);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch surrender' });
  }
}

export async function updateSurrenderStatus(req: AuthRequest, res: Response) {
  try {
    const { status } = req.body;
    const surrender = await prisma.surrenderRequest.update({
      where: { id: req.params.id },
      data: { status },
    });

    sendEmail(
      surrender.ownerEmail,
      `Surrender Request ${status} - PawConnect`,
      `<h2>Surrender Request Update</h2>
       <p>Hi ${surrender.ownerName},</p>
       <p>Your surrender request for <strong>${surrender.dogName}</strong> has been <strong>${status.toLowerCase()}</strong>.</p>
       ${status === 'ACCEPTED' ? '<p>Please bring your dog to our facility. We will take good care of them.</p>' : ''}
       ${status === 'REJECTED' ? '<p>We are unable to accept your surrender at this time. Please contact us for alternatives.</p>' : ''}`
    );

    res.json(surrender);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update status' });
  }
}
