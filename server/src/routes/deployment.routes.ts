import { Router } from 'express';
import { z } from 'zod';
import { validationMiddleware } from '../middleware/validation.middleware';
import { authMiddleware, requireAuth } from '../middleware/auth.middleware';
import { prisma } from '../utils/prisma';

const router = Router();

router.use(authMiddleware);

router.get('/:projectId', requireAuth, async (req, res) => {
  const authReq = req as any;
  const { projectId } = req.params;
  const deployments = await prisma.deployment.findMany({
    where: { projectId },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ success: true, deployments });
});

router.post('/:projectId', requireAuth, validationMiddleware(z.object({ version: z.string().min(1) })), async (req, res) => {
  const authReq = req as any;
  const { projectId } = req.params;
  const { version } = req.body;
  const project = await prisma.project.findFirst({ where: { id: projectId, userId: authReq.userId } });
  if (!project) {
    return res.status(404).json({ success: false, message: 'Project not found' });
  }
  const deployment = await prisma.deployment.create({
    data: { projectId, userId: authReq.userId, status: 'initiating', version },
  });
  res.status(201).json({ success: true, deployment });
});

export default router;
