import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/auth';

const prisma = new PrismaClient();

export async function createAnimal(req: AuthRequest, res: Response) {
  try {
    const animal = await prisma.animal.create({ data: req.body });
    res.status(201).json(animal);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create animal' });
  }
}

export async function getAnimals(req: Request, res: Response) {
  try {
    const { status, search } = req.query;
    const where: any = {};
    if (status && status !== 'ALL') where.status = status;
    else if (!status) where.status = 'AVAILABLE';
    if (search) {
      where.OR = [
        { name: { contains: search as string, mode: 'insensitive' } },
        { breed: { contains: search as string, mode: 'insensitive' } },
      ];
    }
    const animals = await prisma.animal.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });
    res.json(animals);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch animals' });
  }
}

export async function getAnimal(req: Request, res: Response) {
  try {
    const animal = await prisma.animal.findUnique({
      where: { id: req.params.id },
      include: {
        adoptionApplications: {
          select: { id: true, status: true, applicantName: true, createdAt: true },
          orderBy: { createdAt: 'desc' },
        },
      },
    });
    if (!animal) {
      res.status(404).json({ error: 'Animal not found' });
      return;
    }
    res.json(animal);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch animal' });
  }
}

export async function updateAnimal(req: AuthRequest, res: Response) {
  try {
    const animal = await prisma.animal.update({
      where: { id: req.params.id },
      data: req.body,
    });
    res.json(animal);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update animal' });
  }
}

export async function updateAnimalStatus(req: AuthRequest, res: Response) {
  try {
    const animal = await prisma.animal.update({
      where: { id: req.params.id },
      data: { status: req.body.status },
    });
    res.json(animal);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update status' });
  }
}

export async function deleteAnimal(req: AuthRequest, res: Response) {
  try {
    await prisma.animal.delete({ where: { id: req.params.id } });
    res.json({ message: 'Animal deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete animal' });
  }
}
