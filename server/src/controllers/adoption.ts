import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/auth';
import { sendEmail } from '../config/email';

const prisma = new PrismaClient();

export async function createAdoption(req: AuthRequest, res: Response) {
  try {
    const { animalId } = req.body;

    const animal = await prisma.animal.findUnique({ where: { id: animalId } });
    if (!animal || animal.status !== 'AVAILABLE') {
      res.status(400).json({ error: 'Animal is not available for adoption' });
      return;
    }

    const application = await prisma.adoptionApplication.create({
      data: { ...req.body, applicantId: req.user!.id },
      include: { animal: { select: { name: true } } },
    });

    await prisma.animal.update({
      where: { id: animalId },
      data: { status: 'ADOPTION_PENDING' },
    });

    res.status(201).json(application);
  } catch (error) {
    res.status(500).json({ error: 'Failed to submit application' });
  }
}

export async function getAllAdoptions(_req: Request, res: Response) {
  try {
    const applications = await prisma.adoptionApplication.findMany({
      include: {
        animal: { select: { id: true, name: true, imageUrl: true } },
        applicant: { select: { name: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json(applications);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch applications' });
  }
}

export async function getMyAdoptions(req: AuthRequest, res: Response) {
  try {
    const applications = await prisma.adoptionApplication.findMany({
      where: { applicantId: req.user!.id },
      include: { animal: { select: { id: true, name: true, imageUrl: true } } },
      orderBy: { createdAt: 'desc' },
    });
    res.json(applications);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch applications' });
  }
}

export async function getAdoption(req: AuthRequest, res: Response) {
  try {
    const application = await prisma.adoptionApplication.findUnique({
      where: { id: req.params.id },
      include: {
        animal: true,
        applicant: { select: { name: true, email: true, phone: true } },
      },
    });
    if (!application) {
      res.status(404).json({ error: 'Application not found' });
      return;
    }
    res.json(application);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch application' });
  }
}

export async function updateAdoptionStatus(req: AuthRequest, res: Response) {
  try {
    const { status } = req.body;
    const application = await prisma.adoptionApplication.update({
      where: { id: req.params.id },
      data: { status },
      include: { animal: { select: { id: true, name: true } } } as any,
    });

    if (status === 'APPROVED') {
      await prisma.animal.update({
        where: { id: application.animalId },
        data: { status: 'ADOPTED' },
      });
    } else if (status === 'REJECTED') {
      const otherPending = await prisma.adoptionApplication.count({
        where: { animalId: application.animalId, status: 'PENDING', id: { not: application.id } },
      });
      if (otherPending === 0) {
        await prisma.animal.update({
          where: { id: application.animalId },
          data: { status: 'AVAILABLE' },
        });
      }
    }

    sendEmail(
      application.applicantEmail,
      `Adoption Application ${status} - PawConnect`,
      `<h2>Adoption Application Update</h2>
       <p>Hi ${application.applicantName},</p>
       <p>Your adoption application for <strong>${application.animal.name}</strong> has been <strong>${status.toLowerCase()}</strong>.</p>
       ${status === 'APPROVED' ? '<p>Congratulations! We will contact you shortly with next steps.</p>' : ''}
       ${status === 'REJECTED' ? '<p>We appreciate your interest. Please feel free to apply for other animals.</p>' : ''}`
    );

    res.json(application);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update status' });
  }
}
