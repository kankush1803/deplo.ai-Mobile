import { Router } from 'express';
import { z } from 'zod';
import { validationMiddleware } from '../middleware/validation.middleware';
import { authMiddleware, requireAuth } from '../middleware/auth.middleware';
import { prisma } from '../utils/prisma';

const router = Router();

const projectSchema = z.object({
  name: z.string().min(1),
});

router.use(authMiddleware);

router.get('/', requireAuth, async (req, res) => {
  const authReq = req as any;
  const projects = await prisma.project.findMany({
    where: { userId: authReq.userId },
    orderBy: { updatedAt: 'desc' },
    include: { _count: { select: { deployments: true } } },
  });
  res.json({ success: true, projects });
});

router.post('/', requireAuth, validationMiddleware(projectSchema), async (req, res) => {
  const authReq = req as any;
  const { name } = projectSchema.parse(req.body);
  const project = await prisma.project.create({
    data: { name, userId: authReq.userId },
  });
  res.status(201).json({ success: true, project });
});

router.get('/:id', requireAuth, async (req, res) => {
  const authReq = req as any;
  const { id } = req.params;
  const project = await prisma.project.findFirst({
    where: { id, userId: authReq.userId },
    include: { deployments: { orderBy: { createdAt: 'desc' }, take: 10 } },
  });
  if (!project) {
    return res.status(404).json({ success: false, message: 'Project not found' });
  }
  res.json({ success: true, project });
});

export default router;
