import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function generateCaseId(): Promise<string> {
  const year = new Date().getFullYear();
  const startOfYear = new Date(year, 0, 1);
  const endOfYear = new Date(year + 1, 0, 1);

  const count = await prisma.strayReport.count({
    where: {
      createdAt: {
        gte: startOfYear,
        lt: endOfYear,
      },
    },
  });

  const number = (count + 1).toString().padStart(5, '0');
  return `PAW-${year}-${number}`;
}
