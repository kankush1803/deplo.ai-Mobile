const { Router } = require('express');
const { z } = require('zod');
const { prisma } = require('../utils/prisma');
const { authMiddleware, requireAuth } = require('../middleware/auth.middleware');

const router = Router();
router.use(authMiddleware);
const createProjectSchema = z.object({
  name: z.string().min(1),
});

// GET /api/projects
router.get('/', requireAuth, async (req, res, next) => {
  try {
    const projects = await prisma.project.findMany({
      where: { userId: req.userId },
      include: { deployments: { orderBy: { createdAt: 'desc' }, take: 5 } },
      orderBy: { createdAt: 'desc' },
    });
    return res.json(projects);
  } catch (err) {
    return next(err);
  }
});

// POST /api/projects
router.post('/', requireAuth, async (req, res, next) => {
  const parsed = createProjectSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Project name is required' });
  }
  try {
    const project = await prisma.project.create({
      data: { name: parsed.data.name, userId: req.userId },
    });
    return res.status(201).json(project);
  } catch (err) {
    return next(err);
  }
});

// GET /api/projects/:id
router.get('/:id', requireAuth, async (req, res, next) => {
  try {
    const project = await prisma.project.findFirst({
      where: { id: req.params.id, userId: req.userId },
      include: {
        deployments: { orderBy: { createdAt: 'desc' } },
        monitors: true,
        incidents: true,
      },
    });
    if (!project) return res.status(404).json({ error: 'Project not found' });
    return res.json(project);
  } catch (err) {
    return next(err);
  }
});

// GET /api/projects/:id/deployments
router.get('/:id/deployments', requireAuth, async (req, res, next) => {
  try {
    const project = await prisma.project.findFirst({
      where: { id: req.params.id, userId: req.userId },
    });
    if (!project) return res.status(404).json({ error: 'Project not found' });

    const deployments = await prisma.deployment.findMany({
      where: { projectId: req.params.id, userId: req.userId },
      orderBy: { createdAt: 'desc' },
    });
    return res.json(deployments);
  } catch (err) {
    return next(err);
  }
});

// POST /api/projects/:id/deployments/:deploymentId/retry
router.post('/:id/deployments/:deploymentId/retry', requireAuth, async (req, res, next) => {
  try {
    const original = await prisma.deployment.findFirst({
      where: { id: req.params.deploymentId, projectId: req.params.id, userId: req.userId },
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

module.exports = router;
module.exports.default = router;
