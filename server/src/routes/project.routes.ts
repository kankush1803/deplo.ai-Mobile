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

router.get('/:id/deployments', requireAuth, async (req, res) => {
  const authReq = req as any;
  const { id } = req.params;
  const project = await prisma.project.findFirst({
    where: { id, userId: authReq.userId },
  });
  if (!project) {
    return res.status(404).json({ success: false, message: 'Project not found' });
  }
  const deployments = await prisma.deployment.findMany({
    where: { projectId: id },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ success: true, deployments });
});

router.post('/:id/deployments/:deploymentId/retry', requireAuth, async (req, res) => {
  const authReq = req as any;
  const { id, deploymentId } = req.params;
  const existing = await prisma.deployment.findFirst({
    where: { id: deploymentId, projectId: id, userId: authReq.userId },
  });
  if (!existing) {
    return res.status(404).json({ success: false, message: 'Deployment not found' });
  }
  const deployment = await prisma.deployment.update({
    where: { id: deploymentId },
    data: { status: 'queued' },
  });
  res.json({ success: true, deployment });
});

export default router;
