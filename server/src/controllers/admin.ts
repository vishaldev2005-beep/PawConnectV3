import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function getStats(_req: Request, res: Response) {
  try {
    const [
      totalReports, pendingReports, rescuedReports,
      totalAnimals, availableAnimals, adoptedAnimals,
      totalAdoptions, pendingAdoptions,
      totalSurrenders, pendingSurrenders,
      donationStats,
      totalStories,
      recentReports, recentAdoptions, recentDonations,
    ] = await Promise.all([
      prisma.strayReport.count(),
      prisma.strayReport.count({ where: { status: 'PENDING' } }),
      prisma.strayReport.count({ where: { status: 'RESCUED' } }),
      prisma.animal.count(),
      prisma.animal.count({ where: { status: 'AVAILABLE' } }),
      prisma.animal.count({ where: { status: 'ADOPTED' } }),
      prisma.adoptionApplication.count(),
      prisma.adoptionApplication.count({ where: { status: 'PENDING' } }),
      prisma.surrenderRequest.count(),
      prisma.surrenderRequest.count({ where: { status: 'PENDING' } }),
      prisma.donation.aggregate({ where: { status: 'PAID' }, _sum: { amount: true }, _count: true }),
      prisma.story.count({ where: { published: true } }),
      prisma.strayReport.findMany({
        take: 5, orderBy: { createdAt: 'desc' },
        select: { id: true, caseId: true, status: true, createdAt: true, address: true },
      }),
      prisma.adoptionApplication.findMany({
        take: 5, orderBy: { createdAt: 'desc' },
        select: { id: true, applicantName: true, status: true, createdAt: true, animal: { select: { name: true } } },
      }),
      prisma.donation.findMany({
        take: 5, orderBy: { createdAt: 'desc' }, where: { status: 'PAID' },
        select: { id: true, amount: true, donorName: true, createdAt: true },
      }),
    ]);

    res.json({
      reports: { total: totalReports, pending: pendingReports, rescued: rescuedReports },
      animals: { total: totalAnimals, available: availableAnimals, adopted: adoptedAnimals },
      adoptions: { total: totalAdoptions, pending: pendingAdoptions },
      surrenders: { total: totalSurrenders, pending: pendingSurrenders },
      donations: { totalAmount: donationStats._sum.amount || 0, totalCount: donationStats._count || 0 },
      stories: { published: totalStories },
      recent: { reports: recentReports, adoptions: recentAdoptions, donations: recentDonations },
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
}
