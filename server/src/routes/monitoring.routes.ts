import { Router } from 'express';
import { authMiddleware, requireAuth } from '../middleware/auth.middleware';
import { prisma } from '../utils/prisma';

const router = Router();

router.use(authMiddleware);

router.get('/:projectId/checks', requireAuth, async (req, res) => {
  const { projectId } = req.params;
  const checks = await prisma.monitorCheck.findMany({
    where: { projectId },
    orderBy: { checkedAt: 'desc' },
    take: 50,
  });
  res.json({ success: true, checks });
});

export default router;
