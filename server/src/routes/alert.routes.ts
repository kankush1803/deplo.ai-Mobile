import { Router } from 'express';
import { authMiddleware, requireAuth } from '../middleware/auth.middleware';
import { prisma } from '../utils/prisma';

const router = Router();

router.use(authMiddleware);

router.get('/', requireAuth, async (req, res) => {
  const authReq = req as any;
  const notifications = await prisma.notification.findMany({
    where: { userId: authReq.userId },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });
  res.json({ success: true, notifications });
});

router.patch('/:id/read', requireAuth, async (req, res) => {
  const authReq = req as any;
  const { id } = req.params;
  await prisma.notification.update({
    where: { id },
    data: { read: true },
  });
  res.json({ success: true });
});

export default router;
