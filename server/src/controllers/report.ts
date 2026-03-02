import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/auth';
import { generateCaseId } from '../utils/caseIdGenerator';
import { sendEmail } from '../config/email';

const prisma = new PrismaClient();

export async function createReport(req: AuthRequest, res: Response) {
  try {
    const caseId = await generateCaseId();
    const report = await prisma.strayReport.create({
      data: {
        ...req.body,
        caseId,
        reporterId: req.user!.id,
      },
      include: { reporter: { select: { name: true, email: true } } },
    });

    sendEmail(
      report.reporter.email,
      'Stray Report Submitted - PawConnect',
      `<h2>Report Submitted Successfully</h2>
       <p>Hi ${report.reporter.name},</p>
       <p>Your stray report has been submitted with Case ID: <strong>${report.caseId}</strong></p>
       <p>You can track your report using this case ID on our website.</p>
       <p>Thank you for helping a stray!</p>`
    );

    res.status(201).json(report);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create report' });
  }
}

export async function getAllReports(_req: Request, res: Response) {
  try {
    const reports = await prisma.strayReport.findMany({
      include: {
        reporter: { select: { name: true, email: true } },
        animal: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json(reports);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch reports' });
  }
}

export async function getMyReports(req: AuthRequest, res: Response) {
  try {
    const reports = await prisma.strayReport.findMany({
      where: { reporterId: req.user!.id },
      include: { animal: { select: { id: true, name: true } } },
      orderBy: { createdAt: 'desc' },
    });
    res.json(reports);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch reports' });
  }
}

export async function getReport(req: AuthRequest, res: Response) {
  try {
    const report = await prisma.strayReport.findUnique({
      where: { id: req.params.id },
      include: {
        reporter: { select: { name: true, email: true, phone: true } },
        animal: true,
      },
    });
    if (!report) {
      res.status(404).json({ error: 'Report not found' });
      return;
    }
    res.json(report);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch report' });
  }
}

export async function trackReport(req: Request, res: Response) {
  try {
    const report = await prisma.strayReport.findUnique({
      where: { caseId: req.params.caseId },
      select: {
        id: true, caseId: true, description: true, imageUrl: true,
        address: true, status: true, createdAt: true, updatedAt: true,
        animal: { select: { id: true, name: true, status: true, imageUrl: true } },
      },
    });
    if (!report) {
      res.status(404).json({ error: 'Case not found' });
      return;
    }
    res.json(report);
  } catch (error) {
    res.status(500).json({ error: 'Failed to track report' });
  }
}

export async function updateReportStatus(req: AuthRequest, res: Response) {
  try {
    const report = await prisma.strayReport.update({
      where: { id: req.params.id },
      data: { status: req.body.status },
      include: { reporter: { select: { name: true, email: true } } },
    });

    sendEmail(
      report.reporter.email,
      `Report Status Updated - ${report.caseId}`,
      `<h2>Report Status Update</h2>
       <p>Hi ${report.reporter.name},</p>
       <p>Your report <strong>${report.caseId}</strong> status has been updated to: <strong>${report.status}</strong></p>`
    );

    res.json(report);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update status' });
  }
}

export async function linkAnimal(req: AuthRequest, res: Response) {
  try {
    const report = await prisma.strayReport.update({
      where: { id: req.params.id },
      data: { animalId: req.body.animalId },
      include: { animal: true },
    });
    res.json(report);
  } catch (error) {
    res.status(500).json({ error: 'Failed to link animal' });
  }
}

export async function deleteReport(req: AuthRequest, res: Response) {
  try {
    await prisma.strayReport.delete({ where: { id: req.params.id } });
    res.json({ message: 'Report deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete report' });
  }
}
