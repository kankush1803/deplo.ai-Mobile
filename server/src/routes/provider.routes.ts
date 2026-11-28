import { Router } from 'express';
import { authMiddleware, requireAuth } from '../middleware/auth.middleware';

const router = Router();

router.use(authMiddleware);

router.get('/connections', requireAuth, async (_req, res) => {
  res.json({ success: true, connections: [] });
});

router.post('/webhook/vercel', (_req, res) => {
  res.json({ success: true, message: 'webhook received' });
});

export default router;
