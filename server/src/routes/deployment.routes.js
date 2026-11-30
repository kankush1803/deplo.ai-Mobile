const { Router } = require('express');
const { z } = require('zod');
const { prisma } = require('../utils/prisma');
const { authMiddleware, requireAuth } = require('../middleware/auth.middleware');
const { syncDeploymentLogs } = require('../services/sync.service');

const router = Router();
router.use(authMiddleware);

const createDeploymentSchema = z.object({
  version: z.string().min(1),
  url: z.string().url().optional(),
  status: z.enum(['queued', 'building', 'ready', 'error']).optional(),
});

// GET /api/deployments?projectId=...&status=...&provider=...
router.get('/', requireAuth, async (req, res, next) => {
  try {
    const where = { userId: req.userId };
    if (req.query.projectId) {
      where.projectId = String(req.query.projectId);
    }
    if (req.query.status) {
      where.status = String(req.query.status);
    }
    if (req.query.provider) {
      where.provider = String(req.query.provider);
    }

    const deployments = await prisma.deployment.findMany({
      where,
      include: { project: { select: { id: true, name: true, provider: true, framework: true } } },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    return res.json(deployments);
  } catch (err) {
    return next(err);
  }
});

// GET /api/deployments/:id/logs
router.get('/:id/logs', requireAuth, async (req, res, next) => {
  try {
    const deployment = await prisma.deployment.findFirst({
      where: { id: req.params.id, userId: req.userId },
    });
    if (!deployment) return res.status(404).json({ error: 'Deployment not found' });

    if (deployment.provider && deployment.externalId) {
      const syncedLogs = await syncDeploymentLogs(deployment.id);
      return res.json(syncedLogs);
    }

    const logs = await prisma.deploymentLog.findMany({
      where: { deploymentId: req.params.id },
      orderBy: { timestamp: 'asc' },
    });
    return res.json(logs);
  } catch (err) {
    return next(err);
  }
});

// POST /api/deployments/:id/retry
router.post('/:id/retry', requireAuth, async (req, res, next) => {
  try {
    const original = await prisma.deployment.findFirst({
      where: { id: req.params.id, userId: req.userId },
    });
    if (!original) return res.status(404).json({ error: 'Deployment not found' });

    if (original.provider) {
      return res.status(409).json({
        error: 'Cannot redeploy provider-synced deployments from mobile. Trigger a redeploy in Vercel or GitHub.',
      });
    }

    const retried = await prisma.deployment.create({
      data: {
        projectId: original.projectId,
        userId: req.userId,
        version: original.version,
        url: original.url,
        status: 'queued',
      },
    });
    return res.status(201).json(retried);
  } catch (err) {
    return next(err);
  }
});

// GET /api/deployments/:id
router.get('/:id', requireAuth, async (req, res, next) => {
  try {
    const deployment = await prisma.deployment.findFirst({
      where: { id: req.params.id, userId: req.userId },
      include: {
        project: true,
        logs: { orderBy: { timestamp: 'asc' } },
      },
    });
    if (!deployment) return res.status(404).json({ error: 'Deployment not found' });
    return res.json(deployment);
  } catch (err) {
    return next(err);
  }
});

// POST /api/deployments/:projectId
router.post('/:projectId', requireAuth, async (req, res, next) => {
  const parsed = createDeploymentSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid deployment input' });
  }
  try {
    const project = await prisma.project.findFirst({
      where: { id: req.params.projectId, userId: req.userId },
    });
    if (!project) return res.status(404).json({ error: 'Project not found' });

    const deployment = await prisma.deployment.create({
      data: {
        projectId: req.params.projectId,
        userId: req.userId,
        version: parsed.data.version,
        url: parsed.data.url,
        status: parsed.data.status || 'queued',
      },
    });
    return res.status(201).json(deployment);
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
module.exports.default = router;
