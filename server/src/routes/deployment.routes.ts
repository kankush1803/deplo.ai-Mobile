import { Router } from 'express';
import { z } from 'zod';
import { validationMiddleware } from '../middleware/validation.middleware';
import { authMiddleware, requireAuth } from '../middleware/auth.middleware';
import { prisma } from '../utils/prisma';

const router = Router();

router.use(authMiddleware);

router.get('/', requireAuth, async (req, res) => {
  const authReq = req as any;
  const deployments = await prisma.deployment.findMany({
    where: { userId: authReq.userId },
    orderBy: { createdAt: 'desc' },
    include: { project: { select: { name: true } } },
  });
  res.json({ success: true, deployments });
});

router.get('/:id/logs', requireAuth, async (req, res) => {
  const authReq = req as any;
  const { id } = req.params;
  const deployment = await prisma.deployment.findFirst({
    where: { id, userId: authReq.userId },
  });
  if (!deployment) {
    return res.status(404).json({ success: false, message: 'Deployment not found' });
  }
  const logs = await prisma.deploymentLog.findMany({
    where: { deploymentId: id },
    orderBy: { timestamp: 'asc' },
  });
  res.json({ success: true, logs });
});

router.post('/:id/retry', requireAuth, async (req, res) => {
  const authReq = req as any;
  const { id } = req.params;
  const existing = await prisma.deployment.findFirst({
    where: { id, userId: authReq.userId },
  });
  if (!existing) {
    return res.status(404).json({ success: false, message: 'Deployment not found' });
  }
  const deployment = await prisma.deployment.update({
    where: { id },
    data: { status: 'queued' },
  });
  res.json({ success: true, deployment });
});

router.get('/:id', requireAuth, async (req, res) => {
  const authReq = req as any;
  const { id } = req.params;

  const deployment = await prisma.deployment.findFirst({
    where: { id, userId: authReq.userId },
    include: { project: { select: { name: true } } },
  });
  if (deployment) {
    return res.json({ success: true, deployment });
  }

  // Also support GET /api/deployments/:projectId for backwards compatibility
  const deployments = await prisma.deployment.findMany({
    where: { projectId: id, userId: authReq.userId },
    orderBy: { createdAt: 'desc' },
  });
  if (deployments.length > 0) {
    return res.json({ success: true, deployments });
  }

  return res.status(404).json({ success: false, message: 'Deployment not found' });
});

router.post(
  '/:projectId',
  requireAuth,
  validationMiddleware(z.object({ version: z.string().min(1) })),
  async (req, res) => {
    const authReq = req as any;
    const { projectId } = req.params;
    const { version } = req.body;
    const project = await prisma.project.findFirst({
      where: { id: projectId, userId: authReq.userId },
    });
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }
    const deployment = await prisma.deployment.create({
      data: { projectId, userId: authReq.userId, status: 'initiating', version },
    });
    res.status(201).json({ success: true, deployment });
  }
);

export default router;
