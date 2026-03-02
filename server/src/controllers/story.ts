import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import slugify from 'slugify';
import { AuthRequest } from '../middleware/auth';

const prisma = new PrismaClient();

export async function createStory(req: AuthRequest, res: Response) {
  try {
    const { title, content, excerpt, coverImageUrl, published } = req.body;
    let slug = slugify(title, { lower: true, strict: true });

    const existing = await prisma.story.findUnique({ where: { slug } });
    if (existing) slug = `${slug}-${Date.now()}`;

    const story = await prisma.story.create({
      data: {
        title, slug, content, excerpt, coverImageUrl,
        published,
        publishedAt: published ? new Date() : null,
      },
    });
    res.status(201).json(story);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create story' });
  }
}

export async function getPublishedStories(_req: Request, res: Response) {
  try {
    const stories = await prisma.story.findMany({
      where: { published: true },
      orderBy: { publishedAt: 'desc' },
    });
    res.json(stories);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch stories' });
  }
}

export async function getStoryBySlug(req: Request, res: Response) {
  try {
    const param = req.params.slug;
    // Try slug first, then fall back to ID lookup (for admin edit)
    let story = await prisma.story.findUnique({ where: { slug: param } });
    if (!story) {
      story = await prisma.story.findUnique({ where: { id: param } });
    }
    if (!story) {
      res.status(404).json({ error: 'Story not found' });
      return;
    }
    res.json(story);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch story' });
  }
}

export async function getAllStories(_req: Request, res: Response) {
  try {
    const stories = await prisma.story.findMany({
      orderBy: { createdAt: 'desc' },
    });
    res.json(stories);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch stories' });
  }
}

export async function updateStory(req: AuthRequest, res: Response) {
  try {
    const { title, ...rest } = req.body;
    const data: any = { ...rest };
    if (title) {
      data.title = title;
      data.slug = slugify(title, { lower: true, strict: true });
    }
    const story = await prisma.story.update({
      where: { id: req.params.id },
      data,
    });
    res.json(story);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update story' });
  }
}

export async function togglePublish(req: AuthRequest, res: Response) {
  try {
    const existing = await prisma.story.findUnique({ where: { id: req.params.id } });
    if (!existing) {
      res.status(404).json({ error: 'Story not found' });
      return;
    }
    const story = await prisma.story.update({
      where: { id: req.params.id },
      data: {
        published: !existing.published,
        publishedAt: !existing.published ? new Date() : null,
      },
    });
    res.json(story);
  } catch (error) {
    res.status(500).json({ error: 'Failed to toggle publish' });
  }
}

export async function deleteStory(req: AuthRequest, res: Response) {
  try {
    await prisma.story.delete({ where: { id: req.params.id } });
    res.json({ message: 'Story deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete story' });
  }
}
